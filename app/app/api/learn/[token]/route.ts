import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { learnerProgress, courses, sessions, topics } from '@/lib/db/schema'
import { eq, asc } from 'drizzle-orm'

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  const progress = await db.query.learnerProgress.findFirst({
    where: eq(learnerProgress.inviteToken, token),
  })
  if (!progress) return NextResponse.json({ error: 'Invalid invite link' }, { status: 404 })

  const course = await db.query.courses.findFirst({
    where: eq(courses.id, progress.courseId),
  })

  const sessionRows = await db.query.sessions.findMany({
    where: eq(sessions.courseId, progress.courseId),
    orderBy: asc(sessions.order),
  })

  const topicRows = await db.query.topics.findMany({ orderBy: asc(topics.order) })

  const sessionsWithTopics = sessionRows.map((s) => ({
    ...s,
    topics: topicRows.filter((t) => t.sessionId === s.id),
  }))

  return NextResponse.json({
    course,
    sessions: sessionsWithTopics,
    completedTopicIds: JSON.parse(progress.completedTopicIds),
  })
}
