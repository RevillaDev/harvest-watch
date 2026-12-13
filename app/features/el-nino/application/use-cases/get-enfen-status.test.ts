import { describe, expect, it } from "vitest";

import type { EnfenCommunique } from "../../domain/entities/enfen-communique";
import type {
  EnfenCommuniqueRepository,
  RecordedEnfenCommunique,
} from "../../domain/ports/enfen-communique-repository";
import { makeGetEnfenStatus } from "./get-enfen-status";

const COMMUNIQUE: EnfenCommunique = {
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
  ],
  nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
  documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
};

const RECORDED: RecordedEnfenCommunique = {
  communique: COMMUNIQUE,
  provenance: {
    source: "ENFEN, Comunicado Oficial N.° 21-2026",
    observedAt: COMMUNIQUE.publishedOn,
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "official",
  },
};

function repositoryWith(recorded: RecordedEnfenCommunique | null): EnfenCommuniqueRepository {
  return { fetchLatestCommunique: async () => recorded };
}

describe("getEnfenStatus", () => {
  it("returns the latest recorded communiqué with its provenance", async () => {
    const getEnfenStatus = makeGetEnfenStatus({
      enfenCommuniqueRepository: repositoryWith(RECORDED),
    });

    expect(await getEnfenStatus({ today: { year: 2026, month: 12, day: 13 } })).toEqual({
      status: "recorded",
      communique: COMMUNIQUE,
      provenance: RECORDED.provenance,
      currentMagnitude: { magnitude: "extraordinaria", until: { year: 2027, month: 2 } },
      expectedEnd: { year: 2027, month: 2 },
      isPossiblyOutdated: false,
    });
  });

  it("is still current on the day the next communiqué is announced", async () => {
    const getEnfenStatus = makeGetEnfenStatus({
      enfenCommuniqueRepository: repositoryWith(RECORDED),
    });

    const status = await getEnfenStatus({ today: { year: 2026, month: 12, day: 14 } });

    expect(status).toMatchObject({ isPossiblyOutdated: false });
  });

  it("may be outdated once the announced date of the next communiqué has passed", async () => {
    const getEnfenStatus = makeGetEnfenStatus({
      enfenCommuniqueRepository: repositoryWith(RECORDED),
    });

    const status = await getEnfenStatus({ today: { year: 2026, month: 12, day: 15 } });

    expect(status).toMatchObject({ isPossiblyOutdated: true });
  });

  it("without an announced date, may be outdated 16 days after it was published", async () => {
    const getEnfenStatus = makeGetEnfenStatus({
      enfenCommuniqueRepository: repositoryWith({
        ...RECORDED,
        communique: { ...COMMUNIQUE, nextCommuniqueOn: null },
      }),
    });

    expect(await getEnfenStatus({ today: { year: 2026, month: 12, day: 16 } })).toMatchObject({
      isPossiblyOutdated: false,
    });
    expect(await getEnfenStatus({ today: { year: 2026, month: 12, day: 17 } })).toMatchObject({
      isPossiblyOutdated: true,
    });
  });

  it("says when no communiqué has been recorded yet", async () => {
    const getEnfenStatus = makeGetEnfenStatus({ enfenCommuniqueRepository: repositoryWith(null) });

    expect(await getEnfenStatus({ today: { year: 2026, month: 12, day: 13 } })).toEqual({
      status: "not-recorded",
    });
  });
});
