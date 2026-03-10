import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { fetchListingByAddress } from '@/lib/listings'

export async function POST(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  try {
    const { address, note, clientId, realtorId } = await req.json()

    if (!address || !clientId || !realtorId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const fetched = await fetchListingByAddress(address)
    if (!fetched) {
      return NextResponse.json({ error: 'Could not find listing for that address' }, { status: 404 })
    }

    const { data: listing, error: listingError } = await supabase
      .from('listings')
      .insert({
        realtor_id: realtorId,
        address: fetched.address,
        city: fetched.city,
        state: fetched.state,
        zip: fetched.zip,
        price: fetched.price,
        beds: fetched.beds,
        baths: fetched.baths,
        sqft: fetched.sqft,
        photos: fetched.photos,
        description: fetched.description,
        status: fetched.status,
        property_type: fetched.property_type,
        year_built: fetched.year_built,
        raw_data: fetched.raw_data,
      })
      .select()
      .single()

    if (listingError || !listing) {
      return NextResponse.json({ error: 'Failed to save listing' }, { status: 500 })
    }

    const { data: clientListing, error: clError } = await supabase
      .from('client_listings')
      .insert({
        client_id: clientId,
        listing_id: listing.id,
        source: 'realtor_assigned',
        realtor_note: note || null,
      })
      .select('*, listing:listings(*)')
      .single()

    if (clError || !clientListing) {
      return NextResponse.json({ error: 'Failed to assign listing' }, { status: 500 })
    }

    return NextResponse.json({ clientListing })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
