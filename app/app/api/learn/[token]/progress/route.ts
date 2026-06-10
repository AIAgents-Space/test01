import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { learnerProgress } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { now } from '@/lib/utils'

export async function PUT(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const { completedTopicIds } = await req.json()

  await db
    .update(learnerProgress)
    .set({
      completedTopicIds: JSON.stringify(completedTopicIds),
      lastActiveAt: now(),
    })
    .where(eq(learnerProgress.inviteToken, token))

  return NextResponse.json({ ok: true })
}
