import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { PasskeyIcon } from "@/web/design-system/foundations/icons";
import { FocusedPage } from "@/web/design-system/molecules/focused-page";
import { Banner } from "@/web/design-system/primitives/banner";
import { Button } from "@/web/design-system/primitives/button";
import { Separator } from "@/web/design-system/primitives/separator";
import { useDashKit } from "@/web/dashkit/dashkit-context";
import { useAppForm } from "@/web/dashkit/forms/use-app-form";
import { authClient } from "@/web/lib/auth";

import { sessionQuery } from "./auth-queries";
import { signInSchema } from "./auth-schemas";
import { CheckEmail } from "./check-email";
import { signInError } from "./sign-in-error";
import { usePasskeySignIn } from "./use-passkey-sign-in";

type SignInPageProps = {
  redirectTo: string | undefined;
  /** Set when a sign-in link sent the person back here. */
  errorCode: string | undefined;
  isWorkspaceEmpty: boolean;
};

/** No passwords: an emailed link, or a passkey once one is added. */
export function SignInPage({ redirectTo, errorCode, isWorkspaceEmpty }: SignInPageProps) {
  const { name, icon } = useDashKit();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const linkError = signInError(errorCode, name);

  const sendLink = async (email: string) => {
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: redirectTo ?? "/",
      errorCallbackURL: "/sign-in",
    });
    if (error) {
      setServerError(error.message ?? "Couldn’t send the link. Try again in a moment.");
      return false;
    }
    return true;
  };

  const passkey = usePasskeySignIn({
    onSignedIn: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
      await router.navigate({ href: redirectTo ?? "/" });
    },
    onError: setServerError,
  });

  const form = useAppForm({
    defaultValues: { email: "" },
    validators: { onChange: signInSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      if (await sendLink(value.email)) {
        setSentTo(value.email);
      }
    },
  });

  if (sentTo !== null) {
    return (
      <CheckEmail
        email={sentTo}
        error={serverError}
        onResend={() => sendLink(sentTo)}
        onChangeEmail={() => {
          setServerError(null);
          setSentTo(null);
        }}
      />
    );
  }

  return (
    <FocusedPage
      icon={icon}
      title={isWorkspaceEmpty ? `Set up ${name}` : `Sign in to ${name}`}
      description={
        isWorkspaceEmpty
          ? "Sign in with the owner’s email set for this workspace: your account manages it and invites the others."
          : "We’ll email you a link to sign in. No password to remember."
      }
      footer="No access yet? Ask an admin of this workspace to invite you."
    >
      <form.AppForm>
        <form.Root>
          {serverError !== null && <Banner tone="danger" title={serverError} />}
          {serverError === null && linkError !== undefined && (
            <Banner tone="warning" title={linkError.title} description={linkError.description} />
          )}
          <form.AppField name="email">
            {(field) => (
              // "webauthn" lets the browser offer saved passkeys in this field's autofill.
              <field.TextField
                label="Email"
                type="email"
                inputMode="email"
                autoComplete="email webauthn"
              />
            )}
          </form.AppField>
          <form.SubmitButton pendingLabel="Sending the link…">
            Email me a sign-in link
          </form.SubmitButton>
        </form.Root>
      </form.AppForm>
      {passkey.isSupported && (
        <>
          <Separator className="my-4" />
          <Button
            icon={PasskeyIcon}
            status={passkey.isPending ? "pending" : "idle"}
            pendingLabel="Waiting for your passkey…"
            onClick={() => void passkey.signIn()}
            className="w-full"
          >
            Sign in with a passkey
          </Button>
        </>
      )}
    </FocusedPage>
  );
}
