import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sessions } from '@/lib/db/schema'
import { eq, asc, max } from 'drizzle-orm'
import { newId } from '@/lib/utils'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: courseId } = await params
  const body = await req.json()

  const [maxRow] = await db
    .select({ maxOrder: max(sessions.order) })
    .from(sessions)
    .where(eq(sessions.courseId, courseId))

  const order = (maxRow?.maxOrder ?? -1) + 1
  const id = newId()

  await db.insert(sessions).values({
    id,
    courseId,
    title: body.title ?? 'New Session',
    date: body.date ?? null,
    durationMinutes: body.durationMinutes ?? 60,
    description: body.description ?? '',
    order,
  })

  return NextResponse.json({ id, courseId, order, ...body }, { status: 201 })
}
