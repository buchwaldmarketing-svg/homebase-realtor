/**
 * Listing import logic.
 * Currently uses stub data — wire up RapidAPI Zillow key via RAPIDAPI_KEY env var when ready.
 *
 * To upgrade: sign up at rapidapi.com, subscribe to "Zillow56" (free tier),
 * add RAPIDAPI_KEY to .env.local, and replace the stub below.
 */

export type FetchedListing = {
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
  raw_data: Record<string, unknown>
}

export async function fetchListingByAddress(address: string): Promise<FetchedListing | null> {
  const apiKey = process.env.RAPIDAPI_KEY

  if (!apiKey) {
    // Return stub data for development
    return getStubListing(address)
  }

  try {
    const encoded = encodeURIComponent(address)
    const res = await fetch(
      `https://zillow56.p.rapidapi.com/search?location=${encoded}&status_type=ForSale`,
      {
        headers: {
          'X-RapidAPI-Key': apiKey,
          'X-RapidAPI-Host': 'zillow56.p.rapidapi.com',
        },
      }
    )

    if (!res.ok) return null

    const data = await res.json()
    const result = data?.results?.[0]
    if (!result) return null

    return {
      address: result.streetAddress ?? address,
      city: result.city ?? '',
      state: result.state ?? '',
      zip: result.zipcode ?? '',
      price: result.price ?? null,
      beds: result.bedrooms ?? null,
      baths: result.bathrooms ?? null,
      sqft: result.livingArea ?? null,
      photos: result.imgSrc ? [result.imgSrc] : [],
      description: result.description ?? null,
      status: result.homeStatus ?? null,
      property_type: result.homeType ?? null,
      year_built: result.yearBuilt ?? null,
      raw_data: result,
    }
  } catch {
    return null
  }
}

function getStubListing(address: string): FetchedListing {
  return {
    address,
    city: 'Dallas',
    state: 'TX',
    zip: '75201',
    price: 485000,
    beds: 3,
    baths: 2,
    sqft: 2100,
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop',
    ],
    description:
      'Beautiful home in a quiet neighborhood. Open floor plan, modern finishes, and a spacious backyard perfect for entertaining.',
    status: 'Active',
    property_type: 'Single Family',
    year_built: 2018,
    raw_data: { stub: true },
  }
}
