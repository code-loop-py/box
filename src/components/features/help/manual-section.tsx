import { AlertTriangleIcon, InfoIcon, LightbulbIcon, HelpCircleIcon } from 'lucide-react'
import type { ManualBlock, ManualCallout, ManualGuide } from '@/content/help-manual'

function CalloutBox({ callout }: { callout: ManualCallout }) {
  const styles =
    callout.tone === 'warning'
      ? 'border-amber-200 bg-amber-50 text-amber-950'
      : callout.tone === 'tip'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
        : 'border-zinc-200 bg-brand-soft text-foreground'

  const Icon =
    callout.tone === 'warning'
      ? AlertTriangleIcon
      : callout.tone === 'tip'
        ? LightbulbIcon
        : InfoIcon

  return (
    <div className={`mt-5 flex gap-3 rounded-xl border p-4 text-sm ${styles}`}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="font-semibold">{callout.title}</p>
        <p className="mt-1 leading-6 opacity-90">{callout.body}</p>
      </div>
    </div>
  )
}

function ManualBlockCard({ block }: { block: ManualBlock }) {
  return (
    <article
      id={block.id}
      className="scroll-mt-24 rounded-2xl border bg-surface p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold tracking-tight">{block.title}</h3>
        {block.route && (
          <span className="rounded-full border bg-brand-soft px-2.5 py-0.5 font-mono text-xs text-muted">
            {block.route}
          </span>
        )}
      </div>

      <p className="mt-2 text-sm leading-6 text-muted">{block.summary}</p>

      {block.steps && block.steps.length > 0 && (
        <ol className="mt-5 space-y-3">
          {block.steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white"
              >
                {index + 1}
              </span>
              <div className="min-w-0 text-sm">
                <p className="font-medium text-foreground">{step.title}</p>
                <p className="mt-0.5 leading-6 text-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {block.rules && block.rules.length > 0 && (
        <div className="mt-5 rounded-xl border bg-background/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Reglas a tener en cuenta
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-foreground">
            {block.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      )}

      {block.callout && <CalloutBox callout={block.callout} />}
    </article>
  )
}

export function ManualSection({
  guide,
  onOpenFaq,
}: {
  guide: ManualGuide
  onOpenFaq: () => void
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside aria-label={`Índice de ${guide.label}`} className="hidden lg:block">
        <div className="sticky top-6 rounded-2xl border bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">En esta guía</p>
          <nav className="mt-3 flex flex-col gap-1">
            {guide.blocks.map((block) => (
              <a
                key={block.id}
                href={`#${block.id}`}
                className="rounded-lg px-2.5 py-2 text-sm text-muted transition-colors hover:bg-brand-soft hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              >
                {block.title}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <div className="space-y-6">
        <div className="rounded-2xl border bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            {guide.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{guide.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{guide.subtitle}</p>
        </div>

        <div className="space-y-5">
          {guide.blocks.map((block) => (
            <ManualBlockCard key={block.id} block={block} />
          ))}
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border bg-surface p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <HelpCircleIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
            <div>
              <p className="text-sm font-semibold">¿Seguís con dudas?</p>
              <p className="mt-1 text-sm text-muted">
                Buscá respuestas rápidas y soluciones a mensajes frecuentes en la sección de
                preguntas frecuentes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFaq}
            className="shrink-0 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            Ver preguntas frecuentes
          </button>
        </div>
      </div>
    </div>
  )
}
