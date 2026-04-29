'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Charity } from '@/types'
import { Edit, Trash2, ArrowLeft, Plus, Heart } from 'lucide-react'

export default function AdminCharities() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [charities, setCharities] = useState<Charity[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCharity, setEditingCharity] = useState<Charity | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    website: '',
    is_featured: false
  })
  const router = useRouter()

  useEffect(() => {
    const adminSession = localStorage.getItem('admin_session')
    if (adminSession !== 'true') {
      router.push('/admin')
      return
    }
    setIsAuthenticated(true)
    fetchCharities()
  }, [router])

  const fetchCharities = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('charities')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching charities:', error)
        return
      }

      setCharities(data || [])
    } catch (error) {
      console.error('Error fetching charities:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image_url: '',
      website: '',
      is_featured: false
    })
    setEditingCharity(null)
    setShowForm(false)
  }

  const handleEdit = (charity: Charity) => {
    setFormData({
      name: charity.name,
      description: charity.description || '',
      image_url: charity.image_url || '',
      website: charity.website || '',
      is_featured: charity.is_featured
    })
    setEditingCharity(charity)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingCharity) {
        // Update existing charity
        const { error } = await supabase
          .from('charities')
          .update(formData)
          .eq('id', editingCharity.id)

        if (error) throw error
      } else {
        // Create new charity
        const { error } = await supabase
          .from('charities')
          .insert(formData)

        if (error) throw error
      }

      await fetchCharities()
      resetForm()
    } catch (error) {
      console.error('Error saving charity:', error)
      alert('Failed to save charity')
    }
  }

  const deleteCharity = async (charityId: string) => {
    if (!confirm('Are you sure you want to delete this charity? This action cannot be undone.')) return

    try {
      const { error } = await supabase
        .from('charities')
        .delete()
        .eq('id', charityId)

      if (error) throw error

      await fetchCharities()
    } catch (error) {
      console.error('Error deleting charity:', error)
      alert('Failed to delete charity')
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
              <h1 className="text-3xl font-bold text-gray-900">Charity Management</h1>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Charity
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Add/Edit Form */}
          {showForm && (
            <div className="bg-white shadow rounded-lg mb-6">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  {editingCharity ? 'Edit Charity' : 'Add New Charity'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={3}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Image URL</label>
                    <input
                      type="url"
                      value={formData.image_url}
                      onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Website URL</label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.value})}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      id="is_featured"
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="is_featured" className="ml-2 block text-sm text-gray-900">
                      Featured Charity
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      {editingCharity ? 'Update Charity' : 'Add Charity'}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Charities List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">All Charities ({charities.length})</h3>
            </div>

            {loading ? (
              <div className="px-4 py-4">Loading charities...</div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {charities.map((charity) => (
                  <li key={charity.id} className="px-4 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center">
                          {charity.image_url && (
                            <img
                              src={charity.image_url}
                              alt={charity.name}
                              className="w-12 h-12 rounded-full mr-4 object-cover"
                            />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 flex items-center">
                              {charity.name}
                              {charity.is_featured && (
                                <Heart className="w-4 h-4 ml-2 text-red-500" />
                              )}
                            </p>
                            <p className="text-sm text-gray-500 line-clamp-2">
                              {charity.description}
                            </p>
                            {charity.website && (
                              <p className="text-sm text-indigo-600">
                                <a href={charity.website} target="_blank" rel="noopener noreferrer">
                                  {charity.website}
                                </a>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(charity)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteCharity(charity.id)}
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
        </div>
      </main>
    </div>
  )
}