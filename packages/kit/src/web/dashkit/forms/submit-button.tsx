import { useStore } from "@tanstack/react-form";

import { Button } from "@/web/design-system/primitives/button";

import { useFormContext } from "./form-context";

type SubmitButtonProps = {
  /** What submitting does: "Sign in", "Create invoice". */
  children: string;
  /** Shown while the request runs: "Signing in…". */
  pendingLabel: string;
  /** full under a form's fields; fit in a Dialog.Footer beside Cancel. */
  width?: "full" | "fit";
};

/** The form's primary action: enabled until the request starts, then shows its progress in place. */
export function SubmitButton({ children, pendingLabel, width = "full" }: SubmitButtonProps) {
  const form = useFormContext();
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

  return (
    <Button
      type="submit"
      variant="primary"
      status={isSubmitting ? "pending" : "idle"}
      pendingLabel={pendingLabel}
      className={width === "full" ? "w-full" : undefined}
    >
      {children}
    </Button>
  );
}
