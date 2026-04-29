'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type SignInForm = z.infer<typeof signInSchema>

export default function SignIn() {
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'ok' | 'error'>('checking')
  const { signIn, user, loading } = useAuth()
  const router = useRouter()

  // Test Supabase connection on mount
  useEffect(() => {
    const testSupabase = async () => {
      try {
        console.log('Testing Supabase connection...')
        const { data, error } = await supabase.auth.getSession()
        if (error) {
          console.error('Supabase connection error:', error)
          setSupabaseStatus('error')
          setError('Supabase connection failed. Check your configuration.')
        } else {
          console.log('Supabase connection OK, session:', !!data.session)
          setSupabaseStatus('ok')
        }
      } catch (err) {
        console.error('Supabase test failed:', err)
        setSupabaseStatus('error')
        setError('Supabase is not responding. Check your internet connection and project URL.')
      }
    }

    testSupabase()
  }, [])

  // Handle auth state changes - add timestamp to force re-evaluation
  useEffect(() => {
    const timestamp = Date.now()
    console.log(`[${timestamp}] SignIn useEffect - user:`, !!user, 'loading:', loading, 'signingIn:', signingIn)

    if (user && !loading && !signingIn) {
      console.log('User authenticated, redirecting to dashboard')
      // Use router.push with a small delay to ensure state is stable
      setTimeout(() => {
        router.push('/dashboard')
      }, 100)
    }
  }, [user, loading, signingIn, router])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (data: SignInForm) => {
    try {
      setError('')
      setSigningIn(true)
      console.log('Starting sign in for:', data.email)

      // Simple sign in - let AuthContext handle the rest
      await signIn(data.email, data.password)
      console.log('Sign in completed successfully')

    } catch (err) {
      console.error('Sign in error:', err)
      setError(err instanceof Error ? err.message : 'Failed to sign in')
      setSigningIn(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/auth/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
              create a new account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {/* Status Indicators */}
          <div className="space-y-2">
            {supabaseStatus === 'checking' && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
                Checking Supabase connection...
              </div>
            )}
            {supabaseStatus === 'error' && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                ❌ Supabase connection failed. Check your project URL and API keys.
              </div>
            )}
            {supabaseStatus === 'ok' && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                ✅ Supabase connected successfully
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Debug Info */}
          <div className="bg-gray-50 border border-gray-200 text-gray-700 px-4 py-3 rounded text-sm">
            <div>Auth State: {loading ? 'Loading...' : user ? 'Authenticated' : 'Not authenticated'}</div>
            <div>Supabase Status: {supabaseStatus}</div>
            <div>Signing In: {signingIn ? 'Yes' : 'No'}</div>
          </div>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                {...register('email')}
                id="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                {...register('password')}
                id="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting || signingIn}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {(isSubmitting || signingIn) ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}