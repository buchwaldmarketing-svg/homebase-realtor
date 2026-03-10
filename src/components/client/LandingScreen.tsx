'use client'

import { useRouter } from 'next/navigation'
import type { Realtor } from '@/types'

type Props = {
  realtor: Realtor
}

export function LandingScreen({ realtor }: Props) {
  const router = useRouter()
  const initials = realtor.name.split(' ').map(n => n[0]).join('')

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: `linear-gradient(175deg, ${realtor.accent_color} 0%, color-mix(in srgb, ${realtor.accent_color} 70%, black) 100%)`,
      }}
    >
      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Content */}
      <div className="flex-1 flex flex-col justify-end px-7 pb-10 pt-12 relative z-10">
        {/* Avatar */}
        {realtor.photo ? (
          <img
            src={realtor.photo}
            alt={realtor.name}
            className="w-22 h-22 rounded-full object-cover mb-7 border-2 border-white/20"
            style={{ width: 88, height: 88 }}
          />
        ) : (
          <div
            className="w-22 h-22 rounded-full flex items-center justify-center mb-7 border-2 border-white/20 text-white font-bold text-2xl"
            style={{ width: 88, height: 88, background: 'rgba(255,255,255,0.15)' }}
          >
            {initials}
          </div>
        )}

        <p className="text-xs tracking-widest uppercase text-white/40 font-medium mb-3">
          {realtor.brokerage}
        </p>

        <h1
          className="text-4xl font-semibold text-white mb-2 leading-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {realtor.name}
        </h1>

        <p className="text-base text-white/55 mb-8 font-light">
          Licensed Real Estate Agent
        </p>

        <p
          className="text-xl italic mb-10 text-yellow-300/80"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          &ldquo;{realtor.tagline}&rdquo;
        </p>

        <button
          onClick={() => router.push(`/${realtor.slug}/onboarding`)}
          className="self-start bg-white font-semibold text-base px-8 py-4 rounded-full transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
          style={{ color: realtor.accent_color }}
        >
          Get Started →
        </button>
      </div>
    </div>
  )
}

export default LandingScreen
