export interface TabItem {
  key: string
  label: string
  count?: number
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: TabItem[]
  active: string
  onChange: (key: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-line">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`relative flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors ${
            active === tab.key ? 'text-forest' : 'text-muted hover:text-ink'
          }`}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className="rounded-full bg-[#ECE9DF] px-1.5 py-0.5 text-xs font-mono">{tab.count}</span>
          )}
          {active === tab.key && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-forest" />}
        </button>
      ))}
    </div>
  )
}
