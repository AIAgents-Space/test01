'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Topic = { id: string; title: string; content: string; order: number }
type Session = {
  id: string
  title: string
  date: string | null
  durationMinutes: number
  description: string
  order: number
  topics: Topic[]
}
type Course = { id: string; title: string; goal: string; sessions: Session[] }

export default function CourseEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [course, setCourse] = useState<Course | null>(null)
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set())
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set())
  const [aiLoading, setAiLoading] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/courses/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setCourse(data)
        // Expand all sessions by default
        setExpandedSessions(new Set(data.sessions.map((s: Session) => s.id)))
      })
  }, [id])

  function toggleSession(sid: string) {
    setExpandedSessions((prev) => {
      const next = new Set(prev)
      next.has(sid) ? next.delete(sid) : next.add(sid)
      return next
    })
  }

  async function updateSession(sid: string, field: string, value: string | number) {
    if (!course) return
    setCourse({
      ...course,
      sessions: course.sessions.map((s) =>
        s.id === sid ? { ...s, [field]: value } : s
      ),
    })
    await fetch(`/api/sessions/${sid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    })
  }

  async function updateTopic(tid: string, field: string, value: string) {
    if (!course) return
    setCourse({
      ...course,
      sessions: course.sessions.map((s) => ({
        ...s,
        topics: s.topics.map((t) => (t.id === tid ? { ...t, [field]: value } : t)),
      })),
    })
    await fetch(`/api/topics/${tid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    })
  }

  async function addSession() {
    if (!course) return
    const res = await fetch(`/api/courses/${id}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New Session' }),
    })
    const session = await res.json()
    setCourse({ ...course, sessions: [...course.sessions, { ...session, topics: [] }] })
    setExpandedSessions((prev) => new Set([...prev, session.id]))
  }

  async function deleteSession(sid: string) {
    if (!confirm('Delete this session and all its topics?')) return
    await fetch(`/api/sessions/${sid}`, { method: 'DELETE' })
    setCourse((prev) =>
      prev ? { ...prev, sessions: prev.sessions.filter((s) => s.id !== sid) } : prev
    )
  }

  async function addTopic(sessionId: string) {
    if (!course) return
    const res = await fetch(`/api/sessions/${sessionId}/topics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New Topic' }),
    })
    const topic = await res.json()
    setCourse({
      ...course,
      sessions: course.sessions.map((s) =>
        s.id === sessionId ? { ...s, topics: [...s.topics, topic] } : s
      ),
    })
  }

  async function deleteTopic(tid: string) {
    await fetch(`/api/topics/${tid}`, { method: 'DELETE' })
    setCourse((prev) =>
      prev
        ? {
            ...prev,
            sessions: prev.sessions.map((s) => ({
              ...s,
              topics: s.topics.filter((t) => t.id !== tid),
            })),
          }
        : prev
    )
  }

  async function generateTopicContent(topic: Topic, session: Session, expand = false) {
    setAiLoading(topic.id)
    try {
      const res = await fetch('/api/ai/generate-topic-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: topic.title,
          courseTitle: course?.title,
          sessionTitle: session.title,
          existingContent: expand ? topic.content : undefined,
        }),
      })
      const data = await res.json()
      await updateTopic(topic.id, 'content', data.content)
      setExpandedTopics((prev) => new Set([...prev, topic.id]))
    } finally {
      setAiLoading(null)
    }
  }

  async function suggestTopics(session: Session) {
    setAiLoading(`suggest-${session.id}`)
    try {
      const res = await fetch('/api/ai/suggest-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionTitle: session.title,
          courseTitle: course?.title,
          existingTopics: session.topics.map((t) => t.title),
        }),
      })
      const data = await res.json()
      for (const t of data.topics ?? []) {
        const tRes = await fetch(`/api/sessions/${session.id}/topics`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: t.title }),
        })
        const newTopic = await tRes.json()
        setCourse((prev) =>
          prev
            ? {
                ...prev,
                sessions: prev.sessions.map((s) =>
                  s.id === session.id ? { ...s, topics: [...s.topics, newTopic] } : s
                ),
              }
            : prev
        )
      }
    } finally {
      setAiLoading(null)
    }
  }

  if (!course) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 text-sm">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-2">
          <button onClick={() => router.push('/')} className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
            ← My Courses
          </button>
          <Link href={`/courses/${id}/invite`} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
            Invite Learners
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-1">{course.title}</h1>
        <p className="text-sm text-gray-500 mb-8">{course.goal}</p>

        <div className="space-y-3">
          {course.sessions.map((session) => {
            const isOpen = expandedSessions.has(session.id)
            return (
              <div key={session.id} className="bg-white rounded-xl border border-gray-200">
                {/* Session header */}
                <div className="flex items-center gap-2 p-4 cursor-pointer" onClick={() => toggleSession(session.id)}>
                  <span className="text-gray-400 text-xs w-4">{isOpen ? '▾' : '▸'}</span>
                  <input
                    value={session.title}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateSession(session.id, 'title', e.target.value)}
                    className="flex-1 font-medium text-gray-900 border-0 focus:outline-none focus:ring-0 p-0 bg-transparent"
                  />
                  <input
                    type="date"
                    value={session.date ?? ''}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateSession(session.id, 'date', e.target.value)}
                    className="text-xs text-gray-400 border-0 focus:outline-none p-0 bg-transparent"
                  />
                  <span className="text-xs text-gray-300">{session.durationMinutes}min</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteSession(session.id) }}
                    className="text-gray-300 hover:text-red-400 ml-2 text-xs"
                  >
                    ✕
                  </button>
                </div>

                {isOpen && (
                  <div className="px-4 pb-4 border-t border-gray-100">
                    {session.description !== undefined && (
                      <input
                        value={session.description}
                        onChange={(e) => updateSession(session.id, 'description', e.target.value)}
                        placeholder="Session goal..."
                        className="w-full text-xs text-gray-500 border-0 focus:outline-none focus:ring-0 p-0 bg-transparent mt-2 mb-3"
                      />
                    )}

                    {/* Topics */}
                    <div className="space-y-1 ml-4">
                      {session.topics.map((topic) => {
                        const isTopicExpanded = expandedTopics.has(topic.id)
                        return (
                          <div key={topic.id} className="group">
                            <div className="flex items-center gap-2 py-1">
                              <span className="text-gray-200 text-xs">◦</span>
                              <input
                                value={topic.title}
                                onChange={(e) => updateTopic(topic.id, 'title', e.target.value)}
                                className="flex-1 text-sm text-gray-700 border-0 focus:outline-none focus:ring-0 p-0 bg-transparent"
                              />
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                {topic.content ? (
                                  <>
                                    <button
                                      onClick={() => setExpandedTopics((prev) => {
                                        const next = new Set(prev)
                                        next.has(topic.id) ? next.delete(topic.id) : next.add(topic.id)
                                        return next
                                      })}
                                      className="text-xs text-gray-400 hover:text-indigo-600 px-1.5 py-0.5 rounded hover:bg-indigo-50"
                                    >
                                      {isTopicExpanded ? 'hide' : 'view'}
                                    </button>
                                    <button
                                      disabled={aiLoading === topic.id}
                                      onClick={() => generateTopicContent(topic, session, true)}
                                      className="text-xs text-indigo-500 hover:text-indigo-700 px-1.5 py-0.5 rounded hover:bg-indigo-50 disabled:opacity-50"
                                    >
                                      {aiLoading === topic.id ? '...' : '✨ Expand'}
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    disabled={aiLoading === topic.id}
                                    onClick={() => generateTopicContent(topic, session)}
                                    className="text-xs text-indigo-500 hover:text-indigo-700 px-1.5 py-0.5 rounded hover:bg-indigo-50 disabled:opacity-50"
                                  >
                                    {aiLoading === topic.id ? '...' : '✨ Generate'}
                                  </button>
                                )}
                                <button
                                  onClick={() => deleteTopic(topic.id)}
                                  className="text-xs text-gray-300 hover:text-red-400 px-1"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                            {isTopicExpanded && topic.content && (
                              <div className="ml-4 mt-1 mb-2 p-3 bg-gray-50 rounded-lg">
                                <textarea
                                  value={topic.content}
                                  onChange={(e) => updateTopic(topic.id, 'content', e.target.value)}
                                  rows={8}
                                  className="w-full text-xs text-gray-600 font-mono border-0 focus:outline-none focus:ring-0 p-0 bg-transparent resize-none"
                                />
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>

                    {/* Session actions */}
                    <div className="flex gap-3 mt-3 ml-4">
                      <button
                        onClick={() => addTopic(session.id)}
                        className="text-xs text-gray-400 hover:text-gray-600"
                      >
                        + Add topic
                      </button>
                      <button
                        disabled={aiLoading === `suggest-${session.id}`}
                        onClick={() => suggestTopics(session)}
                        className="text-xs text-indigo-500 hover:text-indigo-700 disabled:opacity-50"
                      >
                        {aiLoading === `suggest-${session.id}` ? '...' : '✨ Suggest topics'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <button
          onClick={addSession}
          className="mt-4 w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition"
        >
          + Add Session
        </button>
      </div>
    </div>
  )
}
