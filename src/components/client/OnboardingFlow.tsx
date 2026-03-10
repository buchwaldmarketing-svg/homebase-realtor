'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { Realtor } from '@/types'

type Props = {
  realtor: Realtor
}

type Step = 'identity' | 'budget' | 'beds' | 'areas' | 'timeline' | 'extras'

const STEPS: Step[] = ['identity', 'budget', 'beds', 'areas', 'timeline', 'extras']

const TIMELINES = [
  'ASAP — I need to move quickly',
  '1–3 months',
  '3–6 months',
  '6–12 months',
  'Just exploring for now',
]

export function OnboardingFlow({ realtor }: Props) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('identity')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [budgetMin, setBudgetMin] = useState('')
  const [budgetMax, setBudgetMax] = useState('')
  const [beds, setBeds] = useState('')
  const [areas, setAreas] = useState('')
  const [timeline, setTimeline] = useState('')
  const [mustHaves, setMustHaves] = useState('')
  const [dealBreakers, setDealBreakers] = useState('')

  const stepIndex = STEPS.indexOf(step)
  const progress = ((stepIndex + 1) / STEPS.length) * 100

  const next = () => {
    const nextStep = STEPS[stepIndex + 1]
    if (nextStep) setStep(nextStep)
  }

  const back = () => {
    const prevStep = STEPS[stepIndex - 1]
    if (prevStep) setStep(prevStep)
  }

  const submit = async () => {
    setLoading(true)
    setError('')

    try {
      // Check if client already exists under this realtor
      const { data: existing } = await supabase
        .from('clients')
        .select('id')
        .eq('realtor_id', realtor.id)
        .eq('email', email.toLowerCase().trim())
        .single()

      const preferences = {
        budget_min: Number(budgetMin) || 0,
        budget_max: Number(budgetMax) || 0,
        beds_min: Number(beds) || 0,
        areas: areas.split(',').map(a => a.trim()).filter(Boolean),
        timeline,
        must_haves: mustHaves,
        deal_breakers: dealBreakers,
      }

      let clientId: string

      if (existing) {
        // Update preferences and store session
        await supabase
          .from('clients')
          .update({ name: name.trim(), preferences })
          .eq('id', existing.id)
        clientId = existing.id
      } else {
        const { data: newClient, error: insertError } = await supabase
          .from('clients')
          .insert({
            realtor_id: realtor.id,
            name: name.trim(),
            email: email.toLowerCase().trim(),
            preferences,
          })
          .select('id')
          .single()

        if (insertError || !newClient) throw new Error('Could not create account')
        clientId = newClient.id
      }

      // Store client session in localStorage
      localStorage.setItem('hb_client_id', clientId)
      localStorage.setItem('hb_realtor_slug', realtor.slug)

      router.push(`/${realtor.slug}/app`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const accent = realtor.accent_color

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Progress bar */}
      <div className="h-1 w-full bg-gray-100">
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${progress}%`, background: accent }}
        />
      </div>

      <div className="flex-1 flex flex-col px-6 pt-10 pb-10">
        {/* Back button */}
        {stepIndex > 0 && (
          <button
            onClick={back}
            className="text-sm text-gray-400 mb-8 self-start flex items-center gap-1"
          >
            ← Back
          </button>
        )}

        <div className="flex-1">
          {step === 'identity' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Let&apos;s get started
              </h2>
              <p className="text-sm text-gray-400 mb-8">
                {realtor.name.split(' ')[0]} will use this to personalize your experience.
              </p>
              <label className="block text-sm font-medium mb-1.5">Your name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="First and last name"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm mb-4 outline-none focus:border-gray-400 transition-colors"
              />
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-gray-400 transition-colors"
              />
            </div>
          )}

          {step === 'budget' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                What&apos;s your budget?
              </h2>
              <p className="text-sm text-gray-400 mb-8">
                A rough range is fine. We can adjust as we go.
              </p>
              <label className="block text-sm font-medium mb-1.5">Minimum ($)</label>
              <input
                type="number"
                value={budgetMin}
                onChange={e => setBudgetMin(e.target.value)}
                placeholder="e.g. 350000"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm mb-4 outline-none focus:border-gray-400 transition-colors"
              />
              <label className="block text-sm font-medium mb-1.5">Maximum ($)</label>
              <input
                type="number"
                value={budgetMax}
                onChange={e => setBudgetMax(e.target.value)}
                placeholder="e.g. 600000"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-gray-400 transition-colors"
              />
            </div>
          )}

          {step === 'beds' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Bedrooms
              </h2>
              <p className="text-sm text-gray-400 mb-8">Minimum number of bedrooms you need.</p>
              <div className="grid grid-cols-4 gap-3">
                {['1', '2', '3', '4', '5+'].map(n => (
                  <button
                    key={n}
                    onClick={() => setBeds(n)}
                    className="py-4 rounded-xl border text-sm font-semibold transition-all"
                    style={
                      beds === n
                        ? { background: accent, color: '#fff', borderColor: accent }
                        : { background: '#fff', borderColor: '#e5e5e5', color: 'var(--text)' }
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'areas' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Where do you want to live?
              </h2>
              <p className="text-sm text-gray-400 mb-8">
                Cities, neighborhoods, school districts — whatever matters to you.
              </p>
              <label className="block text-sm font-medium mb-1.5">Areas (comma separated)</label>
              <input
                type="text"
                value={areas}
                onChange={e => setAreas(e.target.value)}
                placeholder="e.g. Frisco, Prosper, McKinney"
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-gray-400 transition-colors"
              />
            </div>
          )}

          {step === 'timeline' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                When do you want to move?
              </h2>
              <p className="text-sm text-gray-400 mb-8">No wrong answer here.</p>
              <div className="flex flex-col gap-3">
                {TIMELINES.map(t => (
                  <button
                    key={t}
                    onClick={() => setTimeline(t)}
                    className="w-full text-left px-4 py-4 rounded-xl border text-sm font-medium transition-all"
                    style={
                      timeline === t
                        ? { background: `${accent}12`, borderColor: accent, color: accent }
                        : { background: '#fff', borderColor: '#e5e5e5', color: 'var(--text)' }
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'extras' && (
            <div>
              <h2 className="text-2xl font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Almost done
              </h2>
              <p className="text-sm text-gray-400 mb-8">
                These help {realtor.name.split(' ')[0]} know exactly what to look for.
              </p>
              <label className="block text-sm font-medium mb-1.5">Must-haves</label>
              <textarea
                value={mustHaves}
                onChange={e => setMustHaves(e.target.value)}
                placeholder="e.g. Big backyard, open kitchen, good school district"
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm mb-4 outline-none focus:border-gray-400 transition-colors resize-none"
              />
              <label className="block text-sm font-medium mb-1.5">Deal-breakers</label>
              <textarea
                value={dealBreakers}
                onChange={e => setDealBreakers(e.target.value)}
                placeholder="e.g. No HOA, not near a highway, not a fixer-upper"
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-gray-400 transition-colors resize-none"
              />
            </div>
          )}
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {/* CTA */}
        <button
          onClick={step === 'extras' ? submit : next}
          disabled={loading || (step === 'identity' && (!name.trim() || !email.trim()))}
          className="w-full py-4 rounded-2xl text-white font-semibold text-base transition-all disabled:opacity-40 mt-6"
          style={{ background: accent }}
        >
          {loading ? 'Saving...' : step === 'extras' ? `Let's go →` : 'Continue →'}
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          Step {stepIndex + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  )
}

export default OnboardingFlow
