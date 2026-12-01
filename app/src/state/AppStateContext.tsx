import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type {
  Obligation,
  MaintenanceRequest,
  Charge,
  Message,
  Lease,
  Role,
  ClauseRef,
  MaintenanceCategory,
  RequestDecision,
} from '../types'
import {
  initialObligations,
  initialMaintenanceRequests,
  initialCharges,
  initialMessages,
  leases as seedLeases,
  DEMO_TENANT_ID,
} from '../data'

const STORAGE_KEY = 'leasekeeper_prototype_v1'

interface Snapshot {
  obligations: Obligation[]
  maintenanceRequests: MaintenanceRequest[]
  charges: Charge[]
  messages: Message[]
  leases: Lease[]
  role: Role
  currentTenantId: string
  propertyFilter: string
}

function freshSnapshot(): Snapshot {
  return {
    obligations: structuredClone(initialObligations),
    maintenanceRequests: structuredClone(initialMaintenanceRequests),
    charges: structuredClone(initialCharges),
    messages: structuredClone(initialMessages),
    leases: structuredClone(seedLeases),
    role: 'manager',
    currentTenantId: DEMO_TENANT_ID,
    propertyFilter: 'all',
  }
}

function loadSnapshot(): Snapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshSnapshot()
    const parsed = JSON.parse(raw) as Partial<Snapshot>
    const fresh = freshSnapshot()
    return {
      obligations: parsed.obligations ?? fresh.obligations,
      maintenanceRequests: parsed.maintenanceRequests ?? fresh.maintenanceRequests,
      charges: parsed.charges ?? fresh.charges,
      messages: parsed.messages ?? fresh.messages,
      leases: parsed.leases ?? fresh.leases,
      role: parsed.role ?? fresh.role,
      currentTenantId: parsed.currentTenantId ?? fresh.currentTenantId,
      propertyFilter: parsed.propertyFilter ?? fresh.propertyFilter,
    }
  } catch {
    return freshSnapshot()
  }
}

/** Maps a maintenance category to the "who fixes what" system label used in lease data. */
const CATEGORY_TO_SYSTEM: Record<MaintenanceCategory, string> = {
  HVAC: 'HVAC repair',
  Plumbing: 'Plumbing',
  Electrical: 'Electrical',
  Roofing: 'Roof',
  Landscaping: 'Parking lot',
  General: 'Structure',
}

export interface NewRequestInput {
  tenantId: string
  propertyId: string
  leaseId: string
  category: MaintenanceCategory
  description: string
  urgency: 'Low' | 'Medium' | 'High'
  accessTime: string
}

export interface ToastAction {
  id: number
  message: string
  undo?: () => void
}

interface AppStateValue {
  role: Role
  setRole: (role: Role) => void
  currentTenantId: string
  propertyFilter: string
  setPropertyFilter: (id: string) => void

  obligations: Obligation[]
  maintenanceRequests: MaintenanceRequest[]
  charges: Charge[]
  messages: Message[]
  leases: Lease[]

  getLeaseById: (id: string) => Lease | undefined
  getLeaseForTenant: (tenantId: string) => Lease | undefined

  confirmObligation: (id: string) => void
  sendReminder: (id: string) => void
  uploadInsuranceProof: (obligationId: string, fileName: string) => void
  approveObligation: (id: string) => void
  requestCorrection: (id: string, note: string) => void
  closeObligation: (id: string) => void

  /** Decide an instant landlord/tenant answer for a category, citing the governing clause. */
  resolveResponsibility: (leaseId: string, category: MaintenanceCategory) => { decision: RequestDecision; clause: ClauseRef }
  submitMaintenanceRequest: (input: NewRequestInput) => MaintenanceRequest
  decideRequest: (id: string, decision: RequestDecision) => void
  assignVendor: (id: string, vendorId: string) => void
  updateRequestStatus: (id: string, status: MaintenanceRequest['status']) => void
  addRequestNote: (id: string, author: string, text: string) => void

  payCharge: (tenantId: string) => void
  sendMessage: (tenantId: string, from: 'tenant' | 'manager', text: string) => void
  addLease: (lease: Lease, derivedObligations: Obligation[]) => void

  resetDemo: () => void

  toasts: ToastAction[]
  pushToast: (message: string, undo?: () => void) => void
  dismissToast: (id: number) => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

const COI_SPECIAL_RESULTS: Record<string, Obligation['coiCheck']> = {
  'ob-juniper-coi': [
    { label: 'General liability $2M per occurrence', result: 'pass' },
    { label: 'Landlord named as additional insured', result: 'fail' },
    { label: 'Expiration after lease year end', result: 'pass' },
  ],
}

function defaultCoiCheck(): Obligation['coiCheck'] {
  return [
    { label: 'General liability meets lease minimum', result: 'pass' },
    { label: 'Landlord named as additional insured', result: 'pass' },
    { label: 'Expiration after lease year end', result: 'pass' },
  ]
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadSnapshot, [])
  const [role, setRole] = useState<Role>(initial.role)
  const [currentTenantId] = useState(initial.currentTenantId)
  const [propertyFilter, setPropertyFilter] = useState(initial.propertyFilter)
  const [obligations, setObligations] = useState<Obligation[]>(initial.obligations)
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>(initial.maintenanceRequests)
  const [charges, setCharges] = useState<Charge[]>(initial.charges)
  const [messages, setMessages] = useState<Message[]>(initial.messages)
  const [leases, setLeases] = useState<Lease[]>(initial.leases)
  const [toasts, setToasts] = useState<ToastAction[]>([])
  const toastId = useRef(0)

  useEffect(() => {
    try {
      const snapshot: Snapshot = { role, currentTenantId, propertyFilter, obligations, maintenanceRequests, charges, messages, leases }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    } catch {
      // storage unavailable (private mode, quota) — demo still works for this session
    }
  }, [role, currentTenantId, propertyFilter, obligations, maintenanceRequests, charges, messages, leases])

  const pushToast = useCallback((message: string, undo?: () => void) => {
    const id = ++toastId.current
    setToasts((t) => [...t, { id, message, undo }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000)
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const getLeaseById = useCallback((id: string) => leases.find((l) => l.id === id), [leases])
  const getLeaseForTenant = useCallback((tenantId: string) => leases.find((l) => l.tenantId === tenantId), [leases])

  const confirmObligation = useCallback(
    (id: string) => {
      let prev: Obligation | undefined
      setObligations((obs) =>
        obs.map((o) => {
          if (o.id !== id || o.status !== 'Flagged') return o
          prev = o
          return { ...o, status: 'Confirmed' }
        }),
      )
      pushToast('Requirement confirmed', () => {
        if (prev) setObligations((obs) => obs.map((o) => (o.id === id ? prev! : o)))
      })
    },
    [pushToast],
  )

  const sendReminder = useCallback(
    (id: string) => {
      let prev: Obligation | undefined
      setObligations((obs) =>
        obs.map((o) => {
          if (o.id !== id) return o
          prev = o
          return { ...o, status: 'Tenant notified' }
        }),
      )
      pushToast('Reminder sent', () => {
        if (prev) setObligations((obs) => obs.map((o) => (o.id === id ? prev! : o)))
      })
    },
    [pushToast],
  )

  const uploadInsuranceProof = useCallback((obligationId: string, fileName: string) => {
    setObligations((obs) =>
      obs.map((o) =>
        o.id === obligationId
          ? { ...o, status: 'Proof uploaded', uploadedFileName: fileName, coiCheck: COI_SPECIAL_RESULTS[o.id] ?? defaultCoiCheck() }
          : o,
      ),
    )
  }, [])

  const approveObligation = useCallback(
    (id: string) => {
      let prev: Obligation | undefined
      setObligations((obs) =>
        obs.map((o) => {
          if (o.id !== id) return o
          prev = o
          return { ...o, status: 'Closed' }
        }),
      )
      pushToast('Obligation closed', () => {
        if (prev) setObligations((obs) => obs.map((o) => (o.id === id ? prev! : o)))
      })
    },
    [pushToast],
  )

  const requestCorrection = useCallback(
    (id: string, note: string) => {
      setObligations((obs) =>
        obs.map((o) => (o.id === id ? { ...o, status: 'Tenant notified', uploadedFileName: undefined } : o)),
      )
      const ob = obligations.find((o) => o.id === id)
      if (ob) {
        setMessages((m) => [
          ...m,
          { id: `msg-${Date.now()}`, tenantId: ob.tenantId, from: 'manager', text: note, date: 'Just now' },
        ])
      }
      pushToast('Correction requested from tenant')
    },
    [obligations, pushToast],
  )

  const closeObligation = useCallback(
    (id: string) => {
      setObligations((obs) => obs.map((o) => (o.id === id ? { ...o, status: 'Closed' } : o)))
      pushToast('Obligation closed')
    },
    [pushToast],
  )

  const resolveResponsibility = useCallback(
    (leaseId: string, category: MaintenanceCategory): { decision: RequestDecision; clause: ClauseRef } => {
      const lease = leases.find((l) => l.id === leaseId)
      const system = CATEGORY_TO_SYSTEM[category]
      const entry = lease?.whoFixesWhat.find((w) => w.system === system)
      if (!entry) {
        return {
          decision: 'Needs review',
          clause: { section: '—', text: 'This category is not clearly addressed in the lease’s maintenance section. A manager should review the full lease text before deciding.' },
        }
      }
      const decision: RequestDecision = entry.responsible === 'Tenant' ? 'Tenant' : entry.responsible === 'Landlord' ? 'Landlord' : 'Needs review'
      return { decision, clause: entry.clause }
    },
    [leases],
  )

  const submitMaintenanceRequest = useCallback(
    (input: NewRequestInput): MaintenanceRequest => {
      const { decision, clause } = resolveResponsibility(input.leaseId, input.category)
      const request: MaintenanceRequest = {
        id: `req-${Date.now()}`,
        tenantId: input.tenantId,
        propertyId: input.propertyId,
        leaseId: input.leaseId,
        category: input.category,
        description: input.description,
        urgency: input.urgency,
        accessTime: input.accessTime,
        status: decision === 'Needs review' ? 'Needs decision' : 'New',
        decision,
        clause,
        notes: [],
        createdDate: '2027-01-12',
      }
      setMaintenanceRequests((reqs) => [request, ...reqs])
      return request
    },
    [resolveResponsibility],
  )

  const decideRequest = useCallback((id: string, decision: RequestDecision) => {
    setMaintenanceRequests((reqs) => reqs.map((r) => (r.id === id ? { ...r, decision, status: 'Needs decision' as const } : r)))
  }, [])

  const assignVendor = useCallback(
    (id: string, vendorId: string) => {
      setMaintenanceRequests((reqs) => reqs.map((r) => (r.id === id ? { ...r, vendorId, status: 'Assigned' } : r)))
      pushToast('Vendor assigned')
    },
    [pushToast],
  )

  const updateRequestStatus = useCallback((id: string, status: MaintenanceRequest['status']) => {
    setMaintenanceRequests((reqs) => reqs.map((r) => (r.id === id ? { ...r, status } : r)))
  }, [])

  const addRequestNote = useCallback((id: string, author: string, text: string) => {
    setMaintenanceRequests((reqs) =>
      reqs.map((r) => (r.id === id ? { ...r, notes: [...r.notes, { author, text, date: 'Just now' }] } : r)),
    )
  }, [])

  const payCharge = useCallback(
    (tenantId: string) => {
      setCharges((cs) => cs.map((c) => (c.tenantId === tenantId ? { ...c, status: 'Paid', paidAmount: c.total } : c)))
      pushToast('Payment confirmed')
    },
    [pushToast],
  )

  const sendMessage = useCallback((tenantId: string, from: 'tenant' | 'manager', text: string) => {
    setMessages((m) => [...m, { id: `msg-${Date.now()}`, tenantId, from, text, date: 'Just now' }])
  }, [])

  const addLease = useCallback(
    (lease: Lease, derivedObligations: Obligation[]) => {
      setLeases((ls) => [...ls, lease])
      setObligations((obs) => [...derivedObligations, ...obs])
      pushToast('Lease saved')
    },
    [pushToast],
  )

  const resetDemo = useCallback(() => {
    const fresh = freshSnapshot()
    setObligations(fresh.obligations)
    setMaintenanceRequests(fresh.maintenanceRequests)
    setCharges(fresh.charges)
    setMessages(fresh.messages)
    setLeases(fresh.leases)
    setPropertyFilter(fresh.propertyFilter)
    pushToast('Demo data reset')
  }, [pushToast])

  const value: AppStateValue = {
    role,
    setRole,
    currentTenantId,
    propertyFilter,
    setPropertyFilter,
    obligations,
    maintenanceRequests,
    charges,
    messages,
    leases,
    getLeaseById,
    getLeaseForTenant,
    confirmObligation,
    sendReminder,
    uploadInsuranceProof,
    approveObligation,
    requestCorrection,
    closeObligation,
    resolveResponsibility,
    submitMaintenanceRequest,
    decideRequest,
    assignVendor,
    updateRequestStatus,
    addRequestNote,
    payCharge,
    sendMessage,
    addLease,
    resetDemo,
    toasts,
    pushToast,
    dismissToast,
  }

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}
