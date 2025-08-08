import { InferSelectModel, relations } from 'drizzle-orm'
import { pgTable, serial, text, timestamp, pgEnum } from 'drizzle-orm/pg-core'

// Enums for JOURNAL status and mood
export const statusEnum = pgEnum('status', [
  'backlog',
  'todo',
  'in_progress',
  'done',
])
export const moodEnum = pgEnum('mood', ['happy', 'sad', 'stressed', 'calm'])

// journals table
export const journals = pgTable('journals', {
  id: serial('id').primaryKey(),
  sleepHours: text('sleepHours').notNull(),
  note: text('note'),
  goal: text('goal'),
  status: statusEnum('status').default('backlog').notNull(),
  mood: moodEnum('mood').default('calm').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  userId: text('user_id').notNull(),
})

// Users table
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Relations between tables
export const journalsRelations = relations(journals, ({ one }) => ({
  user: one(users, {
    fields: [journals.userId],
    references: [users.id],
  }),
}))

export const usersRelations = relations(users, ({ many }) => ({
  journals: many(journals),
}))

// Types
export type Journal = InferSelectModel<typeof journals>
export type User = InferSelectModel<typeof users>

// Status and mood labels for display
export const JOURNAL_STATUS = {
  backlog: { label: 'Backlog', value: 'backlog' },
  todo: { label: 'Todo', value: 'todo' },
  in_progress: { label: 'In Progress', value: 'in_progress' },
  done: { label: 'Done', value: 'done' },
}

export const JOURNAL_MOOD = {
  happy: { label: 'Happy', value: 'happy' },
  sad: { label: 'Sad', value: 'sad' },
  stressed: { label: 'Stressed', value: 'stressed' },
  calm: { label: 'Calm', value: 'calm' },
}
