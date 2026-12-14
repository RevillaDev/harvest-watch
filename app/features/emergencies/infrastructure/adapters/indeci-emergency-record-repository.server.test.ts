// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createIndeciEmergencyRecordRepository } from "./indeci-emergency-record-repository.server";

const FILE_URL = "https://www.datosabiertos.gob.pe/sites/default/files/BD_2026_Semestre_I.csv";

const RECORDED_EXCERPT = readFileSync(
  new URL("../__fixtures__/indeci-bd-2026-semestre-i-excerpt.csv", import.meta.url),
);

const READ_ON = { year: 2026, month: 12, day: 13 };

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serveFile(body: Uint8Array) {
  server.use(
    http.get(
      FILE_URL,
      () => new HttpResponse(body, { headers: { "Content-Type": "application/octet-stream" } }),
    ),
  );
}

function latin1(text: string): Uint8Array {
  return Uint8Array.from(text, (character) => character.charCodeAt(0));
}

function fetchRecords() {
  return createIndeciEmergencyRecordRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
    fileUrl: FILE_URL,
    fileLayout: "semester",
  }).fetchEmergencyRecords();
}

describe("createIndeciEmergencyRecordRepository", () => {
  it("reads every emergency of the file", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await fetchRecords();

    expect(records).toHaveLength(9);
    expect(records[1]).toEqual({
      occurredOn: { year: 2026, month: 1, day: 16 },
      districtUbigeo: "010101",
      department: "Amazonas",
      province: "Chachapoyas",
      district: "Chachapoyas",
      hazard: "Lluvias intensas",
      hazardCatalogue: "detailed",
      deaths: 0,
      homelessPeople: 5,
      affectedPeople: 7,
      cropHectaresDestroyed: 0,
      cropHectaresAffected: 0,
      roadKilometersDestroyed: 0,
      roadKilometersAffected: 0,
    });
  });

  it("decodes the Latin-1 file and writes names as proper Spanish names", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await fetchRecords();

    expect(new Set(records.map((record) => record.department))).toEqual(
      new Set(["Amazonas", "Cusco", "Áncash", "Lima Metropolitana", "Madre de Dios", "Puno"]),
    );
    expect(records.map((record) => record.hazard)).toContain("Inundación por desborde de canales");
  });

  it("places each emergency in its province and district", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await fetchRecords();

    expect(records[8]).toMatchObject({
      districtUbigeo: "021304",
      department: "Áncash",
      province: "Mariscal Luzuriaga",
      district: "Fidel Olivas Escudero",
    });
  });

  it("rejects a row whose district code is not a six-digit UBIGEO", async () => {
    const [header, firstRow] = new TextDecoder("iso-8859-1").decode(RECORDED_EXCERPT).split("\r\n");
    serveFile(latin1(`${header}\r\n${firstRow.replace(";010101;", ";10101;")}\r\n`));

    await expect(fetchRecords()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("reads hectares and kilometres with their decimals", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await fetchRecords();

    expect(records[2]).toMatchObject({ department: "Cusco", cropHectaresAffected: 21.7 });
    expect(records[4]).toMatchObject({ department: "Áncash", roadKilometersAffected: 1.066 });
  });

  it("dates the data by its last emergency and names INDECI as an official source", async () => {
    serveFile(RECORDED_EXCERPT);

    expect((await fetchRecords()).provenance).toEqual({
      source: "INDECI, datos abiertos",
      observedAt: { year: 2026, month: 6, day: 30 },
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("rejects a file without the columns it needs", async () => {
    serveFile(latin1("CODIGO;FECHA\r\n1;01/15/26\r\n"));

    await expect(fetchRecords()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("rejects a row whose figures do not parse, instead of adding up wrong totals", async () => {
    const [header, firstRow] = new TextDecoder("iso-8859-1").decode(RECORDED_EXCERPT).split("\r\n");
    serveFile(latin1(`${header}\r\n${firstRow.replace(";SIERRA;0;", ";SIERRA;dos;")}\r\n`));

    await expect(fetchRecords()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("rejects a file with no emergency", async () => {
    const [header] = new TextDecoder("iso-8859-1").decode(RECORDED_EXCERPT).split("\r\n");
    serveFile(latin1(`${header}\r\n`));

    await expect(fetchRecords()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
