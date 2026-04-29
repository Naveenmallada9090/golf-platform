'use client'

export const dynamic = 'force-dynamic'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Charity } from '@/types'
import { Heart } from 'lucide-react'
import Image from 'next/image'

export default function Charities() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [charities, setCharities] = useState<Charity[]>([])
  const [loadingCharities, setLoadingCharities] = useState(true)

  const fetchCharities = async () => {
    const { data, error } = await supabase
      .from('charities')
      .select('*')
      .order('name')

    if (error) {
      console.error('Error fetching charities:', error)
    } else {
      setCharities(data || [])
    }
    setLoadingCharities(false)
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/signin')
    }
  }, [user, loading, router])

  useEffect(() => {
    fetchCharities()
  }, [])

  const selectCharity = async (charityId: string) => {
    const { error } = await supabase
      .from('profiles')
      .update({ charity_id: charityId })
      .eq('id', user!.id)

    if (error) {
      console.error('Error selecting charity:', error)
      alert('Failed to select charity')
    } else {
      alert('Charity selected successfully!')
      router.push('/dashboard')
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
            <h1 className="text-3xl font-bold text-gray-900">Choose Your Charity</h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingCharities ? (
              <div className="col-span-full text-center">Loading charities...</div>
            ) : charities.length === 0 ? (
              <div className="col-span-full text-center text-gray-500">No charities available.</div>
            ) : (
              charities.map((charity) => (
                <div key={charity.id} className="bg-white overflow-hidden shadow rounded-lg">
                  {charity.image_url && (
                    <Image
                      src={charity.image_url}
                      alt={charity.name}
                      width={400}
                      height={192}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{charity.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{charity.description}</p>
                    {charity.website && (
                      <a
                        href={charity.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-500 text-sm"
                      >
                        Visit Website
                      </a>
                    )}
                    <button
                      onClick={() => selectCharity(charity.id)}
                      className="mt-4 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      Select This Charity
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}