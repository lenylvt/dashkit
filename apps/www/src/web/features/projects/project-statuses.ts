import type { SelectOption } from "@/web/design-system/primitives/select";
import type { ProjectInput } from "@/shared/projects";

export type ProjectStatus = ProjectInput["status"];

/** Each status as people read it, in the order a project goes through them. */
export const PROJECT_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "done", label: "Done" },
] as const satisfies ReadonlyArray<SelectOption<ProjectStatus>>;

export function projectStatusLabel(status: ProjectStatus) {
  return PROJECT_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
}
