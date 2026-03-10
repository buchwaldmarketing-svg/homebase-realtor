'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { MOCK_CLIENT, MOCK_LISTINGS } from '@/lib/mock'
import type { Realtor, Client, ClientListing, ChecklistItem, ChecklistProgress } from '@/types'
import HomesTab from './HomesTab'
import ChecklistTab from './ChecklistTab'
import ProfileTab from './ProfileTab'

type Tab = 'homes' | 'checklist' | 'profile'

type Props = {
  realtor: Realtor
  checklistItems: ChecklistItem[]
}

const NavIcons = {
  homes: (active: boolean, color: string) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? color : '#9CA3AF'} strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  checklist: (active: boolean, color: string) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? color : '#9CA3AF'} strokeWidth="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  profile: (active: boolean, color: string) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? color : '#9CA3AF'} strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
}

export function ClientApp({ realtor, checklistItems }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('homes')
  const [client, setClient] = useState<Client | null>(null)
  const [listings, setListings] = useState<ClientListing[]>([])
  const [progress, setProgress] = useState<ChecklistProgress[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const clientId = localStorage.getItem('hb_client_id')

    // No client session — use mock data for preview instead of redirecting
    if (!clientId) {
      setClient(MOCK_CLIENT as Client)
      setListings(MOCK_LISTINGS)
      setLoading(false)
      return
    }

    async function load() {
      const [{ data: clientData }, { data: listingsData }, { data: progressData }] =
        await Promise.all([
          supabase.from('clients').select('*').eq('id', clientId!).single(),
          supabase
            .from('client_listings')
            .select('*, listing:listings(*)')
            .eq('client_id', clientId!),
          supabase.from('checklist_progress').select('*').eq('client_id', clientId!),
        ])

      // Fall back to mock if DB isn't connected yet
      setClient(clientData ?? MOCK_CLIENT as Client)
      setListings(listingsData ?? MOCK_LISTINGS)
      setProgress(progressData ?? [])
      setLoading(false)
    }

    load()
  }, [realtor.slug, router])

  const toggleProgress = async (itemId: string) => {
    if (!client) return
    const isDone = progress.some(p => p.item_id === itemId)

    if (isDone) {
      await supabase
        .from('checklist_progress')
        .delete()
        .eq('client_id', client.id)
        .eq('item_id', itemId)
      setProgress(prev => prev.filter(p => p.item_id !== itemId))
    } else {
      const { data } = await supabase
        .from('checklist_progress')
        .insert({ client_id: client.id, item_id: itemId })
        .select()
        .single()
      if (data) setProgress(prev => [...prev, data])
    }
  }

  const toggleSave = async (clientListingId: string, currentValue: boolean) => {
    await supabase
      .from('client_listings')
      .update({ client_saved: !currentValue })
      .eq('id', clientListingId)
    setListings(prev =>
      prev.map(l => l.id === clientListingId ? { ...l, client_saved: !currentValue } : l)
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-gray-600 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20" style={{ background: 'var(--bg)' }}>
      {tab === 'homes' && (
        <HomesTab
          realtor={realtor}
          client={client}
          listings={listings}
          onToggleSave={toggleSave}
          onListingsUpdate={setListings}
        />
      )}
      {tab === 'checklist' && (
        <ChecklistTab
          realtor={realtor}
          items={checklistItems}
          progress={progress}
          onToggle={toggleProgress}
        />
      )}
      {tab === 'profile' && (
        <ProfileTab
          realtor={realtor}
          client={client}
          listings={listings}
          progress={progress}
          checklistTotal={checklistItems.length}
        />
      )}

      {/* Bottom Nav */}
      <nav
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] flex border-t"
        style={{
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(20px)',
          borderColor: 'var(--border-light)',
          paddingBottom: 'env(safe-area-inset-bottom, 8px)',
        }}
      >
        {([['homes', 'Homes'], ['checklist', 'Checklist'], ['profile', 'Profile']] as [Tab, string][]).map(
          ([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 flex flex-col items-center py-2.5 text-[10px] font-medium tracking-wide gap-1"
              style={{ color: tab === key ? realtor.accent_color : '#9CA3AF' }}
            >
              {NavIcons[key](tab === key, realtor.accent_color)}
              {label}
            </button>
          )
        )}
      </nav>
    </div>
  )
}

export default ClientApp
