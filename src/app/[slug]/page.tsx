import { supabase } from '@/lib/supabase'
import { MOCK_REALTOR } from '@/lib/mock'
import LandingScreen from '@/components/client/LandingScreen'

type Props = {
  params: Promise<{ slug: string }>
}

export default async function RealtorLandingPage({ params }: Props) {
  const { slug } = await params

  const { data } = await supabase.from('realtors').select('*').eq('slug', slug).single()
  const realtor = data ?? (slug === 'cathy-kounas' ? MOCK_REALTOR : null)

  if (!realtor) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Realtor not found.
      </div>
    )
  }

  return <LandingScreen realtor={realtor} />
}

export const dynamic = 'force-dynamic'
