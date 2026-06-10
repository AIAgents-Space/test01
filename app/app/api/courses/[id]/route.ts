import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { courses, sessions, topics } from '@/lib/db/schema'
import { eq, asc } from 'drizzle-orm'
import { now } from '@/lib/utils'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const course = await db.query.courses.findFirst({ where: eq(courses.id, id) })
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const sessionRows = await db.query.sessions.findMany({
    where: eq(sessions.courseId, id),
    orderBy: asc(sessions.order),
  })

  const topicRows = await db.query.topics.findMany({
    orderBy: asc(topics.order),
  })

  const sessionsWithTopics = sessionRows.map((s) => ({
    ...s,
    topics: topicRows.filter((t) => t.sessionId === s.id),
  }))

  return NextResponse.json({ ...course, sessions: sessionsWithTopics })
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  await db.update(courses).set({ ...body, updatedAt: now() }).where(eq(courses.id, id))
  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await db.delete(courses).where(eq(courses.id, id))
  return NextResponse.json({ ok: true })
}
