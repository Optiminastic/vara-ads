'use client'

import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form'

import { Input } from '@/components/ui/input'

type NativeProps = Omit<
  React.ComponentProps<'input'>,
  'name' | 'value' | 'onChange' | 'onBlur' | 'ref'
>

interface Props<T extends FieldValues> extends NativeProps {
  id: string
  control: Control<T>
  name: FieldPath<T>
}

/**
 * The shared Input can't take a ref, so `register` can't read it. This binds
 * it to React Hook Form by value instead, and marks it invalid for screen readers.
 */
export function ControlledInput<T extends FieldValues>({
  control,
  name,
  id,
  ...rest
}: Props<T>): React.JSX.Element {
  const { field, fieldState } = useController({ control, name })
  const invalid = Boolean(fieldState.error)
  return (
    <Input
      {...rest}
      id={id}
      name={field.name}
      value={(field.value as string | undefined) ?? ''}
      onChange={field.onChange}
      onBlur={field.onBlur}
      aria-invalid={invalid}
      aria-describedby={invalid ? `${id}-error` : undefined}
    />
  )
}
