import { useRef } from "react";
import type { ReactNode } from "react";

import { Form } from "@/web/design-system/primitives/form";

import { useFormContext } from "./form-context";

/**
 * The <form> of a useAppForm: Enter submits, and a submit with errors moves focus to the first
 * invalid field, whose message is under it.
 */
export function FormRoot({ children }: { children: ReactNode }) {
  const form = useFormContext();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <Form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit().then(() => {
          // The invalid state renders on the next frame; focus waits for it.
          requestAnimationFrame(() => {
            formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
          });
        });
      }}
    >
      {children}
    </Form>
  );
}
