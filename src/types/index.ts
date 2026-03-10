export type Realtor = {
  id: string
  name: string
  photo: string
  brokerage: string
  phone: string
  email: string
  tagline: string
  slug: string
  accent_color: string
}

export type Client = {
  id: string
  realtor_id: string
  name: string
  email: string
  preferences: ClientPreferences | null
  created_at: string
}

export type ClientPreferences = {
  budget_min: number
  budget_max: number
  beds_min: number
  areas: string[]
  timeline: string
  must_haves: string
  deal_breakers: string
}

export type Listing = {
  id: string
  realtor_id: string
  address: string
  city: string
  state: string
  zip: string
  price: number | null
  beds: number | null
  baths: number | null
  sqft: number | null
  photos: string[]
  description: string | null
  status: string | null
  property_type: string | null
  year_built: number | null
  lot_size: number | null
  raw_data: Record<string, unknown> | null
  created_at: string
}

export type ClientListing = {
  id: string
  client_id: string
  listing_id: string
  source: 'client_import' | 'realtor_assigned'
  realtor_note: string | null
  client_saved: boolean
  created_at: string
  listing?: Listing
}

export type ChecklistItem = {
  id: string
  realtor_id: string
  order: number
  title: string
  description: string
  detail: string
}

export type ChecklistProgress = {
  id: string
  client_id: string
  item_id: string
  completed_at: string
}
