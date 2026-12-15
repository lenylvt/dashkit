import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Enter your email address, such as ada@example.com."),
});
