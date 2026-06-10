'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type TopicProposal = { title: string }
type SessionProposal = {
  title: string
  description: string
  suggestedDurationMinutes: number
  topics: TopicProposal[]
}

export default function NewCoursePage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [goal, setGoal] = useState('')
  const [sessionCount, setSessionCount] = useState(5)
  const [proposal, setProposal] = useState<SessionProposal[] | null>(null)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function generate() {
    if (!title.trim() || !goal.trim()) {
      setError('Please enter a title and goal.')
      return
    }
    setError('')
    setGenerating(true)
    try {
      const res = await fetch('/api/ai/generate-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, goal, sessionCount }),
      })
      const data = await res.json()
      setProposal(data.sessions)
    } catch {
      setError('AI generation failed. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  async function save() {
    if (!proposal) return
    setSaving(true)
    try {
      const courseRes = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, goal }),
      })
      const course = await courseRes.json()

      for (let i = 0; i < proposal.length; i++) {
        const s = proposal[i]
        const sessionRes = await fetch(`/api/courses/${course.id}/sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: s.title,
            description: s.description,
            durationMinutes: s.suggestedDurationMinutes,
          }),
        })
        const session = await sessionRes.json()

        for (const t of s.topics) {
          await fetch(`/api/sessions/${session.id}/topics`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: t.title }),
          })
        }
      }

      router.push(`/courses/${course.id}`)
    } catch {
      setError('Failed to save course. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <button
          onClick={() => router.push('/')}
          className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1"
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">New Course</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Intro to Python"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Learning Goal</label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What will learners be able to do after completing this course?"
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Sessions</label>
            <input
              type="number"
              value={sessionCount}
              onChange={(e) => setSessionCount(Number(e.target.value))}
              min={2}
              max={20}
              className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={generate}
            disabled={generating}
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {generating ? 'Generating...' : '✨ Generate Course Structure'}
          </button>
        </div>

        {proposal && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">AI Proposal — Review & Edit</h2>
              <button
                onClick={generate}
                className="text-sm text-indigo-600 hover:text-indigo-800"
              >
                ↻ Regenerate
              </button>
            </div>

            <div className="space-y-3">
              {proposal.map((s, si) => (
                <div key={si} className="bg-white rounded-xl border border-gray-200 p-4">
                  <input
                    value={s.title}
                    onChange={(e) => {
                      const updated = [...proposal]
                      updated[si] = { ...s, title: e.target.value }
                      setProposal(updated)
                    }}
                    className="font-medium text-gray-900 w-full border-0 focus:outline-none focus:ring-0 p-0 bg-transparent"
                  />
                  <p className="text-xs text-gray-400 mt-0.5">{s.suggestedDurationMinutes} min</p>
                  <ul className="mt-2 space-y-1">
                    {s.topics.map((t, ti) => (
                      <li key={ti} className="flex items-center gap-2">
                        <span className="text-gray-300 text-xs">◦</span>
                        <input
                          value={t.title}
                          onChange={(e) => {
                            const updated = [...proposal]
                            updated[si] = {
                              ...s,
                              topics: s.topics.map((top, idx) =>
                                idx === ti ? { title: e.target.value } : top
                              ),
                            }
                            setProposal(updated)
                          }}
                          className="text-sm text-gray-600 w-full border-0 focus:outline-none focus:ring-0 p-0 bg-transparent"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <button
              onClick={save}
              disabled={saving}
              className="mt-4 w-full bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition"
            >
              {saving ? 'Saving...' : '✓ Save Course'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
