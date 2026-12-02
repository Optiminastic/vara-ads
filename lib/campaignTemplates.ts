import type {
  DeviceType,
  Objective,
  Vertical,
  PricingModel,
  BidStrategy,
  Pacing,
} from "@prisma/client"

export interface TemplatePreset {
  id: string
  label: string
  tagline: string
  blurb: string
  vertical: Vertical
  objective: Objective
  pricingModel: PricingModel
  bidStrategy: BidStrategy
  pacing: Pacing
  budgetInr: string
  dailyCapInr: string
  bidInr: string
  geos: string[]
  deviceTypes: DeviceType[]
  freqCap: string
  freqHours: string
  brandSafety: string
  highlights: string[]
}

export const CAMPAIGN_TEMPLATES: TemplatePreset[] = [
  {
    id: "product-launch",
    label: "Product Launch",
    tagline: "Build buzz for a new launch",
    blurb: "Awareness focus, CPM bidding, broad reach across desktop and mobile.",
    vertical: "TECHNOLOGY",
    objective: "AWARENESS",
    pricingModel: "CPM",
    bidStrategy: "AUTO",
    pacing: "STANDARD",
    budgetInr: "50000",
    dailyCapInr: "5000",
    bidInr: "120",
    geos: ["IN"],
    deviceTypes: ["DESKTOP", "MOBILE"],
    freqCap: "5",
    freqHours: "24",
    brandSafety: "scam, gambling, adult, violence",
    highlights: ["Maximize reach", "Predictable CPM", "Desktop + mobile"],
  },
  {
    id: "sale-event",
    label: "Sale Event",
    tagline: "Drive traffic for a limited-time sale",
    blurb: "Click-focused bidding with accelerated pacing for a short sale window.",
    vertical: "ECOMMERCE",
    objective: "TRAFFIC",
    pricingModel: "CPC",
    bidStrategy: "AUTO",
    pacing: "ACCELERATED",
    budgetInr: "25000",
    dailyCapInr: "",
    bidInr: "8",
    geos: ["IN"],
    deviceTypes: ["MOBILE"],
    freqCap: "8",
    freqHours: "12",
    brandSafety: "scam, gambling, adult, violence",
    highlights: ["Burst traffic", "Mobile-first", "Accelerated pacing"],
  },
  {
    id: "lead-generation",
    label: "Lead Generation",
    tagline: "Collect sign-ups and leads",
    blurb: "Conversion bidding, even pacing, high-intent desktop audiences.",
    vertical: "FINANCE",
    objective: "CONVERSIONS",
    pricingModel: "CPA",
    bidStrategy: "TARGET_CPA",
    pacing: "EVEN",
    budgetInr: "40000",
    dailyCapInr: "2000",
    bidInr: "150",
    geos: ["IN", "AE", "SG"],
    deviceTypes: ["DESKTOP"],
    freqCap: "4",
    freqHours: "24",
    brandSafety: "scam, gambling, adult, violence",
    highlights: ["Pay for results", "High-intent audiences", "Steady pacing"],
  },
  {
    id: "app-growth",
    label: "App Growth",
    tagline: "Acquire active users",
    blurb: "Awareness and install mix across mobile inventory.",
    vertical: "GAMING",
    objective: "CONVERSIONS",
    pricingModel: "CPM",
    bidStrategy: "AUTO",
    pacing: "STANDARD",
    budgetInr: "20000",
    dailyCapInr: "1500",
    bidInr: "90",
    geos: [],
    deviceTypes: ["MOBILE"],
    freqCap: "6",
    freqHours: "24",
    brandSafety: "scam, gambling, adult, violence",
    highlights: ["Worldwide reach", "Mobile inventory", "Balanced pacing"],
  },
]

export function getTemplate(id: string): TemplatePreset | undefined {
  return CAMPAIGN_TEMPLATES.find((t) => t.id === id)
}
