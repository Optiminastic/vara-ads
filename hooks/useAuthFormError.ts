'use client'

import { useEffect, useState } from 'react'
import { authErrorMessage } from '@/lib/authMessages'

/** The message for the `?error=` code the auth host redirected back with. */
export function useAuthFormError(): string {
  const [message, setMessage] = useState('')
  useEffect(() => {
    setMessage(authErrorMessage(new URLSearchParams(window.location.search).get('error')))
  }, [])
  return message
}
