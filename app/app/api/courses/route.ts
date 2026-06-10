import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { courses } from '@/lib/db/schema'
import { newId, now } from '@/lib/utils'

export async function GET() {
  const rows = db.$client.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM sessions WHERE course_id = c.id) as session_count,
      (SELECT COUNT(*) FROM learner_progress WHERE course_id = c.id) as learner_count
    FROM courses c
    ORDER BY c.created_at DESC
  `).all()
  return NextResponse.json(rows)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { title, goal } = body
  const id = newId()
  const ts = now()
  await db.insert(courses).values({ id, title, goal, createdAt: ts, updatedAt: ts })
  return NextResponse.json({ id, title, goal, createdAt: ts, updatedAt: ts }, { status: 201 })
}
