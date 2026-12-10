import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Users are global (not partitioned by project). Roles are global roles;
 * per-project roles live in `project_members`.
 */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  /** Public profile photo URL (http/https). Null = monogram avatar. */
  image: text("image"),
  role: text("role", { enum: ["dev", "tech_lead", "admin"] })
    .notNull()
    .default("dev"),
  /** Interface language chosen by the account (EN/PT); default English. */
  locale: text("locale", { enum: ["en", "pt"] }).notNull().default("en"),
  createdAt: integer("created_at", { mode: "number" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
