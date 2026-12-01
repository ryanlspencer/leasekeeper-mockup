import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'

export function TableScroll({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto rounded-card border border-line bg-surface">{children}</div>
}

export function Table(props: HTMLAttributes<HTMLTableElement>) {
  return <table className="w-full min-w-[640px] border-collapse text-sm" {...props} />
}

export function Th({ className = '', ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={`whitespace-nowrap border-b border-line px-4 py-2.5 text-left font-mono text-xs uppercase tracking-wide text-muted ${className}`}
      {...rest}
    />
  )
}

export function Td({ className = '', ...rest }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={`whitespace-nowrap border-b border-line px-4 py-3 align-middle ${className}`} {...rest} />
}

export function Tr({ className = '', ...rest }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={`hover:bg-paper/60 ${className}`} {...rest} />
}
