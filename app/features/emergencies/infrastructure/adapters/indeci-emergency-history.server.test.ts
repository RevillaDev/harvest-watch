// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createIndeciEmergencyRecordRepository } from "./indeci-emergency-record-repository.server";

const FILE_URL =
  "https://www.datosabiertos.gob.pe/sites/default/files/BD_2003-2025_EMERGENCIAS.csv";

const RECORDED_EXCERPT = readFileSync(
  new URL("../__fixtures__/indeci-bd-2003-2025-emergencias-excerpt.csv", import.meta.url),
);

const READ_ON = { year: 2026, month: 12, day: 14 };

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

function recordedLines(): string[] {
  return new TextDecoder("iso-8859-1").decode(RECORDED_EXCERPT).split("\r\n");
}

function createRepository() {
  return createIndeciEmergencyRecordRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
    fileUrl: FILE_URL,
    fileLayout: "history",
  });
}

describe("createIndeciEmergencyRecordRepository with the 2003–2025 file", () => {
  it("reads every emergency with the broad hazard catalogue of that file", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await createRepository().fetchEmergencyRecords();

    expect(records).toHaveLength(8);
    expect(records[0]).toEqual({
      occurredOn: { year: 2003, month: 2, day: 11 },
      districtUbigeo: "010101",
      department: "Amazonas",
      province: "Chachapoyas",
      district: "Chachapoyas",
      hazard: "Lluvia intensa",
      hazardCatalogue: "grouped",
      deaths: 0,
      homelessPeople: 4,
      affectedPeople: 0,
      cropHectaresDestroyed: 0,
      cropHectaresAffected: 0,
      roadKilometersDestroyed: 0,
      roadKilometersAffected: 0,
    });
  });

  it("reads day-first dates until 2024 and month-first dates in 2025", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await createRepository().fetchEmergencyRecords();

    expect(records[2].occurredOn).toEqual({ year: 2003, month: 2, day: 3 });
    expect(records[6].occurredOn).toEqual({ year: 2025, month: 2, day: 5 });
  });

  it("writes department names with their accents and keeps the other names as published", async () => {
    serveFile(RECORDED_EXCERPT);

    const { records } = await createRepository().fetchEmergencyRecords();

    expect(records[1]).toMatchObject({
      department: "Áncash",
      province: "Pomabamba",
      district: "Huayllan",
      hazard: "Huayco",
      roadKilometersAffected: 1,
    });
    expect(records[4]).toMatchObject({ department: "San Martín", hazard: "Sequia" });
    expect(records[5]).toMatchObject({ department: "Junín", district: "Saño" });
    expect(records[3]).toMatchObject({ cropHectaresDestroyed: 21.75, cropHectaresAffected: 0.25 });
  });

  it("dates the data by its last emergency and names INDECI as an official source", async () => {
    serveFile(RECORDED_EXCERPT);

    expect((await createRepository().fetchEmergencyRecords()).provenance).toEqual({
      source: "INDECI, datos abiertos",
      observedAt: { year: 2025, month: 12, day: 31 },
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("rejects a row whose date disagrees with its year and month columns", async () => {
    const [header, firstRow] = recordedLines();
    serveFile(latin1(`${header}\r\n${firstRow.replace("11/02/2003", "02/11/2003")}\r\n`));

    await expect(createRepository().fetchEmergencyRecords()).rejects.toThrow(
      InvalidSourcePayloadError,
    );
  });

  it("rejects a file without the columns it needs", async () => {
    serveFile(latin1("CODIGO DE EMERGENCIA-SINPAD;DPTO.\r\n351;AMAZONAS\r\n"));

    await expect(createRepository().fetchEmergencyRecords()).rejects.toThrow(
      InvalidSourcePayloadError,
    );
  });

  it("reads the rows only once while the downloaded file stays the same", async () => {
    const repository = createIndeciEmergencyRecordRepository({
      httpClient: { getText: async () => new TextDecoder("iso-8859-1").decode(RECORDED_EXCERPT) },
      clock: { today: () => READ_ON },
      fileUrl: FILE_URL,
      fileLayout: "history",
    });

    const first = await repository.fetchEmergencyRecords();
    const second = await repository.fetchEmergencyRecords();

    expect(second.records).toBe(first.records);
  });
});
