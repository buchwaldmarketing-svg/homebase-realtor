'use client'

import type { Realtor, Client, ClientListing, ChecklistProgress } from '@/types'

type Props = {
  realtor: Realtor
  client: Client | null
  listings: ClientListing[]
  progress: ChecklistProgress[]
  checklistTotal: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export function ProfileTab({ realtor, client, listings, progress, checklistTotal }: Props) {
  const prefs = client?.preferences
  const initials = client?.name?.split(' ').map(n => n[0]).join('') ?? '?'
  const savedCount = listings.filter(l => l.client_saved).length

  return (
    <div className="pb-4">
      {/* Header */}
      <div
        className="px-6 pt-12 pb-8 text-center text-white"
        style={{ background: `linear-gradient(175deg, ${realtor.accent_color}, color-mix(in srgb, ${realtor.accent_color} 60%, black))` }}
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-3 border-2 border-white/20"
          style={{ background: 'rgba(255,255,255,0.15)' }}
        >
          {initials}
        </div>
        <p className="text-xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {client?.name ?? 'Guest'}
        </p>
        <p className="text-sm opacity-60 mt-1">{client?.email}</p>
      </div>

      {/* Stats */}
      <div className="mx-5 -mt-5 mb-5 grid grid-cols-3 divide-x divide-gray-100 bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
        {[
          { val: savedCount, label: 'Saved' },
          { val: `${progress.length}/${checklistTotal}`, label: 'Steps' },
          { val: listings.length, label: 'Homes' },
        ].map(({ val, label }) => (
          <div key={label} className="py-4 text-center">
            <p className="text-xl font-bold" style={{ color: realtor.accent_color }}>{val}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Preferences */}
      {prefs && (
        <Section title="My Preferences">
          <Row label="Budget" value={prefs.budget_min && prefs.budget_max ? `${fmt(prefs.budget_min)} – ${fmt(prefs.budget_max)}` : '—'} />
          <Row label="Bedrooms" value={prefs.beds_min ? `${prefs.beds_min}+` : '—'} />
          <Row label="Areas" value={prefs.areas?.join(', ') || '—'} />
          <Row label="Timeline" value={prefs.timeline || '—'} last />
        </Section>
      )}

      {/* Agent */}
      <Section title="My Agent">
        <div className="flex items-center gap-3.5 px-4 py-4">
          {realtor.photo ? (
            <img src={realtor.photo} alt={realtor.name} className="w-12 h-12 rounded-full object-cover" />
          ) : (
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0"
              style={{ background: realtor.accent_color }}
            >
              {realtor.name.split(' ').map(n => n[0]).join('')}
            </div>
          )}
          <div>
            <p className="font-semibold text-sm">{realtor.name}</p>
            <p className="text-xs text-gray-400">{realtor.brokerage}</p>
          </div>
        </div>
        {realtor.phone && (
          <div className="border-t border-gray-50 px-4 py-3 flex justify-between items-center">
            <span className="text-sm text-gray-400">Phone</span>
            <a href={`tel:${realtor.phone}`} className="text-sm font-medium" style={{ color: realtor.accent_color }}>
              {realtor.phone}
            </a>
          </div>
        )}
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-5 mb-5">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2 pl-1">{title}</p>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {children}
      </div>
    </div>
  )
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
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

export default ProfileTab
