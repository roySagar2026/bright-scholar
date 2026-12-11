import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const newUserSchema = z.object({
  email,
  name: z.string().trim().min(2, "Enter a name").max(80),
  password: z.string().min(12, "Use at least 12 characters").max(200),
  role: z.enum(["admin", "editor"]),
});
export type NewUserInput = z.infer<typeof newUserSchema>;
