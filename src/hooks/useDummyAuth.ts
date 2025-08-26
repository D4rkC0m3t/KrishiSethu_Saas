import { useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'

// Dummy data for development
const DUMMY_USER = {
  id: 'dummy-user-123',
  email: 'demo@fertilizer.com',
  user_metadata: {
    full_name: 'Demo User',
    avatar_url: undefined
  }
}

const DUMMY_COMPANY = {
  id: 'dummy-company-123',
  name: 'Green Valley Fertilizers',
  plan_type: 'pro',
  created_at: new Date().toISOString(),
  description: 'Leading fertilizer retailer in the region',
  city: 'Mumbai',
  state: 'Maharashtra',
  gst_number: '27ABCDE1234F1Z5',
  is_active: true,
  owner_id: 'dummy-user-123'
}

const DUMMY_MEMBERSHIP = {
  org_id: 'dummy-company-123',
  user_id: 'dummy-user-123',
  role: 'owner' as const
}

export function useDummyAuth() {
  const { 
    setUser, 
    setCurrentOrg, 
    setOrganizations, 
    setMemberships 
  } = useAppStore()

  useEffect(() => {
    // Auto-login with dummy data for development
    console.log('🎭 Auto-login with dummy data enabled')
    
    // Set dummy user
    setUser(DUMMY_USER)
    
    // Set dummy organization
    setOrganizations([DUMMY_COMPANY])
    setMemberships([DUMMY_MEMBERSHIP])
    setCurrentOrg(DUMMY_COMPANY.id)

    console.log('✅ Dummy auth setup complete:', {
      user: DUMMY_USER.email,
      company: DUMMY_COMPANY.name,
      role: DUMMY_MEMBERSHIP.role
    })
  }, [setUser, setCurrentOrg, setOrganizations, setMemberships])

  return {
    user: DUMMY_USER,
    loading: false,
    currentOrgId: DUMMY_COMPANY.id,
    organizations: [DUMMY_COMPANY],
    memberships: [DUMMY_MEMBERSHIP],
    getCurrentMembership: () => DUMMY_MEMBERSHIP,
    hasPermission: (requiredRoles: string[]) => requiredRoles.includes('owner'),
    signIn: async () => ({ data: null, error: null }),
    signUp: async () => ({ data: null, error: null }),
    signOut: async () => ({ error: null }),
  }
}
