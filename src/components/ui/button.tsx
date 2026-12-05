import { cn } from '@/lib/utils'

type ButtonProps = React.ComponentProps<'button'> & {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        {
          'bg-brand text-white hover:bg-zinc-800': variant === 'default',
          'bg-brand-soft text-foreground hover:bg-zinc-200': variant === 'secondary',
          'bg-[#fff1ee] text-[#b42318] hover:bg-[#ffe6e1]': variant === 'destructive',
          'border bg-surface hover:bg-brand-soft': variant === 'outline',
          'hover:bg-brand-soft': variant === 'ghost',
          'text-brand underline-offset-4 hover:underline': variant === 'link',
        },
        {
          'h-9 px-4 py-2': size === 'default',
          'h-8 rounded-md px-3 text-xs': size === 'sm',
          'h-10 rounded-md px-6': size === 'lg',
          'size-9': size === 'icon',
        },
        className,
      )}
      {...props}
    />
  )
}

export { Button }
