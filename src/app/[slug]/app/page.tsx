import { supabase } from '@/lib/supabase'
import { MOCK_REALTOR, MOCK_CHECKLIST } from '@/lib/mock'
import ClientApp from '@/components/client/ClientApp'

type Props = {
  params: Promise<{ slug: string }>
}

export default async function ClientAppPage({ params }: Props) {
  const { slug } = await params

  const { data: realtorData } = await supabase.from('realtors').select('*').eq('slug', slug).single()
  const realtor = realtorData ?? (slug === 'cathy-kounas' ? MOCK_REALTOR : null)

  if (!realtor) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Realtor not found.
      </div>
    )
  }

  const { data: checklistItems } = await supabase
    .from('checklist_items')
    .select('*')
    .eq('realtor_id', realtor.id)
    .order('order')

  return (
    <ClientApp
      realtor={realtor}
      checklistItems={checklistItems ?? MOCK_CHECKLIST}
    />
  )
}

export const dynamic = 'force-dynamic'
