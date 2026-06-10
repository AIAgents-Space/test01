'use client'

import { useEffect, useState, use } from 'react'

type Topic = { id: string; title: string; content: string }
type Session = { id: string; title: string; date: string | null; durationMinutes: number; topics: Topic[] }
type Course = { id: string; title: string; goal: string }

export default function LearnPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [course, setCourse] = useState<Course | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set())
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set())
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/learn/${token}`)
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((data) => {
        setCourse(data.course)
        setSessions(data.sessions)
        setCompleted(new Set(data.completedTopicIds))
      })
      .catch(() => setError('Invalid or expired invite link.'))
  }, [token])

  const allTopics = sessions.flatMap((s) => s.topics)
  const totalTopics = allTopics.length
  const completedCount = allTopics.filter((t) => completed.has(t.id)).length
  const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0

  async function toggleTopic(topicId: string) {
    const next = new Set(completed)
    next.has(topicId) ? next.delete(topicId) : next.add(topicId)
    setCompleted(next)
    await fetch(`/api/learn/${token}/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completedTopicIds: Array.from(next) }),
    })
  }

  function sessionStatus(session: Session): 'done' | 'active' | 'upcoming' {
    const ids = session.topics.map((t) => t.id)
    if (ids.length === 0) return 'upcoming'
    if (ids.every((id) => completed.has(id))) return 'done'
    if (ids.some((id) => completed.has(id))) return 'active'
    return 'upcoming'
  }

  function statusIcon(status: 'done' | 'active' | 'upcoming') {
    if (status === 'done') return '✅'
    if (status === 'active') return '▶'
    return '○'
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    )
  }

  if (!course) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-bold text-gray-900">{course.title}</h1>
            <span className="text-sm font-medium text-indigo-600">{progressPct}% done</span>
          </div>
          {/* Progress bar */}
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-2 bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">{completedCount} / {totalTopics} topics completed</p>
        </div>

        {/* Sessions */}
        <div className="space-y-2">
          {sessions.map((session) => {
            const status = sessionStatus(session)
            const isOpen = expandedSessions.has(session.id)

            return (
              <div key={session.id} className="bg-white rounded-xl border border-gray-200">
                <button
                  onClick={() => {
                    setExpandedSessions((prev) => {
                      const next = new Set(prev)
                      next.has(session.id) ? next.delete(session.id) : next.add(session.id)
                      return next
                    })
                  }}
                  className="w-full flex items-center gap-3 p-4 text-left"
                >
                  <span className="text-base w-5 shrink-0">{statusIcon(status)}</span>
                  <span className={`flex-1 font-medium text-sm ${status === 'done' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                    {session.title}
                  </span>
                  {session.date && (
                    <span className="text-xs text-gray-300">{session.date}</span>
                  )}
                  <span className="text-gray-300 text-xs">{isOpen ? '▾' : '▸'}</span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 border-t border-gray-100">
                    <div className="space-y-1 mt-2">
                      {session.topics.map((topic) => {
                        const done = completed.has(topic.id)
                        const isExpanded = expandedTopics.has(topic.id)
                        return (
                          <div key={topic.id}>
                            <div className="flex items-center gap-3 py-1.5">
                              <input
                                type="checkbox"
                                checked={done}
                                onChange={() => toggleTopic(topic.id)}
                                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                              />
                              <span className={`text-sm flex-1 ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                {topic.title}
                              </span>
                              {topic.content && (
                                <button
                                  onClick={() => setExpandedTopics((prev) => {
                                    const next = new Set(prev)
                                    next.has(topic.id) ? next.delete(topic.id) : next.add(topic.id)
                                    return next
                                  })}
                                  className="text-xs text-indigo-400 hover:text-indigo-600"
                                >
                                  {isExpanded ? 'hide' : 'notes'}
                                </button>
                              )}
                            </div>
                            {isExpanded && topic.content && (
                              <div className="ml-7 mt-1 mb-2 p-3 bg-gray-50 rounded-lg text-xs text-gray-600 whitespace-pre-wrap">
                                {topic.content}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
