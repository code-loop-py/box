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
import { AsyncSelect, type AsyncSelectOption } from '@/components/ui/async-select'
import { DatePicker } from '@/components/ui/date-picker'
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
  setParams: (values: Record<string, string>) => void
}

const FiltersContext = createContext<FiltersContextValue | null>(null)

function useFilterParams() {
  const context = useContext(FiltersContext)
  if (!context) {
    throw new Error('Los controles de filtro deben usarse dentro de <Filters>.')
  }
  return context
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

  const setParams = useCallback(
    (values: Record<string, string>) => {
      const params = new URLSearchParams(paramsRef.current)
      Object.entries(values).forEach(([name, value]) => {
        if (value) params.set(name, value)
        else params.delete(name)
      })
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
  const setParam = useCallback(
    (name: string, value: string) => setParams({ [name]: value }),
    [setParams],
  )

  return (
    <FiltersContext.Provider value={{ setParam, setParams }}>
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
  const { setParam } = useFilterParams()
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
  const { setParam } = useFilterParams()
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

/**
 * Select async de filtro: busca opciones de forma remota y aplica el cambio
 * inmediatamente contra la URL. El botón de limpiar equivale a "todos".
 */
export function FilterAsyncSelect({
  name,
  label,
  value,
  loadOptions,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  selectedLabel,
  className,
}: {
  name: string
  label: string
  value?: string
  loadOptions: (query: string) => Promise<AsyncSelectOption[]>
  placeholder: string
  searchPlaceholder?: string
  emptyMessage?: string
  selectedLabel?: string
  className?: string
}) {
  const { setParam } = useFilterParams()
  const [selected, setSelected] = useState(value ?? '')
  const lastValue = useRef(value)

  useEffect(() => {
    if (value === lastValue.current) return
    lastValue.current = value
    setSelected(value ?? '')
  }, [value])

  return (
    <AsyncSelect
      value={selected}
      onValueChange={(next) => {
        setSelected(next)
        setParam(name, next)
      }}
      loadOptions={loadOptions}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      emptyMessage={emptyMessage}
      selectedLabel={selectedLabel}
      clearable
      clearLabel="Limpiar filtro"
      aria-label={label}
      triggerClassName={className}
    />
  )
}

/** Input de fecha que aplica el cambio inmediatamente contra la URL. */
export function FilterDate({
  name,
  label,
  defaultValue = '',
  placeholder = 'Seleccionar fecha',
  className,
}: {
  name: string
  label: string
  defaultValue?: string
  placeholder?: string
  className?: string
}) {
  const { setParam } = useFilterParams()
  const [value, setValue] = useState(defaultValue)
  const lastDefault = useRef(defaultValue)

  useEffect(() => {
    if (defaultValue === lastDefault.current) return
    lastDefault.current = defaultValue
    setValue(defaultValue)
  }, [defaultValue])

  return (
    <DatePicker
      name={name}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        setParam(name, next)
      }}
      label={label}
      placeholder={placeholder}
      className={cn('mt-0 w-auto min-w-40', className)}
      containerClassName="w-auto shrink-0"
    />
  )
}

/** Aplica el rango de fechas en una sola navegación cuando ambas fechas están completas. */
export function FilterDateRange({
  fromName = 'from',
  toName = 'to',
  fromLabel = 'Fecha desde',
  toLabel = 'Fecha hasta',
  defaultFrom = '',
  defaultTo = '',
  placeholder = 'Seleccionar fecha',
}: {
  fromName?: string
  toName?: string
  fromLabel?: string
  toLabel?: string
  defaultFrom?: string
  defaultTo?: string
  placeholder?: string
}) {
  const { setParams } = useFilterParams()
  const [from, setFrom] = useState(defaultFrom)
  const [to, setTo] = useState(defaultTo)
  const lastDefaults = useRef({ from: defaultFrom, to: defaultTo })

  useEffect(() => {
    if (defaultFrom !== lastDefaults.current.from) {
      lastDefaults.current.from = defaultFrom
      setFrom(defaultFrom)
    }
    if (defaultTo !== lastDefaults.current.to) {
      lastDefaults.current.to = defaultTo
      setTo(defaultTo)
    }
  }, [defaultFrom, defaultTo])

  function updateRange(nextFrom: string, nextTo: string) {
    if (!nextFrom || !nextTo) return
    setParams({ [fromName]: nextFrom, [toName]: nextTo })
  }

  return (
    <>
      <DatePicker
        name={fromName}
        label={fromLabel}
        placeholder={placeholder}
        value={from}
        onValueChange={(next) => {
          setFrom(next)
          updateRange(next, to)
        }}
        className="mt-0 w-auto min-w-40"
        containerClassName="w-auto shrink-0"
      />
      <DatePicker
        name={toName}
        label={toLabel}
        placeholder={placeholder}
        value={to}
        onValueChange={(next) => {
          setTo(next)
          updateRange(from, next)
        }}
        className="mt-0 w-auto min-w-40"
        containerClassName="w-auto shrink-0"
      />
    </>
  )
}
