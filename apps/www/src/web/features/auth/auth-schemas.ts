import { z } from "zod";

// The server's own rule (createAuth: minPasswordLength); the form says it before the request.
const PASSWORD_MIN_LENGTH = 10;

export const signInSchema = z.object({
  email: z.email("Enter your email address, such as ada@example.com."),
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name, as your team will see it."),
  email: z.email("Enter your email address, such as ada@example.com."),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`),
});
