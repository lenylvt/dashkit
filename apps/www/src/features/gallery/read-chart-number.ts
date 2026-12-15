import { z } from "zod";

/** A chart hands its tooltip the hovered row untyped: read the one number the tooltip shows. */
export const readChartNumber = (point: unknown, key: string) =>
  z.object({ [key]: z.number() }).safeParse(point).data?.[key] ?? 0;
