'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Draw, Score, Winner, PrizePool } from '@/types'
import { ArrowLeft, Play, Eye, CheckCircle, Trophy } from 'lucide-react'

export default function AdminDraws() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)
  const [simulationResults, setSimulationResults] = useState<{
    drawNumbers: number[]
    totalSubscribers: number
    totalPrizePool: number
    winners: { user: any; matches: number; scores: any[] }[]
    prizeBreakdown: { [key: string]: number }
  } | null>(null)
  const [selectedDraw, setSelectedDraw] = useState<Draw | null>(null)
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
    fetchDraws()
  }, [router])

  const fetchDraws = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('draws')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching draws:', error)
        return
      }

      setDraws(data || [])
    } catch (error) {
      console.error('Error fetching draws:', error)
    } finally {
      setLoading(false)
    }
  }

  const runSimulation = async () => {
    try {
      // Get all users with scores
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('subscription_status', 'active')

      if (!profiles || profiles.length === 0) {
        alert('No active subscribers found')
        return
      }

      // Get recent scores for all users
      const userIds = profiles.map(p => p.id)
      const { data: scores } = await supabase
        .from('scores')
        .select('*')
        .in('user_id', userIds)
        .order('date', { ascending: false })

      if (!scores || scores.length === 0) {
        alert('No scores found')
        return
      }

      // Group scores by user and take latest 5
      const userScores: { [key: string]: Score[] } = {}
      scores.forEach(score => {
        if (!userScores[score.user_id]) userScores[score.user_id] = []
        if (userScores[score.user_id].length < 5) {
          userScores[score.user_id].push(score)
        }
      })

      // Calculate prize pool (10% of subscriptions)
      const prizePool = profiles.length * 10 // Assuming $10/month per user

      // Generate random draw numbers (1-45)
      const drawNumbers = Array.from({length: 5}, () => Math.floor(Math.random() * 45) + 1)

      // Find winners
      const winners = []
      const userProfiles: { [key: string]: any } = profiles.reduce((acc, p) => ({ ...acc, [p.id]: p }), {})

      for (const [userId, userScoreList] of Object.entries(userScores)) {
        let matches = 0
        userScoreList.forEach(score => {
          if (drawNumbers.includes(score.score)) matches++
        })

        if (matches >= 3) {
          winners.push({
            user: userProfiles[userId],
            matches,
            scores: userScoreList
          })
        }
      }

      // Calculate prizes
      const totalPool = prizePool
      const fiveMatchPool = totalPool * 0.4
      const fourMatchPool = totalPool * 0.35
      const threeMatchPool = totalPool * 0.25

      const prizeDistribution = {
        drawNumbers,
        totalSubscribers: profiles.length,
        totalPrizePool: totalPool,
        winners: winners.sort((a, b) => b.matches - a.matches),
        prizeBreakdown: {
          '5-match': fiveMatchPool,
          '4-match': fourMatchPool,
          '3-match': threeMatchPool
        }
      }

      setSimulationResults(prizeDistribution)
    } catch (error) {
      console.error('Error running simulation:', error)
      alert('Failed to run simulation')
    }
  }

  const publishDraw = async () => {
    if (!simulationResults) {
      alert('Please run a simulation first')
      return
    }

    try {
      const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM

      // Create draw record
      const { data: draw, error: drawError } = await supabase
        .from('draws')
        .insert({
          month_year: currentMonth,
          numbers: simulationResults.drawNumbers,
          draw_type: 'random',
          status: 'published'
        })
        .select()
        .single()

      if (drawError) throw drawError

      // Create prize pool
      await supabase
        .from('prize_pools')
        .insert({
          draw_id: draw.id,
          total_amount: simulationResults.totalPrizePool,
          five_match_amount: simulationResults.prizeBreakdown['5-match'],
          four_match_amount: simulationResults.prizeBreakdown['4-match'],
          three_match_amount: simulationResults.prizeBreakdown['3-match']
        })

      // Create winners
      for (const winner of simulationResults.winners) {
        const prizeAmount = winner.matches === 5
          ? simulationResults.prizeBreakdown['5-match'] / Math.max(1, simulationResults.winners.filter(w => w.matches === 5).length)
          : winner.matches === 4
          ? simulationResults.prizeBreakdown['4-match'] / Math.max(1, simulationResults.winners.filter(w => w.matches === 4).length)
          : simulationResults.prizeBreakdown['3-match'] / Math.max(1, simulationResults.winners.filter(w => w.matches === 3).length)

        await supabase
          .from('winners')
          .insert({
            draw_id: draw.id,
            user_id: winner.user.id,
            match_type: winner.matches as 3 | 4 | 5,
            prize_amount: prizeAmount,
            status: 'pending'
          })
      }

      alert('Draw published successfully!')
      await fetchDraws()
      setSimulationResults(null)
    } catch (error) {
      console.error('Error publishing draw:', error)
      alert('Failed to publish draw')
    }
  }

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Link
                href="/admin/dashboard"
                className="mr-4 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">Draw Management</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Draw Controls */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Draw Controls</h3>

                <div className="space-y-4">
                  <button
                    onClick={runSimulation}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Run Simulation
                  </button>

                  {simulationResults && (
                    <button
                      onClick={publishDraw}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Publish Draw Results
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Simulation Results */}
            {simulationResults && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Simulation Results</h3>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Draw Numbers:</p>
                      <p className="text-lg font-bold text-indigo-600">
                        {simulationResults.drawNumbers.join(', ')}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Active Subscribers:</p>
                      <p className="text-lg">{simulationResults.totalSubscribers}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Total Prize Pool:</p>
                      <p className="text-lg font-bold">${simulationResults.totalPrizePool}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Prize Breakdown:</p>
                      <ul className="text-sm space-y-1">
                        <li>5-match: ${simulationResults.prizeBreakdown['5-match']}</li>
                        <li>4-match: ${simulationResults.prizeBreakdown['4-match']}</li>
                        <li>3-match: ${simulationResults.prizeBreakdown['3-match']}</li>
                      </ul>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Winners ({simulationResults.winners.length}):</p>
                      <div className="max-h-40 overflow-y-auto">
                        {simulationResults.winners.map((winner: any, index: number) => (
                          <div key={index} className="text-sm py-1 border-b border-gray-100">
                            <span className="font-medium">{winner.user.full_name}</span> - {winner.matches} matches
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Published Draws */}
          <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Published Draws</h3>
            </div>

            {loading ? (
              <div className="px-4 py-4">Loading draws...</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {draws.map((draw) => (
                  <li key={draw.id} className="px-4 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {draw.month_year} - {draw.draw_type}
                        </p>
                        <p className="text-sm text-gray-500">
                          Numbers: {draw.numbers.join(', ')}
                        </p>
                        <p className="text-sm text-gray-500">
                          Status: <span className={`font-medium ${draw.status === 'published' ? 'text-green-600' : 'text-yellow-600'}`}>
                            {draw.status}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedDraw(draw)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Draw Details Modal */}
          {selectedDraw && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white max-h-96 overflow-y-auto">
                <div className="mt-3">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Draw Details: {selectedDraw.month_year}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Numbers:</p>
                      <p className="text-lg font-bold">{selectedDraw.numbers.join(', ')}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Type:</p>
                      <p>{selectedDraw.draw_type}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Status:</p>
                      <p className={`font-medium ${selectedDraw.status === 'published' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {selectedDraw.status}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Created:</p>
                      <p>{new Date(selectedDraw.created_at).toLocaleDateString()}</p>
                    </div>

                    <button
                      onClick={() => setSelectedDraw(null)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}