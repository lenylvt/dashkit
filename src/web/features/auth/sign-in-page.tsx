import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { FocusedPage } from "@/web/design-system/molecules/focused-page";
import { Banner } from "@/web/design-system/primitives/banner";
import { useDashKit } from "@/web/dashkit/dashkit-context";
import { useAppForm } from "@/web/dashkit/forms/use-app-form";
import { authClient } from "@/web/lib/auth";

import { sessionQuery } from "./auth-queries";
import { signInSchema } from "./auth-schemas";

export function SignInPage({ redirectTo }: { redirectTo: string | undefined }) {
  const { name, icon } = useDashKit();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validators: { onChange: signInSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const { error } = await authClient.signIn.email(value);
      if (error) {
        setServerError(error.message ?? "Couldn’t sign you in. Try again in a moment.");
        return;
      }
      await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
      await router.navigate({ href: redirectTo ?? "/" });
    },
  });

  return (
    <FocusedPage
      icon={icon}
      title={`Sign in to ${name}`}
      footer="No account yet? Ask an admin of this workspace to invite you."
    >
      <form.AppForm>
        <form.Root>
          {serverError !== null && <Banner tone="danger" title={serverError} />}
          <form.AppField name="email">
            {(field) => (
              <field.TextField label="Email" type="email" inputMode="email" autoComplete="email" />
            )}
          </form.AppField>
          <form.AppField name="password">
            {(field) => (
              <field.TextField label="Password" type="password" autoComplete="current-password" />
            )}
          </form.AppField>
          <form.SubmitButton pendingLabel="Signing in…">Sign in</form.SubmitButton>
        </form.Root>
      </form.AppForm>
    </FocusedPage>
  );
}
