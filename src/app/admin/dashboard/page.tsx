'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Users,
  Trophy,
  Heart,
  BarChart3,
  Settings,
  LogOut,
  UserCheck
} from 'lucide-react'

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check admin authentication
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('admin_session')
    router.push('/admin')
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
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">Administrator</span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* User Management */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-indigo-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">User Management</h3>
                    <p className="text-sm text-gray-500">View and edit user profiles, manage subscriptions</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/users"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    Manage Users
                  </Link>
                </div>
              </div>
            </div>

            {/* Draw Management */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <Trophy className="h-8 w-8 text-yellow-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Draw Management</h3>
                    <p className="text-sm text-gray-500">Configure draws, run simulations, publish results</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/draws"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700"
                  >
                    Manage Draws
                  </Link>
                </div>
              </div>
            </div>

            {/* Charity Management */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <Heart className="h-8 w-8 text-red-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Charity Management</h3>
                    <p className="text-sm text-gray-500">Add, edit, and manage charity listings</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/charities"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                  >
                    Manage Charities
                  </Link>
                </div>
              </div>
            </div>

            {/* Winners Management */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <UserCheck className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Winners Management</h3>
                    <p className="text-sm text-gray-500">Verify submissions and manage payouts</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/winners"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  >
                    Manage Winners
                  </Link>
                </div>
              </div>
            </div>

            {/* Reports & Analytics */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Reports & Analytics</h3>
                    <p className="text-sm text-gray-500">View platform statistics and analytics</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/reports"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    View Reports
                  </Link>
                </div>
              </div>
            </div>

            {/* System Settings */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <Settings className="h-8 w-8 text-gray-600" />
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">System Settings</h3>
                    <p className="text-sm text-gray-500">Configure system-wide settings</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link
                    href="/admin/settings"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    System Settings
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Admin Credentials Info */}
          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-medium text-yellow-800 mb-2">Admin Credentials</h3>
            <p className="text-yellow-700">
              <strong>Email:</strong> admin@digitalheroes.co.in<br />
              <strong>Password:</strong> admin123
            </p>
            <p className="text-sm text-yellow-600 mt-2">
              These are the test credentials for accessing the admin panel.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}