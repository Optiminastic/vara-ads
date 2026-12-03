import { redirect } from "next/navigation"
import { parsePortal, signUpUrl } from "@/lib/hosts"

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

// Old address of the add-account confirmation; it now lives on the register page.
export default async function AddAccountPage({ searchParams }: PageProps): Promise<never> {
  redirect(signUpUrl(parsePortal((await searchParams)["type"])))
}
