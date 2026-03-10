-- HomeBase Schema
-- Run this in your Supabase SQL editor

create table realtors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo text,
  brokerage text,
  phone text,
  email text not null unique,
  tagline text,
  slug text not null unique,
  accent_color text default '#2D5A3D',
  created_at timestamptz default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  realtor_id uuid references realtors(id) on delete cascade,
  name text not null,
  email text not null,
  preferences jsonb,
  created_at timestamptz default now(),
  unique(realtor_id, email)
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  realtor_id uuid references realtors(id) on delete cascade,
  address text not null,
  city text,
  state text,
  zip text,
  price numeric,
  beds numeric,
  baths numeric,
  sqft numeric,
  photos text[] default '{}',
  description text,
  status text,
  property_type text,
  year_built numeric,
  lot_size numeric,
  raw_data jsonb,
  created_at timestamptz default now()
);

create table client_listings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  listing_id uuid references listings(id) on delete cascade,
  source text check (source in ('client_import', 'realtor_assigned')) default 'client_import',
  realtor_note text,
  client_saved boolean default false,
  created_at timestamptz default now(),
  unique(client_id, listing_id)
);

create table checklist_items (
  id uuid primary key default gen_random_uuid(),
  realtor_id uuid references realtors(id) on delete cascade,
  "order" integer not null,
  title text not null,
  description text,
  detail text,
  created_at timestamptz default now()
);

create table checklist_progress (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  item_id uuid references checklist_items(id) on delete cascade,
  completed_at timestamptz default now(),
  unique(client_id, item_id)
);

-- Seed: Cathy Kounas
insert into realtors (name, photo, brokerage, phone, email, tagline, slug, accent_color)
values (
  'Cathy Kounas',
  '',
  'Century 21',
  '',
  'cathy@century21.com',
  'Your home journey, simplified.',
  'cathy-kounas',
  '#2D5A3D'
);

-- Seed: Default checklist items for Cathy
insert into checklist_items (realtor_id, "order", title, description, detail)
select
  id,
  row_number,
  title,
  description,
  detail
from realtors, (values
  (1, 'Get Pre-Approved', 'Know your budget before you fall in love with a home.', 'Pre-approval shows sellers you''re serious and gives you clarity on your price range. Most lenders can get this done in 24–48 hours.'),
  (2, 'Define Your Must-Haves', 'Beds, baths, location, schools — nail down what matters most.', 'Make a list of non-negotiables vs nice-to-haves. This saves time and keeps us focused on the right homes.'),
  (3, 'Tour Homes', 'Browse listings here, save your favorites, and we''ll schedule tours.', 'I''ll set up private showings around your schedule. Most buyers tour 5–10 homes before finding the one.'),
  (4, 'Make an Offer', 'Found the one? I''ll help you craft a competitive offer.', 'We''ll look at comps, market conditions, and seller motivation to put together the strongest offer possible.'),
  (5, 'Inspection & Appraisal', 'Protect your investment with professional inspections.', 'I''ll coordinate the home inspection and appraisal. If issues come up, we negotiate repairs or credits.'),
  (6, 'Close & Get Your Keys', 'Sign the papers, celebrate.', 'Closing typically takes 30–45 days from accepted offer. I''ll walk you through every document and be there on closing day.')
) as t(row_number, title, description, detail)
where realtors.slug = 'cathy-kounas';
