'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import { BUSINESS_TYPES } from '@/components/onboarding/types'
import { useSaveAndRefresh } from '@/hooks/useSaveAndRefresh'
import { updateWorkspace } from '@/services/account'

import { EditButton } from './EditButton'
import { SettingsDialog } from './SettingsDialog'
import { WorkspaceFormFields } from './WorkspaceFormFields'
import {
  type WorkspaceForm,
  WorkspaceFormSchema,
  type WorkspaceInfo,
  workspaceUpdate,
} from './types'

const FORM_ID = 'edit-workspace-form'

interface Props {
  workspace: WorkspaceInfo
}

function formValues(ws: WorkspaceInfo): WorkspaceForm {
  const type = (BUSINESS_TYPES as readonly string[]).includes(ws.businessType ?? '')
    ? ws.businessType
    : ''
  return {
    projectName: ws.projectName,
    websiteUrl: ws.websiteUrl ?? '',
    businessType: type as WorkspaceForm['businessType'],
  }
}

/** "Edit" on the workspace card, and the dialog that saves it (audit #39). */
export function EditWorkspaceDialog({ workspace }: Props): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const { saving, error, save, reset } = useSaveAndRefresh(updateWorkspace)
  const form = useForm<WorkspaceForm>({
    resolver: zodResolver(WorkspaceFormSchema),
    defaultValues: formValues(workspace),
  })

  function onOpenChange(next: boolean): void {
    if (next) {
      form.reset(formValues(workspace))
      reset()
    }
    setOpen(next)
  }

  async function onSubmit(values: WorkspaceForm): Promise<void> {
    if (await save(workspaceUpdate(values, workspace))) setOpen(false)
  }

  return (
    <>
      <EditButton label="Edit workspace" onClick={() => onOpenChange(true)} />
      <SettingsDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Edit workspace"
        description="The name and website your team and Varaads support see."
        formId={FORM_ID}
        saving={saving}
        error={error}
      >
        <form id={FORM_ID} noValidate onSubmit={e => void form.handleSubmit(onSubmit)(e)}>
          <WorkspaceFormFields form={form} />
        </form>
      </SettingsDialog>
    </>
  )
}
