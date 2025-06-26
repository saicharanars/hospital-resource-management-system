import {
  timestamp,
  boolean,
  uuid,
  pgTable,
  varchar,
  pgEnum,
  index,
  foreignKey,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
export const roleEnum = pgEnum('role', ['patient', 'doctor', 'admin']);

export const usersTable = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
  role: roleEnum().notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  verified: boolean(),
  verificationtoken: varchar({ length: 64 }),
});
export const tokensTable = pgTable(
  'tokens',
  {
    id: uuid().primaryKey().defaultRandom(),
    tokenHash: varchar({ length: 64 }).notNull(),
    userId: uuid('user_id').notNull(),
    used: boolean().notNull().default(false),
    usedAt: timestamp('used_at'),
    familyId: uuid('family_id').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index('tokens_user_id_idx').on(table.userId),
    tokenHashIdx: index('tokens_token_hash_idx').on(table.tokenHash),
    expiresAtIdx: index('tokens_expires_at_idx').on(table.expiresAt),

    userFk: foreignKey({
      columns: [table.userId],
      foreignColumns: [usersTable.id],
      name: 'tokens_user_fk',
    }).onDelete('cascade'),
  })
);

export const usersRelations = relations(usersTable, ({ many }) => ({
  tokens: many(tokensTable), // Changed from 'posts' to 'tokens'
}));

export const tokensRelations = relations(tokensTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [tokensTable.userId],
    references: [usersTable.id],
  }),
}));
