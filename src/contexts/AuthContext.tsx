'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { Profile } from '@/types'

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<any>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') { // Profile not found
          // Create profile for existing user
          const { data: userData } = await supabase.auth.getUser()
          if (userData.user) {
            const { error: createError } = await supabase
              .from('profiles')
              .insert({
                id: userId,
                full_name: userData.user?.user_metadata?.full_name || userData.user?.email || 'User',
              })
            if (createError) {
              console.error('Error creating profile:', createError)
              setProfile(null)
            } else {
              // Fetch the newly created profile
              const { data: newProfile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()
              setProfile(newProfile || null)
            }
          } else {
            setProfile(null)
          }
        } else {
          console.error('Error fetching profile:', error)
          setProfile(null)
        }
      } else {
        setProfile(data)
      }
    } catch (err) {
      console.error('Unexpected error in fetchProfile:', err)
      setProfile(null)
    }
  }

  useEffect(() => {
    let mounted = true

    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!mounted) return

        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        }
      } catch (error) {
        console.error('Error initializing auth:', error)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('AuthContext: onAuthStateChange fired - event:', event, 'hasSession:', !!session, 'hasUser:', !!session?.user)
        if (!mounted) return

        setSession(session)
        setUser(session?.user ?? null)
        console.log('AuthContext: Updated user state to:', !!session?.user)

        if (session?.user) {
          console.log('AuthContext: Fetching profile for user:', session.user.id)
          await fetchProfile(session.user.id)
        } else {
          console.log('AuthContext: Clearing profile')
          setProfile(null)
        }
        setLoading(false)
        console.log('AuthContext: Auth state change complete')
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    if (error) throw error as Error

    // Create profile if signup was successful
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: fullName,
        })
      if (profileError) {
        console.error('Error creating profile:', profileError)
        // Don't throw here as the user was created successfully
      }
    }
  }

  const signIn = async (email: string, password: string) => {
    console.log('AuthContext: Starting signInWithPassword')
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      console.error('AuthContext: signInWithPassword error:', error)
      throw error as Error
    }
    console.log('AuthContext: signInWithPassword success:', data)

    // Check session immediately
    const { data: sessionData } = await supabase.auth.getSession()
    console.log('AuthContext: Session after signIn:', !!sessionData.session?.user)

    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error as Error
  }

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}