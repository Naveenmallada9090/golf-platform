'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Winner, Draw } from '@/types'
import { ArrowLeft, Eye, CheckCircle, XCircle, Upload } from 'lucide-react'

interface WinnerWithDetails extends Winner {
  user_name?: string
  draw?: Draw
}

export default function AdminWinners() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [winners, setWinners] = useState<WinnerWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedWinner, setSelectedWinner] = useState<WinnerWithDetails | null>(null)
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
    fetchWinners()
  }, [router])

  const fetchWinners = async () => {
    try {
      setLoading(true)

      // Fetch winners with draw info and user profiles
      const { data: winnersData, error } = await supabase
        .from('winners')
        .select(`
          *,
          draws (
            month_year,
            numbers,
            draw_type,
            status
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching winners:', error)
        return
      }

      // Get user names
      const userIds = winnersData?.map(w => w.user_id) || []
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds)

      const profileMap: { [key: string]: string } = profiles?.reduce((acc, p) => ({ ...acc, [p.id]: p.full_name || 'Unknown' }), {}) || {}

      const winnersWithDetails = winnersData?.map(winner => ({
        ...winner,
        user_name: profileMap[winner.user_id] || 'Unknown User',
        draw: winner.draws
      })) || []

      setWinners(winnersWithDetails)
    } catch (error) {
      console.error('Error fetching winners:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateWinnerStatus = async (winnerId: string, status: 'pending' | 'approved' | 'paid') => {
    try {
      const { error } = await supabase
        .from('winners')
        .update({ status })
        .eq('id', winnerId)

      if (error) throw error

      await fetchWinners()
    } catch (error) {
      console.error('Error updating winner status:', error)
      alert('Failed to update winner status')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'approved': return 'text-blue-600 bg-blue-100'
      case 'paid': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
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
              <h1 className="text-3xl font-bold text-gray-900">Winners Management</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-bold">P</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {winners.filter(w => w.status === 'pending').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-bold">A</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Approved</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {winners.filter(w => w.status === 'approved').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-bold">$</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Paid</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {winners.filter(w => w.status === 'paid').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-bold">T</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Total Prize</dt>
                      <dd className="text-lg font-medium text-gray-900">
                        ${winners.reduce((sum, w) => sum + (w.prize_amount || 0), 0).toFixed(2)}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Winners List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">All Winners ({winners.length})</h3>
            </div>

            {loading ? (
              <div className="px-4 py-4">Loading winners...</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {winners.map((winner) => (
                  <li key={winner.id} className="px-4 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {winner.user_name} - {winner.match_type} Match{winner.match_type > 1 ? 'es' : ''}
                            </p>
                            <p className="text-sm text-gray-500">
                              Draw: {winner.draw?.month_year} | Prize: ${winner.prize_amount?.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500">
                              Status: <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(winner.status)}`}>
                                {winner.status}
                              </span>
                            </p>
                            {winner.proof_url && (
                              <p className="text-sm text-indigo-600">
                                <a href={winner.proof_url} target="_blank" rel="noopener noreferrer">
                                  View Proof
                                </a>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedWinner(winner)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {winner.status === 'pending' && (
                          <button
                            onClick={() => updateWinnerStatus(winner.id, 'approved')}
                            className="text-green-600 hover:text-green-900"
                            title="Approve"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {winner.status === 'approved' && (
                          <button
                            onClick={() => updateWinnerStatus(winner.id, 'paid')}
                            className="text-blue-600 hover:text-blue-900"
                            title="Mark as Paid"
                          >
                            <Upload className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Winner Details Modal */}
          {selectedWinner && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Winner Details
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Winner:</p>
                      <p className="text-lg">{selectedWinner.user_name}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Match Type:</p>
                      <p className="text-lg">{selectedWinner.match_type} numbers matched</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Prize Amount:</p>
                      <p className="text-lg font-bold">${selectedWinner.prize_amount?.toFixed(2)}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Draw:</p>
                      <p>{selectedWinner.draw?.month_year} - {selectedWinner.draw?.numbers.join(', ')}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Status:</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedWinner.status)}`}>
                        {selectedWinner.status}
                      </span>
                    </div>

                    {selectedWinner.proof_url && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Proof:</p>
                        <a
                          href={selectedWinner.proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-500"
                        >
                          View Screenshot
                        </a>
                      </div>
                    )}

                    <div>
                      <p className="text-sm font-medium text-gray-700">Created:</p>
                      <p>{new Date(selectedWinner.created_at).toLocaleDateString()}</p>
                    </div>

                    <button
                      onClick={() => setSelectedWinner(null)}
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