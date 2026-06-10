import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(req: Request) {
  const { title, goal, sessionCount = 5 } = await req.json()

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: `You are an expert course designer. When given a course title and goal, you create a well-structured learning agenda. Always respond with valid JSON only, no markdown.`,
    messages: [
      {
        role: 'user',
        content: `Create a course agenda for:
Title: ${title}
Goal: ${goal}
Number of sessions: ${sessionCount}

Respond with JSON in this exact format:
{
  "sessions": [
    {
      "title": "Day 1 · Topic Name",
      "description": "Short goal for this session",
      "suggestedDurationMinutes": 90,
      "topics": [
        { "title": "Topic title" }
      ]
    }
  ]
}

Each session should have 3-5 topics. Build up complexity progressively.`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const data = JSON.parse(text)
  return NextResponse.json(data)
}
