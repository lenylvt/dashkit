import { Dialog } from "@/web/design-system/primitives/dialog";
import { Button } from "@/web/design-system/primitives/button";
import { useAppForm } from "@/web/dashkit/forms/use-app-form";
import { projectInputSchema } from "@/shared/projects";
import type { ProjectInput } from "@/shared/projects";

import { BUDGET_FORMAT } from "./format-project";
import type { Project } from "./project-queries";
import { PROJECT_STATUS_OPTIONS } from "./project-statuses";
import { useCreateProject } from "./use-create-project";
import { useUpdateProject } from "./use-update-project";

const NEW_PROJECT: ProjectInput = {
  name: "",
  description: "",
  status: "active",
  budget: null,
  dueDate: null,
};

type ProjectFormDialogProps = {
  /** The project to edit; without it, the dialog creates one. */
  project?: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called at the click, once the change is in the cache. */
  onSaved?: () => void;
};

/** Creates or edits a project in a dialog; it closes at the click, the change shows at once. */
export function ProjectFormDialog({
  project,
  open,
  onOpenChange,
  onSaved,
}: ProjectFormDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Popup>
        <Dialog.Title>{project ? "Edit project" : "New project"}</Dialog.Title>
        {/* Mounted with the popup, so each opening starts from the project's current values. */}
        <ProjectForm
          project={project}
          onSaved={() => {
            onOpenChange(false);
            onSaved?.();
          }}
        />
      </Dialog.Popup>
    </Dialog.Root>
  );
}

function ProjectForm({ project, onSaved }: { project?: Project; onSaved: () => void }) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const form = useAppForm({
    defaultValues: project
      ? {
          name: project.name,
          description: project.description,
          status: project.status,
          budget: project.budget,
          dueDate: project.dueDate,
        }
      : NEW_PROJECT,
    validators: { onChange: projectInputSchema },
    onSubmit: ({ value }) => {
      const input = projectInputSchema.parse(value);
      if (project) {
        updateProject.mutate({ id: project.id, patch: input });
      } else {
        createProject.mutate(input);
      }
      onSaved();
    },
  });

  return (
    <form.AppForm>
      <form.Root>
        <form.AppField name="name">
          {(field) => <field.TextField label="Name" autoComplete="off" />}
        </form.AppField>
        <form.AppField name="status">
          {(field) => <field.SelectField label="Status" options={PROJECT_STATUS_OPTIONS} />}
        </form.AppField>
        <form.AppField name="budget">
          {(field) => <field.NumberInputField label="Budget" min={0} format={BUDGET_FORMAT} />}
        </form.AppField>
        <form.AppField name="dueDate">
          {(field) => <field.DateField label="Due date" />}
        </form.AppField>
        <form.AppField name="description">
          {(field) => (
            <field.TextAreaField
              label="Description"
              description="What the project delivers, and for whom."
            />
          )}
        </form.AppField>
        <Dialog.Footer>
          <Dialog.Close>
            <Button variant="secondary">Cancel</Button>
          </Dialog.Close>
          <form.SubmitButton width="fit" pendingLabel="Saving…">
            {project ? "Save changes" : "Create project"}
          </form.SubmitButton>
        </Dialog.Footer>
      </form.Root>
    </form.AppForm>
  );
}
