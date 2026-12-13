'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { CheckIcon, ChevronDownIcon, LoaderCircleIcon, SearchIcon, XIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type AsyncSelectOption = {
  value: string
  label: string
  description?: string
}

type LoadOptions = (query: string) => Promise<AsyncSelectOption[]>

type BaseProps = {
  value: string
  onValueChange: (value: string) => void
  /** Carga remota de opciones según el término buscado. */
  loadOptions?: LoadOptions
  /** Opciones estáticas (se filtran localmente por el término buscado). */
  options?: AsyncSelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  loadingMessage?: string
  /** Label shown for the selected value when it is not in the loaded options. */
  selectedLabel?: string
  disabled?: boolean
  clearable?: boolean
  clearLabel?: string
  className?: string
  triggerClassName?: string
  /** Accessible name for the trigger. */
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-required'?: boolean
  id?: string
  name?: string
  required?: boolean
}

function filterStaticOptions(options: AsyncSelectOption[], query: string) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return options
  return options.filter((option) => {
    const haystack = `${option.label} ${option.description ?? ''}`.toLowerCase()
    return haystack.includes(normalized)
  })
}

export function AsyncSelect({
  value,
  onValueChange,
  loadOptions,
  options: staticOptions,
  placeholder = 'Seleccionar...',
  searchPlaceholder = 'Buscar...',
  emptyMessage = 'No se encontraron resultados.',
  loadingMessage = 'Buscando...',
  selectedLabel,
  disabled,
  clearable,
  clearLabel = 'Limpiar selección',
  className,
  triggerClassName,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  id,
  name,
  required,
}: BaseProps) {
  const internalId = useId()
  const triggerId = id ?? internalId
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<AsyncSelectOption[]>(staticOptions ?? [])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const requestRef = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const loadOptionsRef = useRef(loadOptions)
  const staticOptionsRef = useRef(staticOptions)

  useEffect(() => {
    loadOptionsRef.current = loadOptions
  })

  useEffect(() => {
    staticOptionsRef.current = staticOptions
  }, [staticOptions])

  const fetchOptions = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const loader = loadOptionsRef.current
    if (!loader) {
      setOptions(filterStaticOptions(staticOptionsRef.current ?? [], q))
      setLoading(false)
      setLoadError(false)
      return
    }

    const requestId = ++requestRef.current
    setLoading(true)
    setLoadError(false)
    debounceRef.current = setTimeout(async () => {
      try {
        const result = await loader(q)
        if (requestRef.current !== requestId) return
        setOptions(result)
      } catch {
        if (requestRef.current !== requestId) return
        setOptions([])
        setLoadError(true)
      } finally {
        if (requestRef.current === requestId) setLoading(false)
      }
    }, 250)
  }, [])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setQuery('')
      fetchOptions('')
      // Focus the search input after popover opens.
      requestAnimationFrame(() => inputRef.current?.focus())
    } else {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      requestRef.current++
      setLoading(false)
    }
  }

  function handleQueryChange(next: string) {
    setQuery(next)
    fetchOptions(next)
  }

  function handleSelect(next: string) {
    const picked = options.find((option) => option.value === next)
    if (picked) setCachedLabel(picked.label)
    onValueChange(next)
    setOpen(false)
  }

  const selectedOption = options.find((option) => option.value === value)
  const [cachedLabel, setCachedLabel] = useState(selectedLabel ?? '')

  useEffect(() => {
    if (selectedOption) setCachedLabel(selectedOption.label)
  }, [selectedOption])

  useEffect(() => {
    if (!value) setCachedLabel('')
    else if (selectedLabel) setCachedLabel(selectedLabel)
  }, [value, selectedLabel])

  const displayLabel = selectedOption?.label ?? (value ? cachedLabel || selectedLabel || value : '')

  return (
    <div className={cn('block', className)}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild disabled={disabled}>
          <button
            id={triggerId}
            type="button"
            role="combobox"
            aria-label={ariaLabel}
            aria-expanded={open}
            aria-controls={listId}
            aria-haspopup="listbox"
            aria-invalid={ariaInvalid}
            aria-required={ariaRequired}
            disabled={disabled}
            className={cn(
              'flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-sm whitespace-nowrap outline-none transition-colors',
              'focus-visible:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-200',
              'disabled:cursor-not-allowed disabled:opacity-50',
              'aria-invalid:border-red-500',
              !displayLabel && 'text-muted',
              triggerClassName,
            )}
          >
            <span className="truncate">{displayLabel || placeholder}</span>
            <span className="flex shrink-0 items-center gap-1">
              {clearable && value && !disabled && (
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={clearLabel}
                  className="rounded p-0.5 text-muted hover:text-foreground"
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    onValueChange('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.stopPropagation()
                      onValueChange('')
                    }
                  }}
                >
                  <XIcon className="size-3.5" />
                </span>
              )}
              <ChevronDownIcon className="size-4 opacity-50" />
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-[16rem] p-0"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            inputRef.current?.focus()
          }}
        >
          <div className="border-b p-2">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 w-full rounded-md border bg-white py-2 pr-3 pl-8 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
              />
            </div>
          </div>
          <div id={listId} role="listbox" aria-label={ariaLabel} className="max-h-60 overflow-y-auto p-1">
            {loading && options.length === 0 ? (
              <div className="flex items-center gap-2 px-2 py-3 text-sm text-muted">
                <LoaderCircleIcon className="size-4 animate-spin" />
                <span>{loadingMessage}</span>
              </div>
            ) : loadError ? (
              <p className="px-2 py-3 text-sm text-red-700">No se pudo cargar la lista.</p>
            ) : options.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted">{emptyMessage}</p>
            ) : (
              options.map((option) => {
                const selected = option.value === value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      'flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none',
                      'hover:bg-brand-soft focus-visible:bg-brand-soft',
                      selected && 'bg-brand-soft/60',
                    )}
                  >
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                      {selected && <CheckIcon className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate">{option.label}</span>
                      {option.description && (
                        <span className="block truncate text-xs text-muted">{option.description}</span>
                      )}
                    </span>
                  </button>
                )
              })
            )}
            {loading && options.length > 0 && (
              <div className="flex items-center gap-2 px-2 py-2 text-xs text-muted">
                <LoaderCircleIcon className="size-3.5 animate-spin" />
                <span>Actualizando...</span>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}

/**
 * AsyncSelect con etiqueta y error, compatible con `FormData` mediante un input oculto.
 * Misma API visual que `SelectField` para formularios.
 */
export function AsyncSelectField({
  label,
  name,
  value,
  onValueChange,
  loadOptions,
  options,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  selectedLabel,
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
  loadOptions?: LoadOptions
  options?: AsyncSelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  selectedLabel?: string
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  triggerClassName?: string
}) {
  const id = useId()

  return (
    <div className={cn('block text-sm font-medium', className)}>
      <label htmlFor={id}>{label}</label>
      <AsyncSelect
        id={id}
        name={name}
        value={value}
        onValueChange={onValueChange}
        loadOptions={loadOptions}
        options={options}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        emptyMessage={emptyMessage}
        selectedLabel={selectedLabel}
        disabled={disabled}
        required={required}
        aria-label={label}
        aria-invalid={Boolean(error)}
        aria-required={required}
        triggerClassName={cn('mt-2 w-full', triggerClassName)}
      />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </div>
  )
}
