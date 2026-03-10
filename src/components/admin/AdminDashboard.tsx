'use client'

import { useState } from 'react'
import type { Realtor, Client } from '@/types'
import AdminClientDetail from './AdminClientDetail'

type Props = {
  realtor: Realtor
  clients: Client[]
}

export function AdminDashboard({ realtor, clients }: Props) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  if (selectedClient) {
    return (
      <AdminClientDetail
        realtor={realtor}
        client={selectedClient}
        onBack={() => setSelectedClient(null)}
      />
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div
        className="px-6 pt-12 pb-6 text-white"
        style={{ background: `linear-gradient(175deg, ${realtor.accent_color}, color-mix(in srgb, ${realtor.accent_color} 60%, black))` }}
      >
        <p className="text-xs tracking-widest uppercase text-white/50 mb-1">{realtor.brokerage}</p>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {realtor.name}
        </h1>
        <p className="text-sm text-white/60 mt-1">Admin Dashboard</p>
      </div>

      {/* Stats */}
      <div className="mx-5 -mt-4 mb-6 grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-center">
          <p className="text-3xl font-bold" style={{ color: realtor.accent_color }}>{clients.length}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide mt-1">Clients</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-center">
          <p className="text-3xl font-bold" style={{ color: realtor.accent_color }}>
            {clients.filter(c => {
              const d = new Date(c.created_at)
              const now = new Date()
              return now.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000
            }).length}
          </p>
          <p className="text-xs text-gray-400 uppercase tracking-wide mt-1">New This Week</p>
        </div>
      </div>

      {/* Client list */}
      <div className="px-5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">
          Clients
        </p>

        {clients.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3 opacity-30">👥</p>
            <p className="font-semibold text-gray-500">No clients yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Share your link: homebase.app/{realtor.slug}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {clients.map(client => {
              const prefs = client.preferences
              const initials = client.name.split(' ').map(n => n[0]).join('')
              return (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className="w-full bg-white border border-gray-100 rounded-2xl px-4 py-4 flex items-center gap-3.5 text-left shadow-sm active:scale-[0.99] transition-all"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ background: realtor.accent_color }}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{client.name}</p>
                    <p className="text-xs text-gray-400 truncate">{client.email}</p>
                    {prefs && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {prefs.areas?.join(', ')} · {prefs.timeline}
                      </p>
                    )}
                  </div>
                  <span className="text-gray-300 text-lg">›</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
