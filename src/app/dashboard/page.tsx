'use client'

export const dynamic = 'force-dynamic'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Score, Charity } from '@/types'
import { Plus, Edit, Trash2, Heart } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'

const scoreSchema = z.object({
  score: z.number().min(1).max(45),
  date: z.string(),
})

type ScoreForm = z.infer<typeof scoreSchema>

export default function Dashboard() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [scores, setScores] = useState<Score[]>([])
  const [loadingScores, setLoadingScores] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingScore, setEditingScore] = useState<Score | null>(null)
  const [charity, setCharity] = useState<Charity | null>(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ScoreForm>({
    resolver: zodResolver(scoreSchema),
  })

  const fetchScores = async () => {
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', user!.id)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching scores:', error)
    } else {
      setScores(data || [])
    }
    setLoadingScores(false)
  }

  const fetchCharity = async () => {
    if (!profile?.charity_id) return

    const { data, error } = await supabase
      .from('charities')
      .select('*')
      .eq('id', profile.charity_id)
      .single()

    if (error) {
      console.error('Error fetching charity:', error)
    } else {
      setCharity(data)
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/signin')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchScores()
      fetchCharity()
    }
  }, [user, profile?.charity_id])

  const addScore = async (data: ScoreForm) => {
    // Check if date already exists
    const existingScore = scores.find(s => s.date === data.date)
    if (existingScore) {
      alert('A score for this date already exists. Please edit the existing score instead.')
      return
    }

    // If 5 scores, delete oldest
    if (scores.length >= 5) {
      const oldestScore = scores[scores.length - 1] // since ordered desc, last is oldest
      await supabase.from('scores').delete().eq('id', oldestScore.id)
    }

    const { error } = await supabase
      .from('scores')
      .insert({
        user_id: user!.id,
        score: data.score,
        date: data.date,
      })

    if (error) {
      console.error('Error adding score:', error)
      alert('Failed to add score')
    } else {
      fetchScores()
      setShowAddForm(false)
      reset()
    }
  }

  const updateScore = async (data: ScoreForm) => {
    if (!editingScore) return

    const { error } = await supabase
      .from('scores')
      .update({ score: data.score })
      .eq('id', editingScore.id)

    if (error) {
      console.error('Error updating score:', error)
      alert('Failed to update score')
    } else {
      fetchScores()
      setEditingScore(null)
      reset()
    }
  }

  const deleteScore = async (scoreId: string) => {
    const { error } = await supabase
      .from('scores')
      .delete()
      .eq('id', scoreId)

    if (error) {
      console.error('Error deleting score:', error)
    } else {
      fetchScores()
    }
  }

  const handleFormSubmit = (data: ScoreForm) => {
    if (editingScore) {
      updateScore(data)
    } else {
      addScore(data)
    }
  }

  const handleSubscribe = async () => {
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          priceId: process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID,
        }),
      })

      const { url } = await response.json()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Subscription error:', error)
    }
  }

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <div className="flex items-center gap-4">
                <span className="text-gray-700">Welcome, {profile?.full_name || user.email}</span>
                {profile?.is_admin && (
                  <Link
                    href="/admin/dashboard"
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Sign Out
                </button>
              </div>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Subscription Status */}
          <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Subscription Status</h3>
                  <div className="mt-2 max-w-xl text-sm text-gray-500">
                    <p>Status: {profile?.is_admin ? 'Admin' : profile?.subscription_status === 'active' ? 'Active Subscriber' : 'Inactive'}</p>
                  </div>
                </div>
                {!profile?.is_admin && (
                  <button
                    onClick={handleSubscribe}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Subscribe
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Charity */}
          <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Your Charity</h3>
                  {charity ? (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-900">{charity.name}</p>
                      <p className="text-sm text-gray-500">{charity.description}</p>
                      <p className="text-sm text-gray-500">Contribution: {profile?.contribution_percentage}%</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-gray-500">No charity selected yet.</p>
                  )}
                </div>
                <Link
                  href="/charities"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  {charity ? 'Change Charity' : 'Select Charity'}
                </Link>
              </div>
            </div>
          </div>

          {/* Scores */}
          {(profile?.is_admin || profile?.subscription_status === 'active') && (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Your Scores (Last 5)</h3>
              {!showAddForm && !editingScore && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Score
                </button>
              )}
            </div>

            {/* Add/Edit Form */}
            {(showAddForm || editingScore) && (
              <div className="px-4 py-4 border-t border-gray-200">
                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                  <div className="flex gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Score (1-45)</label>
                      <input
                        type="number"
                        {...register('score', { valueAsNumber: true })}
                        min={1}
                        max={45}
                        defaultValue={editingScore?.score}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.score && <p className="mt-1 text-sm text-red-600">{errors.score.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date</label>
                      <input
                        type="date"
                        {...register('date')}
                        defaultValue={editingScore?.date || new Date().toISOString().split('T')[0]}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : editingScore ? 'Update Score' : 'Add Score'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false)
                        setEditingScore(null)
                        reset()
                      }}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <ul className="divide-y divide-gray-200">
              {loadingScores ? (
                <li className="px-4 py-4">Loading scores...</li>
              ) : scores.length === 0 ? (
                <li className="px-4 py-4 text-gray-500">No scores yet. Add your first score!</li>
              ) : (
                scores.map((score) => (
                  <li key={score.id} className="px-4 py-4 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Score: {score.score}
                      </p>
                      <p className="text-sm text-gray-500">
                        Date: {new Date(score.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingScore(score)
                          reset({ score: score.score, date: score.date })
                        }}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteScore(score.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
          )}
        </div>
      </main>
    </div>
  )
}