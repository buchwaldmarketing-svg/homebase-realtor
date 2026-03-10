'use client'

import { useState } from 'react'
import type { Realtor, Client, ClientListing } from '@/types'
import ListingDetail from './ListingDetail'

type Props = {
  realtor: Realtor
  client: Client | null
  listings: ClientListing[]
  onToggleSave: (id: string, current: boolean) => void
  onListingsUpdate: (listings: ClientListing[]) => void
}

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)

const fmt = (n: number | null) =>
  n ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n) : '—'

export function HomesTab({ realtor, client, listings, onToggleSave, onListingsUpdate }: Props) {
  const [selected, setSelected] = useState<ClientListing | null>(null)
  const [importAddress, setImportAddress] = useState('')
  const [importing, setImporting] = useState(false)
  const [importError, setImportError] = useState('')
  const [showImport, setShowImport] = useState(false)

  const fromRealtor = listings.filter(l => l.source === 'realtor_assigned')
  const fromClient = listings.filter(l => l.source === 'client_import')

  const handleImport = async () => {
    if (!importAddress.trim() || !client) return
    setImporting(true)
    setImportError('')

    try {
      const res = await fetch('/api/listings/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: importAddress.trim(),
          clientId: client.id,
          realtorId: realtor.id,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Import failed')

      onListingsUpdate([...listings, data.clientListing])
      setImportAddress('')
      setShowImport(false)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setImporting(false)
    }
  }

  if (selected) {
    return (
      <ListingDetail
        realtor={realtor}
        clientListing={selected}
        onBack={() => setSelected(null)}
        onToggleSave={() => onToggleSave(selected.id, selected.client_saved)}
      />
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="px-5 pt-8 pb-2 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
            Homes
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">{listings.length} listings</p>
        </div>
        <button
          onClick={() => setShowImport(!showImport)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
          style={{ background: realtor.accent_color }}
        >
          + Add
        </button>
      </div>

      {/* Import panel */}
      {showImport && (
        <div className="mx-5 mt-3 mb-1 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-sm font-semibold mb-2">Import a listing</p>
          <p className="text-xs text-gray-400 mb-3">
            Paste an address or Zillow URL — we&apos;ll pull the details and photos.
          </p>
          <input
            type="text"
            value={importAddress}
            onChange={e => setImportAddress(e.target.value)}
            placeholder="e.g. 4821 Elm Ridge Dr, Frisco, TX"
            className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-gray-400 mb-3"
          />
          {importError && <p className="text-red-500 text-xs mb-2">{importError}</p>}
          <button
            onClick={handleImport}
            disabled={importing || !importAddress.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40 transition-all"
            style={{ background: realtor.accent_color }}
          >
            {importing ? 'Importing...' : 'Import Listing'}
          </button>
        </div>
      )}

      {/* From realtor */}
      {fromRealtor.length > 0 && (
        <div className="mt-5">
          <p className="px-5 text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">
            From {realtor.name.split(' ')[0]}
          </p>
          <div className="px-5 flex flex-col gap-4">
            {fromRealtor.map(cl => (
              <ListingCard
                key={cl.id}
                clientListing={cl}
                accent={realtor.accent_color}
                onSelect={() => setSelected(cl)}
                onToggleSave={() => onToggleSave(cl.id, cl.client_saved)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Client saves */}
      {fromClient.length > 0 && (
        <div className="mt-5">
          <p className="px-5 text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">
            My Saves
          </p>
          <div className="px-5 flex flex-col gap-4">
            {fromClient.map(cl => (
              <ListingCard
                key={cl.id}
                clientListing={cl}
                accent={realtor.accent_color}
                onSelect={() => setSelected(cl)}
                onToggleSave={() => onToggleSave(cl.id, cl.client_saved)}
              />
            ))}
          </div>
        </div>
      )}

      {listings.length === 0 && !showImport && (
        <div className="flex flex-col items-center justify-center px-10 pt-20 text-center">
          <p className="text-4xl mb-4 opacity-40">🏡</p>
          <p className="font-semibold text-base" style={{ fontFamily: 'var(--font-display)' }}>No homes yet</p>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            {realtor.name.split(' ')[0]} will send you homes here, or tap + Add to import one yourself.
          </p>
        </div>
      )}
    </div>
  )
}

function ListingCard({
  clientListing,
  accent,
  onSelect,
  onToggleSave,
}: {
  clientListing: ClientListing
  accent: string
  onSelect: () => void
  onToggleSave: () => void
}) {
  const listing = clientListing.listing
  if (!listing) return null

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm cursor-pointer active:scale-[0.99] transition-all"
      onClick={onSelect}
    >
      {/* Photo */}
      <div className="relative">
        {listing.photos?.[0] ? (
          <img src={listing.photos[0]} alt={listing.address} className="w-full h-52 object-cover" />
        ) : (
          <div className="w-full h-52 bg-gray-100 flex items-center justify-center text-gray-300 text-4xl">🏠</div>
        )}
        <button
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all"
          style={{
            background: clientListing.client_saved ? 'white' : 'rgba(0,0,0,0.35)',
            backdropFilter: 'blur(10px)',
            color: clientListing.client_saved ? '#EF4444' : 'white',
          }}
          onClick={e => { e.stopPropagation(); onToggleSave() }}
        >
          <HeartIcon filled={clientListing.client_saved} />
        </button>
        {clientListing.source === 'realtor_assigned' && (
          <div
            className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold text-white"
            style={{ background: accent }}
          >
            From agent
          </div>
        )}
      </div>

      <div className="px-4 py-3.5">
        <p className="text-xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {fmt(listing.price)}
        </p>
        <p className="text-sm text-gray-400 mt-0.5">
          {listing.address}, {listing.city}
        </p>
        <div className="flex gap-4 mt-2.5 text-sm text-gray-400">
          {listing.beds && <span><strong className="text-gray-800">{listing.beds}</strong> beds</span>}
          {listing.baths && <span><strong className="text-gray-800">{listing.baths}</strong> baths</span>}
          {listing.sqft && <span><strong className="text-gray-800">{listing.sqft.toLocaleString()}</strong> sqft</span>}
        </div>

        {/* Realtor note preview */}
        {clientListing.realtor_note && (
          <div
            className="mt-3 px-3 py-2.5 rounded-xl text-xs leading-relaxed"
            style={{ background: `${accent}0D`, color: accent }}
          >
            <span className="font-semibold">Agent note: </span>
            {clientListing.realtor_note}
          </div>
        )}
      </div>
    </div>
  )
}

export default HomesTab
