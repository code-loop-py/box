'use client'

import { useId } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export type SelectOption = {
  value: string
  label: string
}

export const SELECT_NONE = '__none__'

/**
 * Select de formulario con etiqueta, error y soporte para `FormData`.
 * El valor real se envía mediante un input oculto para que los formularios
 * existentes sigan leyendo `form.get(name)` sin cambios.
 */
export function SelectField({
  label,
  name,
  value,
  onValueChange,
  options,
  placeholder,
  noneLabel,
  error,
  disabled,
  required,
  className,
  triggerClassName,
}: {
  label: string
  name: string
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  /** Muestra una opción para limpiar el valor; se envía como cadena vacía. */
  noneLabel?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  triggerClassName?: string
}) {
  const id = useId()
  const selected = value || (noneLabel ? SELECT_NONE : undefined)

  return (
    <div className={cn('block text-sm font-medium', className)}>
      <label htmlFor={id}>{label}</label>
      <Select
        value={selected}
        onValueChange={(next) => onValueChange(next === SELECT_NONE ? '' : next)}
        disabled={disabled}
        required={required}
      >
        <SelectTrigger
          id={id}
          aria-label={label}
          aria-required={required}
          aria-invalid={Boolean(error)}
          className={cn('mt-2 w-full', triggerClassName)}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {noneLabel && <SelectItem value={SELECT_NONE}>{noneLabel}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <input type="hidden" name={name} value={value} />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </div>
  )
}
