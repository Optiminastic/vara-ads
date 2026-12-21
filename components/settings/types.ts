import { z } from 'zod'

import { BusinessTypeEnum } from '@/components/onboarding/types'

/** Workspace fields as the settings page has them. */
export interface WorkspaceInfo {
  id: string
  projectName: string
  websiteUrl: string | null
  businessType: string | null
  contactEmail: string | null
  telegramHandle: string | null
  discordHandle: string | null
  createdAt: Date
  updatedAt: Date
}

/** The caller's relation to the account shown on the settings page. */
export interface AccountMembership {
  role: string
  status: string
  isDefault: boolean
}

/** Body of the workspace save (the onboarding endpoint's shape). */
export interface WorkspaceUpdate {
  projectName: string
  websiteUrl: string | null
  businessType: string | null
  contactEmail: string | null
  telegramHandle: string | null
  discordHandle: string | null
}

export const ProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(80, 'Use at most 80 characters')
    .refine(v => !/[\r\n\t]/.test(v), "Name can't contain line breaks"),
})
export type ProfileForm = z.infer<typeof ProfileFormSchema>

export const WorkspaceFormSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, 'Use at least 2 characters')
    .max(120, 'Use at most 120 characters'),
  websiteUrl: z
    .string()
    .trim()
    .max(255, 'Use at most 255 characters')
    .refine(
      v => v === '' || /^https?:\/\/\S+\.\S+$/.test(v),
      'Enter a full address, like https://example.com',
    ),
  businessType: z.union([BusinessTypeEnum, z.literal('')]),
})
export type WorkspaceForm = z.infer<typeof WorkspaceFormSchema>

/** Merge the edited fields over the stored ones, keeping the contact details. */
export function workspaceUpdate(form: WorkspaceForm, current: WorkspaceInfo): WorkspaceUpdate {
  return {
    projectName: form.projectName.trim(),
    websiteUrl: form.websiteUrl.trim() || null,
    businessType: form.businessType || null,
    contactEmail: current.contactEmail,
    telegramHandle: current.telegramHandle,
    discordHandle: current.discordHandle,
  }
}
