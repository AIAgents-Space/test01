'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'

type Invite = { id: string; learner_email: string; invite_token: string }

export default function InvitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [invites, setInvites] = useState<Invite[]>([])
  const [email, setEmail] = useState('')
  const [newLink, setNewLink] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetch(`/api/courses/${id}/invite`)
      .then((r) => r.json())
      .then(setInvites)
  }, [id])

  async function invite() {
    if (!email.trim()) return
    setSending(true)
    const res = await fetch(`/api/courses/${id}/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await res.json()
    setInvites((prev) => [...prev, { id: data.id, learner_email: data.email, invite_token: data.token }])
    setNewLink(data.inviteLink)
    setEmail('')
    setSending(false)
  }

  function inviteLink(token: string) {
    return `${window.location.origin}/learn/${token}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => router.push(`/courses/${id}`)} className="text-sm text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1">
          ← Back to Course
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Invite Learners</h1>

        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && invite()}
              placeholder="learner@example.com"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={invite}
              disabled={sending}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {sending ? '...' : 'Invite'}
            </button>
          </div>

          {newLink && (
            <div className="mt-3 p-3 bg-green-50 rounded-lg">
              <p className="text-xs text-green-700 font-medium mb-1">Invite link created:</p>
              <div className="flex items-center gap-2">
                <code className="text-xs text-green-800 flex-1 break-all">{newLink}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(newLink)}
                  className="text-xs text-green-600 hover:text-green-800 whitespace-nowrap"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>

        {invites.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {invites.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-4">
                <span className="text-sm text-gray-700">{inv.learner_email}</span>
                <button
                  onClick={() => navigator.clipboard.writeText(inviteLink(inv.invite_token))}
                  className="text-xs text-indigo-500 hover:text-indigo-700"
                >
                  Copy link
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
