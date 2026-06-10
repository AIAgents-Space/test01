import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(req: Request) {
  const { sessionTitle, courseTitle, existingTopics } = await req.json()

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `You are an expert course designer. Suggest additional topics for a session. Respond with valid JSON only.`,
    messages: [
      {
        role: 'user',
        content: `Suggest 3-5 additional topics for:
Session: ${sessionTitle}
Course: ${courseTitle}
Existing topics: ${existingTopics.join(', ')}

Respond with JSON: { "topics": [{ "title": "..." }] }
Do not repeat existing topics.`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}'
  const data = JSON.parse(text)
  return NextResponse.json(data)
}
