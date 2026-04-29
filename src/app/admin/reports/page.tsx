'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Users, DollarSign, Heart, Trophy } from 'lucide-react'

interface AnalyticsData {
  totalUsers: number
  activeUsers: number
  totalPrizePool: number
  totalCharityContributions: number
  totalDraws: number
  totalWinners: number
  monthlyStats: {
    month: string
    users: number
    prizePool: number
    charity: number
    winners: number
  }[]
}

export default function AdminReports() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
    fetchAnalytics()
  }, [router])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)

      // Get total users and profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError)
        return
      }

      const totalUsers = profiles?.length || 0
      const activeUsers = profiles?.filter(p => p.subscription_status === 'active').length || 0

      // Get prize pools
      const { data: prizePools } = await supabase
        .from('prize_pools')
        .select('total_amount, created_at')

      const totalPrizePool = prizePools?.reduce((sum, pool) => sum + (pool.total_amount || 0), 0) || 0

      // Calculate charity contributions (10% of subscriptions)
      const totalCharityContributions = activeUsers * 10 // Assuming $10/month

      // Get draws and winners
      const { data: draws } = await supabase
        .from('draws')
        .select('*')

      const { data: winners } = await supabase
        .from('winners')
        .select('*')

      const totalDraws = draws?.length || 0
      const totalWinners = winners?.length || 0

      // Monthly stats (last 6 months)
      const monthlyStats = []
      for (let i = 5; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        const monthKey = date.toISOString().slice(0, 7) // YYYY-MM

        const monthUsers = profiles?.filter(p =>
          p.created_at.startsWith(monthKey)
        ).length || 0

        const monthPrizePools = prizePools?.filter(pool =>
          pool.created_at?.startsWith(monthKey)
        ) || []

        const monthPrize = monthPrizePools.reduce((sum, pool) => sum + (pool.total_amount || 0), 0)

        const monthWinners = winners?.filter(w =>
          w.created_at.startsWith(monthKey)
        ).length || 0

        monthlyStats.push({
          month: monthKey,
          users: monthUsers,
          prizePool: monthPrize,
          charity: monthUsers * 10, // Assuming $10/month charity contribution
          winners: monthWinners
        })
      }

      setAnalytics({
        totalUsers,
        activeUsers,
        totalPrizePool,
        totalCharityContributions,
        totalDraws,
        totalWinners,
        monthlyStats
      })

    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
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
              <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {loading ? (
            <div className="text-center">Loading analytics...</div>
          ) : analytics ? (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Users className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                          <dd className="text-lg font-medium text-gray-900">{analytics.totalUsers}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">A</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Active Subscribers</dt>
                          <dd className="text-lg font-medium text-gray-900">{analytics.activeUsers}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <DollarSign className="h-6 w-6 text-gray-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Prize Pool</dt>
                          <dd className="text-lg font-medium text-gray-900">${analytics.totalPrizePool.toFixed(2)}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Heart className="h-6 w-6 text-red-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Charity Contributions</dt>
                          <dd className="text-lg font-medium text-gray-900">${analytics.totalCharityContributions.toFixed(2)}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Trophy className="h-6 w-6 text-yellow-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Draws</dt>
                          <dd className="text-lg font-medium text-gray-900">{analytics.totalDraws}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">W</span>
                        </div>
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Winners</dt>
                          <dd className="text-lg font-medium text-gray-900">{analytics.totalWinners}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Monthly Trends */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Monthly Trends (Last 6 Months)</h3>

                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Month
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            New Users
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Prize Pool
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Charity
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Winners
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {analytics.monthlyStats.map((month, index) => (
                          <tr key={month.month}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {new Date(month.month + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {month.users}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              ${month.prizePool.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              ${month.charity.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {month.winners}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Additional Insights */}
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Platform Health</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">User Engagement Rate</span>
                        <span className="text-sm font-medium">
                          {analytics.totalUsers > 0 ? ((analytics.activeUsers / analytics.totalUsers) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Average Prize per User</span>
                        <span className="text-sm font-medium">
                          ${analytics.totalUsers > 0 ? (analytics.totalPrizePool / analytics.totalUsers).toFixed(2) : '0.00'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Charity per Active User</span>
                        <span className="text-sm font-medium">
                          ${analytics.activeUsers > 0 ? (analytics.totalCharityContributions / analytics.activeUsers).toFixed(2) : '0.00'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Win Rate</span>
                        <span className="text-sm font-medium">
                          {analytics.totalUsers > 0 ? ((analytics.totalWinners / analytics.totalUsers) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Revenue Breakdown</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Monthly Revenue</span>
                        <span className="text-sm font-medium">${(analytics.activeUsers * 10).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Prize Pool Allocation</span>
                        <span className="text-sm font-medium">50% (${(analytics.activeUsers * 5).toFixed(2)})</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Charity Allocation</span>
                        <span className="text-sm font-medium">10% (${(analytics.activeUsers * 1).toFixed(2)})</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Platform Profit</span>
                        <span className="text-sm font-medium">40% (${(analytics.activeUsers * 4).toFixed(2)})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500">
              Unable to load analytics data
            </div>
          )}
        </div>
      </main>
    </div>
  )
}