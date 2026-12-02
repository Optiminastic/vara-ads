import type { OnboardingInput } from "@/components/onboarding/types"

// POST /api/onboarding (Rust backend). Body matches the contract:
// { projectName, websiteUrl?, contactEmail?, telegramHandle?, discordHandle?, businessType? }
export async function submitOnboarding(input: OnboardingInput): Promise<void> {
  const res = await fetch("/api/onboarding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? "Failed to save. Please try again.")
  }
}
