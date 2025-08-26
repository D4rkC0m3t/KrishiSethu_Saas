import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAppStore } from '@/stores/useAppStore'

export function useAuth() {
  const [loading, setLoading] = useState(true)
  const { 
    user, 
    setUser, 
    currentOrgId, 
    setCurrentOrg, 
    organizations,
    setOrganizations,
    memberships,
    setMemberships 
  } = useAppStore()

  // Listen to auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            user_metadata: session.user.user_metadata,
          })
        } else {
          setUser(null)
          setCurrentOrg('')
          setOrganizations([])
          setMemberships([])
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [setUser, setCurrentOrg, setOrganizations, setMemberships])

  // Fetch user organizations and memberships
  const { data: userOrgsData } = useQuery({
    queryKey: ['user-organizations', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      // Get user profile which contains company_id
      const userProfileResponse = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (userProfileResponse.error) throw userProfileResponse.error

      // Get company info if user has a company_id
      const companyResponse = userProfileResponse.data?.company_id
        ? await supabase
            .from('companies')
            .select('*')
            .eq('id', userProfileResponse.data.company_id)
            .single()
        : { data: null, error: null }

      if (companyResponse.error) throw companyResponse.error

      return {
        organizations: companyResponse.data ? [companyResponse.data] : [],
        memberships: userProfileResponse.data ? [{
          org_id: userProfileResponse.data.company_id || '',
          user_id: user.id,
          role: (userProfileResponse.data.role as 'owner' | 'admin' | 'staff' | 'viewer') || 'viewer'
        }] : []
      }
    },
    enabled: !!user?.id,
  })

  // Update store when data is fetched
  useEffect(() => {
    if (userOrgsData) {
      setOrganizations(userOrgsData.organizations)
      setMemberships(userOrgsData.memberships)

      // Set current org if none selected and organizations exist
      if (!currentOrgId && userOrgsData.organizations.length > 0) {
        setCurrentOrg((userOrgsData.organizations[0] as any).id)
      }
    }
  }, [userOrgsData, currentOrgId, setOrganizations, setMemberships, setCurrentOrg])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signUp = async (email: string, password: string, metadata?: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  const getCurrentMembership = () => {
    if (!currentOrgId || !user?.id) return null
    return memberships.find(m => m.org_id === currentOrgId && m.user_id === user.id) || null
  }

  const hasPermission = (requiredRoles: string[]) => {
    const membership = getCurrentMembership()
    return membership ? requiredRoles.includes(membership.role) : false
  }

  return {
    user,
    loading,
    currentOrgId,
    organizations,
    memberships,
    getCurrentMembership,
    hasPermission,
    signIn,
    signUp,
    signOut,
  }
}
