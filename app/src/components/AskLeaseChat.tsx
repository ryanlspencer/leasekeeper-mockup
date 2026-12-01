import { useState } from 'react'
import { MessageCircleQuestion, Sparkles } from 'lucide-react'
import { Card, ClauseChip } from './ui'
import type { Lease } from '../types'
import { ASK_LEASE_QUESTIONS, answerLeaseQuestion } from '../lib/askLease'
import { useTypewriter } from '../lib/typewriter'
import type { ClauseRef } from '../types'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  clause?: ClauseRef
}

export function AskLeaseChat({ lease, onCiteClause }: { lease: Lease; onCiteClause?: (section: string) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const askedIds = new Set(messages.filter((m) => m.role === 'user').map((m) => m.id))

  function ask(id: string, question: string) {
    const answer = answerLeaseQuestion(lease, id)
    setMessages((m) => [
      ...m,
      { id: `${id}-q-${m.length}`, role: 'user', text: question },
      answer
        ? { id: `${id}-a-${m.length}`, role: 'assistant', text: answer.text, clause: answer.clause }
        : {
            id: `${id}-a-${m.length}`,
            role: 'assistant',
            text: "This lease doesn't clearly address that — a manager should review the full text before answering.",
          },
    ])
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {ASK_LEASE_QUESTIONS.map((q) => (
          <button
            key={q.id}
            onClick={() => ask(q.id, q.question)}
            disabled={askedIds.has(q.id)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-forest-2 disabled:cursor-default disabled:opacity-40"
          >
            {q.question}
          </button>
        ))}
      </div>

      {messages.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 p-8 text-center text-muted">
          <MessageCircleQuestion size={24} />
          <p className="text-sm">Pick a question above to ask this lease.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="self-end rounded-card rounded-br-sm bg-forest px-3.5 py-2 text-sm text-cream">
                {m.text}
              </div>
            ) : (
              <AssistantBubble key={m.id} text={m.text} clause={m.clause} onCiteClause={onCiteClause} />
            ),
          )}
        </div>
      )}
    </div>
  )
}

function AssistantBubble({
  text,
  clause,
  onCiteClause,
}: {
  text: string
  clause?: ClauseRef
  onCiteClause?: (section: string) => void
}) {
  const { displayed } = useTypewriter(text)
  return (
    <div className="flex max-w-[90%] flex-col gap-2 self-start rounded-card rounded-bl-sm border border-line bg-surface px-3.5 py-2.5">
      <div className="flex items-start gap-2">
        <Sparkles size={14} className="mt-0.5 shrink-0 text-forest-2" />
        <p className="text-sm text-ink">{displayed}</p>
      </div>
      {clause && displayed.length === text.length && (
        <ClauseChip clause={clause} onClick={onCiteClause ? () => onCiteClause(clause.section) : undefined} />
      )}
    </div>
  )
}
