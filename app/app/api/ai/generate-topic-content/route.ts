import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(req: Request) {
  const { topicTitle, courseTitle, sessionTitle, existingContent } = await req.json()

  const isExpand = Boolean(existingContent)

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: `You are an expert educator creating structured lesson notes. Write clear, practical content. Respond with markdown only.`,
    messages: [
      {
        role: 'user',
        content: isExpand
          ? `Expand and enrich this lesson content for the topic "${topicTitle}" (from course "${courseTitle}", session "${sessionTitle}"). Add more detail, better examples, and common mistakes.

Existing content:
${existingContent}

Keep the same structure but make it richer.`
          : `Write structured lesson notes for:
Topic: ${topicTitle}
Session: ${sessionTitle}
Course: ${courseTitle}

Use this exact format:

**Key Points**
- Point 1
- Point 2
- Point 3

**Explanation**
2-3 paragraphs explaining the concept clearly.

**Examples**
- Example 1: ...
- Example 2: ...

**Common Mistakes**
- Mistake 1
- Mistake 2`,
      },
    ],
  })

  const content = message.content[0].type === 'text' ? message.content[0].text : ''
  return NextResponse.json({ content })
}
