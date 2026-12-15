import type { SelectOption } from "@/web/design-system/primitives/select";
import type { «Resource»Input } from "@/shared/«resources»";

export type «Resource»Status = «Resource»Input["status"];

/** Each status as people read it, in the order a «resource» goes through them. */
export const «RESOURCE»_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "done", label: "Done" },
] as const satisfies ReadonlyArray<SelectOption<«Resource»Status>>;

export function «resource»StatusLabel(status: «Resource»Status) {
  return «RESOURCE»_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
}
