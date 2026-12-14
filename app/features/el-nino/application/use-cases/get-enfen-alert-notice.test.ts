import { describe, expect, it } from "vitest";

import { makeGetEnfenAlertNotice } from "./get-enfen-alert-notice";
import type { EnfenStatus } from "./get-enfen-status";

const TODAY = { year: 2026, month: 12, day: 13 };

const RECORDED_ALERT: EnfenStatus = {
  status: "recorded",
  communique: {
    number: 21,
    year: 2026,
    publishedOn: { year: 2026, month: 11, day: 30 },
    alertStatus: "alerta-el-nino-costero",
    magnitudeOutlook: [
      {
        from: { year: 2026, month: 12 },
        until: { year: 2027, month: 2 },
        magnitude: "extraordinaria",
      },
      { from: { year: 2027, month: 3 }, until: { year: 2027, month: 5 }, magnitude: "fuerte" },
    ],
    nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
    documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
  },
  provenance: {
    source: "ENFEN, Comunicado Oficial N.° 21-2026",
    observedAt: { year: 2026, month: 11, day: 30 },
    retrievedAt: TODAY,
    kind: "official",
  },
  currentMagnitude: { magnitude: "extraordinaria", until: { year: 2027, month: 2 } },
  expectedEnd: { year: 2027, month: 5 },
  isPossiblyOutdated: false,
};

function noticeFor(enfenStatus: () => Promise<EnfenStatus>) {
  return makeGetEnfenAlertNotice({ getEnfenStatus: enfenStatus })({ today: TODAY });
}

describe("getEnfenAlertNotice", () => {
  it("gives the active alert status with the communiqué that declared it", async () => {
    expect(await noticeFor(async () => RECORDED_ALERT)).toEqual({
      alertStatus: "alerta-el-nino-costero",
      communiqueNumber: 21,
      communiqueYear: 2026,
      publishedOn: { year: 2026, month: 11, day: 30 },
      currentMagnitude: { magnitude: "extraordinaria", until: { year: 2027, month: 2 } },
      nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
      isPossiblyOutdated: false,
    });
  });

  it("gives no current magnitude when the outlook does not cover this month", async () => {
    const notice = await noticeFor(async () => ({
      ...RECORDED_ALERT,
      communique: { ...RECORDED_ALERT.communique, magnitudeOutlook: [] },
    }));

    expect(notice).toMatchObject({ currentMagnitude: null });
  });

  it("keeps saying when the communiqué may be outdated", async () => {
    const notice = await noticeFor(async () => ({ ...RECORDED_ALERT, isPossiblyOutdated: true }));

    expect(notice).toMatchObject({ isPossiblyOutdated: true, nextCommuniqueOn: null });
  });

  it("gives a notice for a watch status too", async () => {
    const notice = await noticeFor(async () => ({
      ...RECORDED_ALERT,
      communique: { ...RECORDED_ALERT.communique, alertStatus: "vigilancia-el-nino-costero" },
    }));

    expect(notice).toMatchObject({ alertStatus: "vigilancia-el-nino-costero" });
  });

  it("gives no notice when the alert system is not active", async () => {
    const notice = await noticeFor(async () => ({
      ...RECORDED_ALERT,
      communique: { ...RECORDED_ALERT.communique, alertStatus: "no-activo" },
    }));

    expect(notice).toBeNull();
  });

  it("gives no notice while no communiqué has been recorded", async () => {
    expect(await noticeFor(async () => ({ status: "not-recorded" }))).toBeNull();
  });

  it("gives no notice, instead of failing every screen, when the record cannot be read", async () => {
    expect(await noticeFor(() => Promise.reject(new Error("invalid record")))).toBeNull();
  });
});
