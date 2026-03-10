import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AdminDashboard from '@/components/admin/AdminDashboard'

type Props = {
  params: Promise<{ slug: string }>
}

export default async function AdminPage({ params }: Props) {
  const { slug } = await params

  const { data: realtor } = await supabase
    .from('realtors')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!realtor) notFound()

  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .eq('realtor_id', realtor.id)
    .order('created_at', { ascending: false })

  return <AdminDashboard realtor={realtor} clients={clients ?? []} />
}

export const dynamic = 'force-dynamic'
