import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { learnerProgress, courses } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { newId, now } from '@/lib/utils'
import { randomBytes } from 'crypto'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const invites = await db.query.learnerProgress.findMany({
    where: eq(learnerProgress.courseId, id),
  })
  return NextResponse.json(invites)
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: courseId } = await params
  const { email } = await req.json()

  const token = randomBytes(24).toString('hex')
  const id = newId()

  await db.insert(learnerProgress).values({
    id,
    courseId,
    inviteToken: token,
    learnerEmail: email,
    completedTopicIds: '[]',
    lastActiveAt: now(),
  })

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'
  const inviteLink = `${baseUrl}/learn/${token}`

  // In production, send via email. For v1, just return the link.
  return NextResponse.json({ id, email, token, inviteLink }, { status: 201 })
}
