import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const courses = sqliteTable('courses', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  goal: text('goal').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  date: text('date'),
  durationMinutes: integer('duration_minutes').default(60),
  description: text('description').default(''),
  order: integer('order').notNull().default(0),
})

export const topics = sqliteTable('topics', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: text('content').default(''),
  order: integer('order').notNull().default(0),
})

export const learnerProgress = sqliteTable('learner_progress', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  inviteToken: text('invite_token').notNull().unique(),
  learnerEmail: text('learner_email').notNull(),
  completedTopicIds: text('completed_topic_ids').notNull().default('[]'),
  lastActiveAt: text('last_active_at').notNull(),
})
