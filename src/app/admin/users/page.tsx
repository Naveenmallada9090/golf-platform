'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Profile, Score } from '@/types'
import { Edit, Trash2, ArrowLeft, Search } from 'lucide-react'

interface UserWithProfile extends Profile {
  email?: string
  scores?: Score[]
}

export default function AdminUsers() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [users, setUsers] = useState<UserWithProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserWithProfile | null>(null)
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
    fetchUsers()
  }, [router])

  const fetchUsers = async () => {
    try {
      setLoading(true)

      // Fetch profiles with user emails
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError)
        return
      }

      // Get user emails from auth
      const { data: { users: authUsers } } = await supabase.auth.admin.listUsers()

      // Combine profiles with emails and scores
      const usersWithData = await Promise.all(
        profiles.map(async (profile) => {
          const authUser = authUsers.find(u => u.id === profile.id)
          const { data: scores } = await supabase
            .from('scores')
            .select('*')
            .eq('user_id', profile.id)
            .order('date', { ascending: false })
            .limit(5)

          return {
            ...profile,
            email: authUser?.email || 'Unknown',
            scores: scores || []
          }
        })
      )

      setUsers(usersWithData)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const updateUserProfile = async (userId: string, updates: Partial<Profile>) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)

      if (error) throw error

      await fetchUsers()
      setSelectedUser(null)
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Failed to update user')
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return

    try {
      // Delete scores first
      await supabase.from('scores').delete().eq('user_id', userId)

      // Delete profile
      await supabase.from('profiles').delete().eq('id', userId)

      // Delete auth user (if possible)
      await supabase.auth.admin.deleteUser(userId)

      await fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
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
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users by email or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full max-w-md"
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">All Users ({filteredUsers.length})</h3>
            </div>

            {loading ? (
              <div className="px-4 py-4">Loading users...</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <li key={user.id} className="px-4 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {user.full_name || 'No name'} ({user.email})
                            </p>
                            <p className="text-sm text-gray-500">
                              Status: {user.is_admin ? 'Admin' : user.subscription_status === 'active' ? 'Active Subscriber' : 'Inactive'}
                            </p>
                            <p className="text-sm text-gray-500">
                              Charity: {user.charity_id ? 'Selected' : 'Not selected'} | Contribution: {user.contribution_percentage}%
                            </p>
                            <p className="text-sm text-gray-500">
                              Scores: {user.scores?.length || 0} | Last score: {user.scores?.[0]?.score || 'None'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Edit User Modal */}
          {selectedUser && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Edit User: {selectedUser.full_name}</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Full Name</label>
                      <input
                        type="text"
                        defaultValue={selectedUser.full_name || ''}
                        onChange={(e) => setSelectedUser({...selectedUser, full_name: e.target.value})}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Contribution %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        defaultValue={selectedUser.contribution_percentage}
                        onChange={(e) => setSelectedUser({...selectedUser, contribution_percentage: parseInt(e.target.value)})}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Subscription Status</label>
                      <select
                        defaultValue={selectedUser.subscription_status}
                        onChange={(e) => setSelectedUser({...selectedUser, subscription_status: e.target.value})}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      >
                        <option value="inactive">Inactive</option>
                        <option value="active">Active</option>
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => updateUserProfile(selectedUser.id, {
                          full_name: selectedUser.full_name,
                          contribution_percentage: selectedUser.contribution_percentage,
                          subscription_status: selectedUser.subscription_status
                        })}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => setSelectedUser(null)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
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