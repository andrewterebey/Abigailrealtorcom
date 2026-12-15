import { z } from 'zod'

export const listingStatusSchema = z.enum([
  'for-sale',
  'contingent',
  'pending',
  'sold',
])

export const propertyTypeSchema = z.enum([
  'single-family',
  'condo',
  'townhouse',
  'multi-family',
  'land',
])

export const listingFilterSchema = z.object({
  city: z.string().min(1).optional(),
  zip: z.string().regex(/^\d{5}$/, 'must be a 5-digit ZIP').optional(),
  minPrice: z.number().int().nonnegative().optional(),
  maxPrice: z.number().int().nonnegative().optional(),
  minBeds: z.number().int().nonnegative().optional(),
  minBaths: z.number().nonnegative().optional(),
  propertyType: propertyTypeSchema.optional(),
  status: listingStatusSchema.optional(),
  brokerage: z.string().min(1).optional(),
})

export const paginationSchema = z.object({
  limit: z.number().int().min(1).max(75),
  offset: z.number().int().nonnegative(),
})

export const listingSummarySchema = z.object({
  id: z.string().min(1),
  mlsNumber: z.string().min(1),
  slug: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().length(2),
  zip: z.string().min(5),
  price: z.number().int().nonnegative(),
  beds: z.number().int().nonnegative(),
  baths: z.number().nonnegative(),
  sqft: z.number().int().nonnegative(),
  status: listingStatusSchema,
  primaryImage: z.string().min(1),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  // NWMLS/MLS Grid compliance fields — optional because fabricated placeholder
  // data omits them (and must not carry NWMLS branding). See types/listing.ts.
  statusLabel: z.string().min(1).optional(),
  brokerageName: z.string().min(1).optional(),
  coBrokerageName: z.string().min(1).optional(),
  listingAgent: z.string().min(1).optional(),
  listingContactPhone: z.string().min(1).optional(),
  listingContactEmail: z.string().min(1).optional(),
  cdom: z.number().int().nonnegative().optional(),
  cdomAsOf: z.string().min(1).optional(),
  showOnMap: z.boolean().optional(),
  dataAsOf: z.string().min(1).optional(),
})

export const listingDetailSchema = listingSummarySchema.extend({
  listedAt: z.string().min(1).optional(),
  closedAt: z.string().min(1).optional(),
  description: z.string().min(1),
  images: z.array(z.string().min(1)).min(1),
  yearBuilt: z.number().int().min(1800).max(2100).optional(),
  propertyType: propertyTypeSchema,
  features: z.array(z.string().min(1)),
  schoolDistrict: z.string().min(1).optional(),
})

export const listingListResponseSchema = z.object({
  items: z.array(listingSummarySchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().min(1).max(75),
  offset: z.number().int().nonnegative(),
})

const positiveInt = z
  .string()
  .regex(/^\d+$/, 'must be a non-negative integer')
  .transform((v) => Number.parseInt(v, 10))

const positiveNumber = z
  .string()
  .regex(/^\d+(\.\d+)?$/, 'must be a non-negative number')
  .transform((v) => Number.parseFloat(v))

export const listQuerySchema = z.object({
  city: z.string().min(1).optional(),
  zip: z.string().regex(/^\d{5}$/, 'must be a 5-digit ZIP').optional(),
  min_price: positiveInt.optional(),
  max_price: positiveInt.optional(),
  min_beds: positiveInt.optional(),
  min_baths: positiveNumber.optional(),
  property_type: propertyTypeSchema.optional(),
  status: listingStatusSchema.optional(),
  brokerage: z.string().min(1).optional(),
  /** Map viewport as "south,west,north,east" in degrees. */
  bounds: z
    .string()
    .regex(/^-?\d+(\.\d+)?(,-?\d+(\.\d+)?){3}$/, 'must be south,west,north,east')
    .optional(),
  limit: positiveInt
    .pipe(z.number().int().min(1).max(75))
    .optional(),
  offset: positiveInt.optional(),
  /** Omitted = provider default (photo first, price high→low). 'mid-first' =
   *  homes from MID_FIRST_FLOOR up, cheapest first, then the rest. */
  sort: z.enum(['price-asc', 'price-desc', 'mid-first']).optional(),
})

export type ListQuery = z.infer<typeof listQuerySchema>
