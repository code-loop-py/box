'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export type FilterOption = {
  value: string
  label: string
}

/** Cantidad mínima de caracteres antes de consultar el listado. */
export const MIN_SEARCH_CHARS = 3

const ALL_VALUE = '__all__'

type FiltersContextValue = {
  setParam: (name: string, value: string) => void
}

const FiltersContext = createContext<FiltersContextValue | null>(null)

function useFilterParams() {
  const context = useContext(FiltersContext)
  if (!context) {
    throw new Error('Los controles de filtro deben usarse dentro de <Filters>.')
  }
  return context.setParam
}

/**
 * Contenedor de filtros que actualiza la URL sin recargar la página ni exigir
 * un submit. Cada cambio reinicia la paginación para no quedar en una página
 * que ya no tiene resultados.
 */
export function Filters({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Mantiene los cambios pendientes aunque la navegación anterior todavía no
  // haya terminado, para no perder filtros si se cambian varios seguidos.
  const paramsRef = useRef(new URLSearchParams(searchParams.toString()))

  useEffect(() => {
    paramsRef.current = new URLSearchParams(searchParams.toString())
  }, [searchParams])

  const setParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(paramsRef.current)
      if (value) {
        params.set(name, value)
      } else {
        params.delete(name)
      }
      params.delete('page')
      paramsRef.current = params

      const query = params.toString()
      const href = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname
      router.replace(href, { scroll: false })
    },
    [router],
  )

  return (
    <FiltersContext.Provider value={{ setParam }}>
      <div className={cn('mt-6 flex flex-wrap items-start gap-3', className)}>
        {children}
      </div>
    </FiltersContext.Provider>
  )
}

/**
 * Búsqueda de texto en tiempo real. Espera `debounceMs` desde la última tecla
 * y sólo consulta cuando hay al menos `minChars` caracteres (o el término está
 * vacío, para limpiar el filtro).
 */
export function FilterSearch({
  name = 'q',
  label,
  placeholder,
  defaultValue = '',
  minChars = MIN_SEARCH_CHARS,
  debounceMs = 300,
  className,
}: {
  name?: string
  label: string
  placeholder?: string
  defaultValue?: string
  minChars?: number
  debounceMs?: number
  className?: string
}) {
  const setParam = useFilterParams()
  const id = useId()
  const hintId = useId()
  const [value, setValue] = useState(defaultValue)
  const [touched, setTouched] = useState(false)
  const focused = useRef(false)
  const committed = useRef(defaultValue.trim())
  const lastDefault = useRef(defaultValue)

  // Si la URL cambia por otra vía (atrás/adelante), reflejarla en el input.
  useEffect(() => {
    if (defaultValue === lastDefault.current) return
    lastDefault.current = defaultValue
    if (focused.current) return
    committed.current = defaultValue.trim()
    setValue(defaultValue)
  }, [defaultValue])

  useEffect(() => {
    if (!touched) return
    const normalized = value.trim()
    if (normalized.length > 0 && normalized.length < minChars) return
    if (normalized === committed.current) return

    const timeout = setTimeout(() => {
      committed.current = normalized
      setParam(name, normalized)
    }, debounceMs)

    return () => clearTimeout(timeout)
  }, [value, touched, minChars, debounceMs, name, setParam])

  const hint = value.trim().length > 0 && value.trim().length < minChars

  return (
    <div className={cn('min-w-64 flex-1', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        name={name}
        value={value}
        onChange={(event) => {
          setTouched(true)
          setValue(event.target.value)
        }}
        onFocus={() => {
          focused.current = true
        }}
        onBlur={() => {
          focused.current = false
        }}
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        placeholder={placeholder}
        className="w-full rounded-lg border bg-white px-3 py-2.5 text-sm"
      />
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-muted">
          Escribí al menos {minChars} caracteres para buscar.
        </p>
      )}
    </div>
  )
}

/**
 * Select de filtro que aplica el cambio inmediatamente contra la URL.
 * La opción «todos» se traduce a un parámetro vacío.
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
  options: FilterOption[]
  placeholder: string
  allLabel?: string
  className?: string
}) {
  const setParam = useFilterParams()
  const initialValue = value || (allLabel ? ALL_VALUE : undefined)
  const [selected, setSelected] = useState<string | undefined>(initialValue)
  const lastValue = useRef(value)

  useEffect(() => {
    if (value === lastValue.current) return
    lastValue.current = value
    setSelected(value || (allLabel ? ALL_VALUE : undefined))
  }, [value, allLabel])

  return (
    <Select
      value={selected}
      onValueChange={(next) => {
        setSelected(next)
        setParam(name, next === ALL_VALUE ? '' : next)
      }}
    >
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
  )
}

/** Input de fecha que aplica el cambio inmediatamente contra la URL. */
export function FilterDate({
  name,
  label,
  defaultValue = '',
  className,
}: {
  name: string
  label: string
  defaultValue?: string
  className?: string
}) {
  const setParam = useFilterParams()
  const [value, setValue] = useState(defaultValue)
  const lastDefault = useRef(defaultValue)

  useEffect(() => {
    if (defaultValue === lastDefault.current) return
    lastDefault.current = defaultValue
    setValue(defaultValue)
  }, [defaultValue])

  return (
    <input
      type="date"
      name={name}
      aria-label={label}
      value={value}
      onChange={(event) => {
        setValue(event.target.value)
        setParam(name, event.target.value)
      }}
      className={cn('rounded-lg border bg-white px-3 py-2.5 text-sm', className)}
    />
  )
}
