'use client'

import { useState, useRef } from 'react'
import type { Realtor, ClientListing } from '@/types'

type Props = {
  realtor: Realtor
  clientListing: ClientListing
  onBack: () => void
  onToggleSave: () => void
}

const fmt = (n: number | null) =>
  n ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n) : '—'

const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)

export function ListingDetail({ realtor, clientListing, onBack, onToggleSave }: Props) {
  const listing = clientListing.listing
  const [photoIdx, setPhotoIdx] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  if (!listing) return null

  const photos = listing.photos ?? []

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const idx = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth)
    setPhotoIdx(idx)
  }

  return (
    <div className="min-h-screen bg-white pb-28">
      {/* Photo gallery */}
      <div className="relative">
        <button
          onClick={onBack}
          className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full flex items-center justify-center text-white"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)' }}
        >
          <BackIcon />
        </button>
        <button
          onClick={onToggleSave}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center transition-all"
          style={
            clientListing.client_saved
              ? { background: 'white', color: '#EF4444' }
              : { background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', color: 'white' }
          }
        >
          <HeartIcon filled={clientListing.client_saved} />
        </button>

        {photos.length > 0 ? (
          <>
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex overflow-x-auto"
              style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
            >
              {photos.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Photo ${i + 1}`}
                  className="w-full h-80 object-cover flex-shrink-0"
                  style={{ scrollSnapAlign: 'start' }}
                />
              ))}
            </div>
            {photos.length > 1 && (
              <div className="flex gap-1.5 justify-center py-3">
                {photos.map((_, i) => (
                  <div
                    key={i}
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: i === photoIdx ? 20 : 6,
                      background: i === photoIdx ? realtor.accent_color : '#D1D5DB',
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-80 bg-gray-100 flex items-center justify-center text-gray-300 text-5xl">
            🏠
          </div>
        )}
      </div>

      {/* Details */}
      <div className="px-6 pt-2 pb-4">
        {listing.status && (
          <span
            className="inline-block text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-3"
            style={{ background: `${realtor.accent_color}15`, color: realtor.accent_color }}
          >
            {listing.status}
          </span>
        )}

        <p className="text-3xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          {fmt(listing.price)}
        </p>
        <p className="text-base text-gray-400 mb-5">
          {listing.address}, {listing.city}, {listing.state} {listing.zip}
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-px bg-gray-100 rounded-2xl overflow-hidden mb-6">
          {[
            { val: listing.beds, label: 'Beds' },
            { val: listing.baths, label: 'Baths' },
            { val: listing.sqft ? listing.sqft.toLocaleString() : null, label: 'Sq Ft' },
          ].map(({ val, label }) => (
            <div key={label} className="bg-gray-50 py-4 text-center">
              <p className="text-xl font-bold">{val ?? '—'}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Agent note — prominent */}
        {clientListing.realtor_note && (
          <div
            className="p-4 rounded-2xl mb-5"
            style={{ background: `${realtor.accent_color}0F` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                style={{ background: realtor.accent_color }}
              >
                {realtor.name[0]}
              </div>
              <p className="text-xs font-semibold" style={{ color: realtor.accent_color }}>
                {realtor.name.split(' ')[0]}&apos;s Take
              </p>
            </div>
            <p className="text-sm leading-relaxed text-gray-700">
              {clientListing.realtor_note}
            </p>
          </div>
        )}

        {/* Description */}
        {listing.description && (
          <>
            <p className="font-semibold text-base mb-2" style={{ fontFamily: 'var(--font-display)' }}>
              About this home
            </p>
            <p className="text-sm text-gray-500 leading-relaxed mb-5">{listing.description}</p>
          </>
        )}

        {/* Extra details */}
        <div className="flex flex-col gap-0 bg-white border border-gray-100 rounded-2xl overflow-hidden">
          {listing.property_type && (
            <DetailRow label="Type" value={listing.property_type} />
          )}
          {listing.year_built && (
            <DetailRow label="Year Built" value={String(listing.year_built)} />
          )}
          {listing.lot_size && (
            <DetailRow label="Lot Size" value={`${listing.lot_size.toLocaleString()} sqft`} last />
          )}
        </div>
      </div>

      {/* CTA bar */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 py-4 flex gap-2.5"
        style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(16px)', borderTop: '1px solid #F0EEEB' }}
      >
        <a
          href={`tel:${realtor.phone}`}
          className="flex-1 py-4 rounded-2xl font-semibold text-sm text-center text-white"
          style={{ background: realtor.accent_color }}
        >
          Schedule a Tour
        </a>
        <a
          href={`tel:${realtor.phone}`}
          className="px-5 py-4 rounded-2xl font-semibold text-sm border-2 text-center"
          style={{ borderColor: realtor.accent_color, color: realtor.accent_color }}
        >
          Call {realtor.name.split(' ')[0]}
        </a>
      </div>
    </div>
  )
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      className="flex justify-between items-center px-4 py-3.5 text-sm"
      style={{ borderBottom: last ? 'none' : '1px solid #F9FAFB' }}
    >
      <span className="text-gray-400">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}

export default ListingDetail
