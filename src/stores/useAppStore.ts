import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Organization {
  id: string
  name: string
  plan_type?: string | null
  created_at: string | null
}

export interface User {
  id: string
  email: string
  user_metadata?: {
    full_name?: string
    avatar_url?: string
  }
}

export interface Membership {
  org_id: string
  user_id: string
  role: 'owner' | 'admin' | 'staff' | 'viewer'
}

interface AppState {
  // Theme
  themeMode: 'light' | 'dark'
  setThemeMode: (mode: 'light' | 'dark') => void
  toggleTheme: () => void

  // Auth
  user: User | null
  setUser: (user: User | null) => void

  // Organization context
  currentOrgId: string | null
  organizations: Organization[]
  memberships: Membership[]
  setCurrentOrg: (orgId: string) => void
  setOrganizations: (orgs: Organization[]) => void
  setMemberships: (memberships: Membership[]) => void
  getCurrentMembership: () => Membership | null

  // UI State
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void

  // POS Draft (for offline support)
  posDraft: any | null
  setPosDraft: (draft: any) => void
  clearPosDraft: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme
      themeMode: 
        (localStorage.getItem('theme-mode') as 'light' | 'dark') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
      
      setThemeMode: (mode) => {
        localStorage.setItem('theme-mode', mode)
        set({ themeMode: mode })
      },
      
      toggleTheme: () => {
        const currentMode = get().themeMode
        const newMode = currentMode === 'light' ? 'dark' : 'light'
        get().setThemeMode(newMode)
      },

      // Auth
      user: null,
      setUser: (user) => set({ user }),

      // Organization context
      currentOrgId: null,
      organizations: [],
      memberships: [],
      
      setCurrentOrg: (orgId) => set({ currentOrgId: orgId }),
      
      setOrganizations: (orgs) => set({ organizations: orgs }),
      
      setMemberships: (memberships) => set({ memberships }),
      
      getCurrentMembership: () => {
        const { currentOrgId, memberships, user } = get()
        if (!currentOrgId || !user) return null
        return memberships.find(m => m.org_id === currentOrgId && m.user_id === user.id) || null
      },

      // UI State
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      // POS Draft
      posDraft: null,
      setPosDraft: (draft) => set({ posDraft: draft }),
      clearPosDraft: () => set({ posDraft: null }),
    }),
    {
      name: 'fertilizer-saas-store',
      partialize: (state) => ({
        themeMode: state.themeMode,
        currentOrgId: state.currentOrgId,
        sidebarOpen: state.sidebarOpen,
        posDraft: state.posDraft,
      }),
    }
  )
)
