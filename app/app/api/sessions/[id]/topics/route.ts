import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { topics } from '@/lib/db/schema'
import { eq, max } from 'drizzle-orm'
import { newId } from '@/lib/utils'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: sessionId } = await params
  const body = await req.json()

  const [maxRow] = await db
    .select({ maxOrder: max(topics.order) })
    .from(topics)
    .where(eq(topics.sessionId, sessionId))

  const order = (maxRow?.maxOrder ?? -1) + 1
  const id = newId()

  await db.insert(topics).values({
    id,
    sessionId,
    title: body.title ?? 'New Topic',
    content: body.content ?? '',
    order,
  })

  return NextResponse.json({ id, sessionId, order, ...body }, { status: 201 })
}
