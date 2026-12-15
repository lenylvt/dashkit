/**
 * What went wrong with a sign-in link, from the code the server put in the URL. Unknown codes
 * get the general message: the person needs the same next step either way.
 */
export function signInError(code: string | undefined, productName: string) {
  if (code === undefined) {
    return undefined;
  }
  if (code === "ACCESS_DENIED") {
    return {
      title: `This email has no access to ${productName} yet`,
      description: "Ask an admin of this workspace to invite you, then sign in again.",
    };
  }
  return {
    title: "That sign-in link no longer works",
    description: "Links work once, for 10 minutes. Send yourself a new one below.",
  };
}
