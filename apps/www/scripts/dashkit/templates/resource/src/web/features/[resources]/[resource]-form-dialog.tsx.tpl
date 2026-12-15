import { Dialog } from "@/web/design-system/primitives/dialog";
import { Button } from "@/web/design-system/primitives/button";
import { useAppForm } from "@/web/dashkit/forms/use-app-form";
import { «resource»InputSchema } from "@/shared/«resources»";
import type { «Resource»Input } from "@/shared/«resources»";

import { BUDGET_FORMAT } from "./format-«resource»";
import type { «Resource» } from "./«resource»-queries";
import { «RESOURCE»_STATUS_OPTIONS } from "./«resource»-statuses";
import { useCreate«Resource» } from "./use-create-«resource»";
import { useUpdate«Resource» } from "./use-update-«resource»";

const NEW_«RESOURCE»: «Resource»Input = {
  name: "",
  description: "",
  status: "active",
  budget: null,
  dueDate: null,
};

type «Resource»FormDialogProps = {
  /** The «resource» to edit; without it, the dialog creates one. */
  «resource»?: «Resource»;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called at the click, once the change is in the cache. */
  onSaved?: () => void;
};

/** Creates or edits a «resource» in a dialog; it closes at the click, the change shows at once. */
export function «Resource»FormDialog({
  «resource»,
  open,
  onOpenChange,
  onSaved,
}: «Resource»FormDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Popup>
        <Dialog.Title>{«resource» ? "Edit «resource»" : "New «resource»"}</Dialog.Title>
        {/* Mounted with the popup, so each opening starts from the «resource»'s current values. */}
        <«Resource»Form
          «resource»={«resource»}
          onSaved={() => {
            onOpenChange(false);
            onSaved?.();
          }}
        />
      </Dialog.Popup>
    </Dialog.Root>
  );
}

function «Resource»Form({ «resource», onSaved }: { «resource»?: «Resource»; onSaved: () => void }) {
  const create«Resource» = useCreate«Resource»();
  const update«Resource» = useUpdate«Resource»();

  const form = useAppForm({
    defaultValues: «resource»
      ? {
          name: «resource».name,
          description: «resource».description,
          status: «resource».status,
          budget: «resource».budget,
          dueDate: «resource».dueDate,
        }
      : NEW_«RESOURCE»,
    validators: { onChange: «resource»InputSchema },
    onSubmit: ({ value }) => {
      const input = «resource»InputSchema.parse(value);
      if («resource») {
        update«Resource».mutate({ id: «resource».id, patch: input });
      } else {
        create«Resource».mutate(input);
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
          {(field) => <field.SelectField label="Status" options={«RESOURCE»_STATUS_OPTIONS} />}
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
              description="What the «resource» delivers, and for whom."
            />
          )}
        </form.AppField>
        <Dialog.Footer>
          <Dialog.Close>
            <Button variant="secondary">Cancel</Button>
          </Dialog.Close>
          <form.SubmitButton width="fit" pendingLabel="Saving…">
            {«resource» ? "Save changes" : "Create «resource»"}
          </form.SubmitButton>
        </Dialog.Footer>
      </form.Root>
    </form.AppForm>
  );
}
