'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type Course = {
  id: string
  title: string
  goal: string
  session_count: number
  learner_count: number
  created_at: string
}

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/courses')
      .then((r) => r.json())
      .then((data) => {
        setCourses(data)
        setLoading(false)
      })
  }, [])

  async function deleteCourse(id: string) {
    if (!confirm('Delete this course?')) return
    await fetch(`/api/courses/${id}`, { method: 'DELETE' })
    setCourses((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <Link
            href="/courses/new"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            + New Course
          </Link>
        </div>

        {loading ? (
          <p className="text-gray-400 text-sm">Loading...</p>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg mb-2">No courses yet</p>
            <p className="text-sm">Create your first course with AI assistance</p>
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between hover:border-indigo-300 transition"
              >
                <div>
                  <h2 className="font-semibold text-gray-900">{c.title}</h2>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{c.goal}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-400">
                    <span>{c.session_count} sessions</span>
                    <span>{c.learner_count} learners</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push(`/courses/${c.id}`)}
                    className="text-sm text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCourse(c.id)}
                    className="text-sm text-red-400 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
