import { Field as BaseField } from "@base-ui/react/field";
import { createContext, useContext } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";

type RootProps = Omit<ComponentProps<typeof BaseField.Root>, "className" | "render"> & {
  className?: string;
};

// Base UI shows an error from the native validity only; a field marked invalid by the form passes it down.
const InvalidContext = createContext(false);

/** Ties a label, a control, its help and its error together (ids, aria-invalid, aria-describedby). */
function Root({ className, ...props }: RootProps) {
  // Shakes once as it turns invalid, beside its error text: the eye goes to the field that failed.
  return (
    <InvalidContext value={props.invalid === true}>
      <BaseField.Root
        {...props}
        className={cn("flex flex-col gap-1.5 data-invalid:animate-shake", className)}
      />
    </InvalidContext>
  );
}

type LabelProps = {
  /** hidden: for screen readers only, where the row around the field says it. */
  visibility?: "visible" | "hidden";
  children: ReactNode;
};

function Label({ visibility = "visible", children }: LabelProps) {
  return (
    <BaseField.Label className={cn("text-body font-medium", visibility === "hidden" && "sr-only")}>
      {children}
    </BaseField.Label>
  );
}

function Description({ children }: { children: ReactNode }) {
  return (
    <BaseField.Description className="text-caption text-secondary-foreground break-words text-pretty">
      {children}
    </BaseField.Description>
  );
}

/** The error under the field; shown while the field is invalid. */
function Error({ children }: { children: ReactNode }) {
  const isInvalid = useContext(InvalidContext);
  return (
    <BaseField.Error
      match={isInvalid}
      className="text-caption text-danger-text break-words text-pretty"
    >
      {children}
    </BaseField.Error>
  );
}

/**
 * One form field. Assemble Field.Root (name, invalid) > Field.Label, an Input, Field.Description,
 * Field.Error. With TanStack Form, set invalid from the field's errors and show the first one.
 */
export const Field = { Root, Label, Description, Error };
