import { z } from "zod";

export const signupSchema = z.object({
    username: z.string().trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(
        /^[a-zA-Z0-9_]+$/,
        "Only letters, numbers, and underscores are allowed"
  ),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must not exceed 64 characters"),

  photo: z.string()
  .url("Invalid photo URL")
  .optional()
});

export const signinSchema = z.object({
    username: z.string().trim()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(
        /^[a-zA-Z0-9_]+$/,
        "Only letters, numbers, and underscores are allowed"
  ),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must not exceed 64 characters")
});

export const roomSchema = z.object({
    slug: z.string()
    .min(3, "room name must be at least 3 characters")
    .max(20, "room name must not exceed 20 characters"),
    type: z.enum(["PUBLIC", "PRIVATE"])
})