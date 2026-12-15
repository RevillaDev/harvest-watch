import type { LemonRiseInLimaAndPiuraBlock } from "../../../application/use-cases/get-lemon-rise-in-lima-and-piura";

type LemonRiseNoteProps = {
  lemonRise: LemonRiseInLimaAndPiuraBlock;
};

export function LemonRiseNote({ lemonRise }: LemonRiseNoteProps): React.ReactNode {
  throw new Error(`Not implemented: ${lemonRise.status}`);
}
