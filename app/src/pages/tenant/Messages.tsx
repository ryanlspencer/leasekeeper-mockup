import { useState } from 'react'
import { Send } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { DEMO_TENANT_ID, MANAGER_NAME, COMPANY_NAME } from '../../data'
import { Button, EmptyState } from '../../components/ui'

export default function TenantMessages() {
  const { messages, sendMessage } = useAppState()
  const [draft, setDraft] = useState('')

  const thread = messages.filter((m) => m.tenantId === DEMO_TENANT_ID)

  function handleSend() {
    if (!draft.trim()) return
    sendMessage(DEMO_TENANT_ID, 'tenant', draft.trim())
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Messages</h1>
        <p className="mt-1 text-sm text-muted">
          {MANAGER_NAME} &middot; {COMPANY_NAME}
        </p>
      </div>

      {thread.length === 0 ? (
        <EmptyState title="No messages yet" description="Send a message to your property manager below." />
      ) : (
        <div className="flex flex-col gap-3">
          {thread.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col gap-1 ${m.from === 'tenant' ? 'items-end self-end' : 'items-start self-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-card px-3.5 py-2.5 text-sm ${
                  m.from === 'tenant'
                    ? 'rounded-br-sm bg-forest text-cream'
                    : 'rounded-bl-sm border border-line bg-surface text-ink'
                }`}
              >
                {m.text}
              </div>
              <span className="px-1 text-xs text-muted">{m.from === 'tenant' ? 'You' : MANAGER_NAME} &middot; {m.date}</span>
            </div>
          ))}
        </div>
      )}

      <div className="sticky bottom-0 flex items-center gap-2 border-t border-line bg-paper pt-3">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend()
          }}
          placeholder="Write a message…"
          className="h-11 flex-1 rounded-control border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-forest-2 focus:outline-none"
        />
        <Button onClick={handleSend} disabled={!draft.trim()} icon={<Send size={15} />}>
          Send
        </Button>
      </div>
    </div>
  )
}
