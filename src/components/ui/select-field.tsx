'use client'

import { useId, useState } from 'react'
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

const ALL_VALUE = '__all__'

/**
 * Select para filtros GET. Mantiene un input oculto con el nombre esperado por
 * el formulario y traduce la opción «todos» a un valor vacío para no enviar
 * filtros innecesarios.
 */
export function FilterSelect({
  name,
  label,
  value,
  options,
  placeholder,
  allLabel,
  className,
}: {
  name: string
  label: string
  value?: string
  options: SelectOption[]
  placeholder: string
  allLabel?: string
  className?: string
}) {
  const [selected, setSelected] = useState(value || (allLabel ? ALL_VALUE : ''))
  const hiddenValue = selected === ALL_VALUE ? '' : selected

  return (
    <>
      <Select value={selected} onValueChange={setSelected}>
        <SelectTrigger aria-label={label} className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {allLabel && <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <input type="hidden" name={name} value={hiddenValue} />
    </>
  )
}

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
