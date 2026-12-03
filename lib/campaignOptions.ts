import type { Objective, Vertical } from "@prisma/client"

export interface CampaignOption<T extends string> {
  value: T
  label: string
  desc: string
}

export const OBJECTIVE_OPTIONS: CampaignOption<Objective>[] = [
  { value: "AWARENESS", label: "Brand Awareness", desc: "Get your brand recognised and remembered" },
  { value: "CONVERSIONS", label: "Sales / Conversions", desc: "Purchases, sign-ups and checkouts" },
  { value: "LEADS", label: "Lead Generation", desc: "Collect contact details and enquiries" },
  { value: "TRAFFIC", label: "Traffic", desc: "Send visitors to a specific page" },
]

const OBJECTIVE_LABELS = new Map<string, string>(OBJECTIVE_OPTIONS.map((o) => [o.value, o.label]))

export function objectiveLabel(v: string): string {
  return OBJECTIVE_LABELS.get(v) ?? v
}

export const VERTICAL_OPTIONS: CampaignOption<Vertical>[] = [
  { value: "ECOMMERCE", label: "E-commerce", desc: "Online stores and marketplaces" },
  { value: "FINANCE", label: "Finance", desc: "Banking, insurance, investing, lending" },
  { value: "EDUCATION", label: "Education", desc: "Courses, ed-tech, coaching" },
  { value: "TECHNOLOGY", label: "Technology", desc: "SaaS, software, consumer tech" },
  { value: "GAMING", label: "Gaming", desc: "Mobile, PC and console games" },
  { value: "ENTERTAINMENT", label: "Entertainment", desc: "Streaming, media, events" },
  { value: "TRAVEL", label: "Travel", desc: "Airlines, hotels, travel booking" },
  { value: "HEALTH", label: "Health", desc: "Healthcare, fitness, wellness" },
  { value: "REAL_ESTATE", label: "Real estate", desc: "Property sales and rentals" },
  { value: "AUTOMOTIVE", label: "Automotive", desc: "Cars, two-wheelers, services" },
  { value: "FOOD", label: "Food", desc: "Restaurants, delivery, groceries" },
  { value: "OTHER", label: "Other", desc: "Anything else" },
]

const VERTICAL_LABELS = new Map<string, string>(VERTICAL_OPTIONS.map((o) => [o.value, o.label]))

export function verticalLabel(v: string): string {
  return VERTICAL_LABELS.get(v) ?? v
}

export function isVertical(v: string): v is Vertical {
  return VERTICAL_LABELS.has(v)
}
