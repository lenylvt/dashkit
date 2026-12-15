import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { FocusedPage } from "@/web/design-system/molecules/focused-page";
import { Banner } from "@/web/design-system/primitives/banner";
import { useDashKit } from "@/web/dashkit/dashkit-context";
import { useAppForm } from "@/web/dashkit/forms/use-app-form";
import { authClient } from "@/web/lib/auth";

import { sessionQuery, setupQuery } from "./auth-queries";
import { signUpSchema } from "./auth-schemas";

/** The first account of the workspace, which becomes its admin. Everyone after is invited. */
export function SignUpPage() {
  const { name, icon } = useDashKit();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useAppForm({
    defaultValues: { name: "", email: "", password: "" },
    validators: { onChange: signUpSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error } = await authClient.signUp.email(value);
      if (error) {
        setServerError(error.message ?? "Couldn’t create your account. Try again in a moment.");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
      queryClient.setQueryData(setupQuery.queryKey, { isWorkspaceEmpty: false });
      await router.navigate({ to: "/" });
    },
  });

  return (
    <FocusedPage
      icon={icon}
      title={`Set up ${name}`}
      description="Use the owner’s email set for this workspace: your account manages it and invites the others."
    >
      <form.AppForm>
        <form.Root>
          {serverError !== null && <Banner tone="danger" title={serverError} />}
          <form.AppField name="name">
            {(field) => <field.TextField label="Name" autoComplete="name" />}
          </form.AppField>
          <form.AppField name="email">
            {(field) => (
              <field.TextField label="Email" type="email" inputMode="email" autoComplete="email" />
            )}
          </form.AppField>
          <form.AppField name="password">
            {(field) => (
              <field.TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                description="At least 10 characters."
              />
            )}
          </form.AppField>
          <form.SubmitButton pendingLabel="Creating your account…">
            Create account
          </form.SubmitButton>
        </form.Root>
      </form.AppForm>
    </FocusedPage>
  );
}
