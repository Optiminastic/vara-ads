'use client'

import { useState } from 'react'
import { type UseFormReturn, useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import { useSaveAndRefresh } from '@/hooks/useSaveAndRefresh'
import { updateProfileName } from '@/services/account'

import { ControlledInput } from './ControlledInput'
import { DialogField } from './DialogField'
import { EditButton } from './EditButton'
import { SettingsDialog } from './SettingsDialog'
import { type ProfileForm, ProfileFormSchema } from './types'

const FORM_ID = 'edit-name-form'

interface Props {
  name: string
}

function NameField({ form }: { form: UseFormReturn<ProfileForm> }): React.JSX.Element {
  const fieldError = form.formState.errors.name?.message
  return (
    <DialogField id="profile-name" label="Your name" error={fieldError}>
      <ControlledInput id="profile-name" control={form.control} name="name" autoComplete="name" />
    </DialogField>
  )
}

/** "Edit" next to your name, and the dialog that renames you (audit #39). */
export function EditNameDialog({ name }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const { saving, error, save, reset } = useSaveAndRefresh(updateProfileName)
  const form = useForm<ProfileForm>({
    resolver: zodResolver(ProfileFormSchema),
    defaultValues: { name },
  })

  function onOpenChange(next: boolean): void {
    if (next) {
      form.reset({ name })
      reset()
    }
    setOpen(next)
  }

  async function onSubmit(values: ProfileForm): Promise<void> {
    if (await save(values.name)) setOpen(false)
  }

  return (
    <>
      <EditButton label="Edit your name" onClick={() => onOpenChange(true)} />
      <SettingsDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Edit your name"
        description="Shown on your profile and to Varaads support."
        formId={FORM_ID}
        saving={saving}
        error={error}
      >
        <form id={FORM_ID} noValidate onSubmit={e => void form.handleSubmit(onSubmit)(e)}>
          <NameField form={form} />
        </form>
      </SettingsDialog>
    </>
  )
}
