import { z } from "zod";
import { LocaleSchema } from "./locale.js";
import { RoleSchema } from "./roles.js";

export const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});
export type LoginInput = z.infer<typeof LoginSchema>;

/**
 * Registration is invite-gated: the account's global role is derived
 * server-side from the invite, so a client-supplied `role` is intentionally
 * NOT accepted here (it would be a privilege-escalation hole).
 */
export const RegisterSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  name: z.string().min(1),
  inviteCode: z.string().trim().min(1).max(64),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const UserPublicSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.email(),
  role: RoleSchema,
  /** Public profile photo URL; null = the UI shows a monogram instead. */
  image: z.string().nullable(),
  /** Interface language chosen by the account (persisted). */
  locale: LocaleSchema,
});
export type UserPublic = z.infer<typeof UserPublicSchema>;

export const AuthResponseSchema = z.object({
  user: UserPublicSchema,
  token: z.string(),
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
