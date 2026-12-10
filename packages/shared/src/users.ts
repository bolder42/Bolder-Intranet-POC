import { z } from "zod";
import { LocaleSchema } from "./locale.js";
import { RoleSchema } from "./roles.js";

/** The current user's profile as returned by GET / PATCH /api/users/me. */
export const UserProfileSchema = z.object({
  id: z.number(),
  email: z.email(),
  name: z.string(),
  role: RoleSchema,
  image: z.string().nullable(),
  /** Interface language chosen by the account (persisted). */
  locale: LocaleSchema,
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * Profile photo URL: only http(s) schemes are accepted (blocks `javascript:`
 * and other script-bearing schemes). The empty string is allowed as a
 * sentinel meaning "clear the photo"; the service maps it to null.
 */
const ProfileImageSchema = z
  .string()
  .max(500)
  .refine((value) => value === "" || /^https?:\/\//.test(value), {
    message: "Image must be an http(s) URL.",
  });

/**
 * Partial profile update. Only the keys present are persisted; `image: ""`
 * clears the photo. `locale` is the account's interface language and is
 * persisted only when present (see MODULES.md → Settings and profile).
 */
export const UpdateMeSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  image: ProfileImageSchema.optional(),
  locale: LocaleSchema.optional(),
});
export type UpdateMeInput = z.infer<typeof UpdateMeSchema>;
