import { pgTable, text, timestamp, integer, unique } from 'drizzle-orm/pg-core';

export const images = pgTable('images', {
  id: text('id').primaryKey(),
  data: text('data').notNull(),
  content_type: text('content_type').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('USER'),
  avatar_url: text('avatar_url'),
  activeContestId: text('activeContestId'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  photoUrls: text('photoUrls').notNull(),
  xUrl: text('xUrl').notNull(),
  upvotes: integer('upvotes').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const contests = pgTable('contests', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  contestName: text('contestName').notNull(),
  description: text('description').notNull(),
  rules: text('rules').notNull(),
  imageUrl: text('imageUrl').notNull(),
  xUrl: text('xUrl').notNull(),
  startDate: timestamp('startDate').notNull(),
  endDate: timestamp('endDate').notNull(),
  status: text('status').notNull().default('running'),
  votingStartDate: timestamp('votingStartDate'),
  votingEndDate: timestamp('votingEndDate'),
  maxProjectsPerUser: integer('maxProjectsPerUser').notNull().default(1),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

export const contestParticipants = pgTable('contestParticipants', {
  id: text('id').primaryKey(),
  contestId: text('contestId').notNull().references(() => contests.id, { onDelete: 'cascade' }),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  created_at: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({ uniq: unique().on(t.userId) }));

export const contestProjectVotes = pgTable('contestProjectVotes', {
  id: text('id').primaryKey(),
  contestId: text('contestId').notNull().references(() => contests.id, { onDelete: 'cascade' }),
  projectId: text('projectId').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  created_at: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({ uniq: unique().on(t.userId, t.contestId) }));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Contest = typeof contests.$inferSelect;
export type NewContest = typeof contests.$inferInsert;
export type ContestParticipant = typeof contestParticipants.$inferSelect;
export type ContestProjectVote = typeof contestProjectVotes.$inferSelect;
