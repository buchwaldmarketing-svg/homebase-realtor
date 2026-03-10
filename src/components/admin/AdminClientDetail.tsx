'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Realtor, Client, ClientListing } from '@/types'

type Props = {
  realtor: Realtor
  client: Client
  onBack: () => void
}

const fmt = (n: number | null) =>
  n ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n) : '—'

const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

export function AdminClientDetail({ realtor, client, onBack }: Props) {
  const [listings, setListings] = useState<ClientListing[]>([])
  const [loading, setLoading] = useState(true)
  const [pushAddress, setPushAddress] = useState('')
  const [pushNote, setPushNote] = useState('')
  const [pushing, setPushing] = useState(false)
  const [pushError, setPushError] = useState('')
  const [editNoteId, setEditNoteId] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')

  const prefs = client.preferences

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('client_listings')
        .select('*, listing:listings(*)')
        .eq('client_id', client.id)
      setListings(data ?? [])
      setLoading(false)
    }
    load()
  }, [client.id])

  const pushListing = async () => {
    if (!pushAddress.trim()) return
    setPushing(true)
    setPushError('')

    try {
      const res = await fetch('/api/admin/push-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: pushAddress.trim(),
          note: pushNote.trim(),
          clientId: client.id,
          realtorId: realtor.id,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setListings(prev => [...prev, data.clientListing])
      setPushAddress('')
      setPushNote('')
    } catch (err) {
      setPushError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setPushing(false)
    }
  }

  const saveNote = async (clientListingId: string) => {
    await supabase
      .from('client_listings')
      .update({ realtor_note: noteText })
      .eq('id', clientListingId)
    setListings(prev =>
      prev.map(l => l.id === clientListingId ? { ...l, realtor_note: noteText } : l)
    )
    setEditNoteId(null)
  }

  return (
    <div className="min-h-screen pb-8" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div
        className="px-5 pt-12 pb-6 text-white"
        style={{ background: `linear-gradient(175deg, ${realtor.accent_color}, color-mix(in srgb, ${realtor.accent_color} 60%, black))` }}
      >
        <button onClick={onBack} className="flex items-center gap-1 text-white/70 text-sm mb-4">
          <BackIcon /> Back
        </button>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {client.name}
        </h1>
        <p className="text-sm text-white/60">{client.email}</p>
      </div>

      {/* Preferences */}
      {prefs && (
        <div className="px-5 mt-5 mb-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">What They&apos;re Looking For</p>
          <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 text-sm overflow-hidden">
            <PrefRow label="Budget" value={prefs.budget_min && prefs.budget_max ? `${fmt(prefs.budget_min)} – ${fmt(prefs.budget_max)}` : '—'} />
            <PrefRow label="Beds" value={prefs.beds_min ? `${prefs.beds_min}+` : '—'} />
            <PrefRow label="Areas" value={prefs.areas?.join(', ') || '—'} />
            <PrefRow label="Timeline" value={prefs.timeline || '—'} />
            {prefs.must_haves && <PrefRow label="Must-haves" value={prefs.must_haves} />}
            {prefs.deal_breakers && <PrefRow label="Deal-breakers" value={prefs.deal_breakers} last />}
          </div>
        </div>
      )}

      {/* Push listing */}
      <div className="px-5 mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">Send a Listing</p>
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <input
            type="text"
            value={pushAddress}
            onChange={e => setPushAddress(e.target.value)}
            placeholder="Address or Zillow URL"
            className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none mb-3"
          />
          <textarea
            value={pushNote}
            onChange={e => setPushNote(e.target.value)}
            placeholder="Your note to the client (optional) — e.g. 'Great backyard, check out the kitchen'"
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none resize-none mb-3"
          />
          {pushError && <p className="text-red-500 text-xs mb-2">{pushError}</p>}
          <button
            onClick={pushListing}
            disabled={pushing || !pushAddress.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40 transition-all"
            style={{ background: realtor.accent_color }}
          >
            {pushing ? 'Sending...' : `Send to ${client.name.split(' ')[0]}`}
          </button>
        </div>
      </div>

      {/* Their listings */}
      <div className="px-5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2">
          Their Homes ({listings.length})
        </p>

        {loading ? (
          <div className="py-8 flex justify-center">
            <div className="w-6 h-6 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin" />
          </div>
        ) : listings.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No homes yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {listings.map(cl => {
              const listing = cl.listing
              if (!listing) return null
              return (
                <div key={cl.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="flex gap-3 p-3 items-center">
                    {listing.photos?.[0] ? (
                      <img src={listing.photos[0]} alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-gray-300 flex-shrink-0">🏠</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{fmt(listing.price)}</p>
                      <p className="text-xs text-gray-400 truncate">{listing.address}, {listing.city}</p>
                      <p className="text-xs text-gray-400">
                        {listing.beds}bd · {listing.baths}ba · {listing.sqft?.toLocaleString()} sqft
                      </p>
                      <span
                        className="inline-block text-[9px] font-semibold mt-1 px-2 py-0.5 rounded-full"
                        style={
                          cl.source === 'realtor_assigned'
                            ? { background: `${realtor.accent_color}15`, color: realtor.accent_color }
                            : { background: '#F3F4F6', color: '#6B7280' }
                        }
                      >
                        {cl.source === 'realtor_assigned' ? 'You sent this' : 'Client added'}
                      </span>
                    </div>
                    {cl.client_saved && <span className="text-red-400 text-lg flex-shrink-0">♥</span>}
                  </div>

                  {/* Note */}
                  <div className="border-t border-gray-50 px-3 py-3">
                    {editNoteId === cl.id ? (
                      <div>
                        <textarea
                          value={noteText}
                          onChange={e => setNoteText(e.target.value)}
                          rows={3}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none resize-none mb-2"
                          placeholder="Your note to the client..."
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveNote(cl.id)}
                            className="flex-1 py-2 rounded-lg text-xs font-semibold text-white"
                            style={{ background: realtor.accent_color }}
                          >
                            Save Note
                          </button>
                          <button
                            onClick={() => setEditNoteId(null)}
                            className="px-3 py-2 rounded-lg text-xs font-medium text-gray-400 border border-gray-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditNoteId(cl.id); setNoteText(cl.realtor_note ?? '') }}
                        className="w-full text-left text-xs"
                      >
                        {cl.realtor_note ? (
                          <span className="text-gray-600">{cl.realtor_note}</span>
                        ) : (
                          <span className="text-gray-300">+ Add your note</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function PrefRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className="flex justify-between items-start px-4 py-3 text-sm gap-4"
      style={{ borderBottom: last ? 'none' : undefined }}
    >
      <span className="text-gray-400 flex-shrink-0">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}

export default AdminClientDetail
