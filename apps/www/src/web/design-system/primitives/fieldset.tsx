import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../foundations/cn";

type RootProps = Omit<ComponentProps<typeof BaseFieldset.Root>, "className" | "render"> & {
  className?: string;
};

function Root({ className, ...props }: RootProps) {
  return <BaseFieldset.Root {...props} className={cn("flex flex-col gap-4", className)} />;
}

/** The group's visible name, such as "Billing address". */
function Legend({ children }: { children: ReactNode }) {
  return (
    <BaseFieldset.Legend className="text-subtitle font-semibold text-balance">
      {children}
    </BaseFieldset.Legend>
  );
}

/**
 * Groups related fields under one visible name. Assemble Fieldset.Root > Fieldset.Legend, then the
 * Fields. Disabling the root disables every field in it.
 */
export const Fieldset = { Root, Legend };
