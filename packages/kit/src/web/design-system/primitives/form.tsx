import { Form as BaseForm } from "@base-ui/react/form";
import type { ComponentProps } from "react";

import { cn } from "../foundations/cn";

type FormProps = Omit<ComponentProps<typeof BaseForm>, "className" | "render"> & {
  className?: string;
};

/**
 * A <form> whose Fields show the errors it is given (`errors`, keyed by field name, such as the
 * API's 400) and focus the first invalid one on submit. Enter submits. With TanStack Form, call
 * form.handleSubmit in onSubmit.
 */
export function Form({ className, ...props }: FormProps) {
  return <BaseForm noValidate {...props} className={cn("flex flex-col gap-4", className)} />;
}
