/**
 * Guided demo scripts for LeaseKeeper's "walk me through it" mode.
 *
 * Each story is a short, narrated tour across the real app routes. The
 * narrated overlay (see src/components/GuidedDemo.tsx) is a simplification
 * of a fully tooltip-anchored walkthrough: because the manager app and
 * tenant portal are being built by other agents in parallel, we can't
 * reliably target specific DOM elements inside those pages ahead of time.
 * Instead, each step tells the presenter exactly what to look at or click,
 * and "Next" navigates to that step's route so the story still moves the
 * audience through the real product.
 */

export interface GuidedDemoStep {
  /** One-line narration: what the presenter should notice or click next. */
  instruction: string
  /** Route to navigate to when this step becomes active ("Next" was pressed). */
  route?: string
}

export interface GuidedDemoStory {
  id: 1 | 2 | 3
  title: string
  steps: GuidedDemoStep[]
}

export const guidedDemoStories: GuidedDemoStory[] = [
  {
    id: 1,
    title: 'From clause to closed task',
    steps: [
      {
        instruction:
          "When Juniper Dental's lease was read, LeaseKeeper flagged the insurance clause (§8.2) on its own. Open Obligations to see it waiting.",
        route: '/app/obligations',
      },
      {
        instruction:
          'The manager confirms the requirement and due date on the Juniper Dental certificate-of-insurance row — click into it and confirm.',
        route: '/app/obligations',
      },
      {
        instruction:
          "Now switch to Juniper Dental's tenant view. They upload their renewed certificate of insurance from their portal.",
        route: '/tenant/insurance',
      },
      {
        instruction:
          'LeaseKeeper checks the upload against the lease automatically — this certificate is missing the landlord as additional insured.',
        route: '/tenant/insurance',
      },
      {
        instruction:
          'Back in the manager view, request a correction from the tenant, citing the exact clause that was not met.',
        route: '/app/obligations',
      },
      {
        instruction:
          'Once the corrected certificate comes back clean, the manager closes the task — the obligation moves to Closed.',
        route: '/app/obligations',
      },
    ],
  },
  {
    id: 2,
    title: 'Who fixes the HVAC?',
    steps: [
      {
        instruction: 'Juniper Dental submits a maintenance request from their portal: the HVAC unit is out.',
        route: '/tenant/request',
      },
      {
        instruction:
          "LeaseKeeper answers instantly from the lease: HVAC repairs are the landlord's responsibility here (§9.4) — no digging through a 40-page PDF.",
        route: '/tenant/request',
      },
      {
        instruction: 'The request lands in the manager queue, already pre-decided as a landlord responsibility.',
        route: '/app/requests',
      },
      {
        instruction: 'The manager approves the request and assigns Wasatch Mechanical, a trusted HVAC vendor.',
        route: '/app/requests',
      },
      {
        instruction: 'The manager updates the request status to Assigned with a scheduled visit.',
        route: '/app/requests',
      },
      {
        instruction: "Juniper Dental sees the status update and vendor assignment back in their own portal.",
        route: '/tenant/home',
      },
    ],
  },
  {
    id: 3,
    title: 'New lease in 60 seconds',
    steps: [
      {
        instruction: 'Start a new lease: drop in a sample commercial lease PDF to upload.',
        route: '/app/upload',
      },
      {
        instruction: "Watch LeaseKeeper's reading pass pull out dates, rent terms, and maintenance responsibilities.",
        route: '/app/upload',
      },
      {
        instruction:
          'Two terms get flagged for the manager to confirm: the insurance minimum and the renewal notice window.',
        route: '/app/upload',
      },
      {
        instruction:
          'An amendment conflicts with the base lease on the rent-escalation percentage — LeaseKeeper flags the conflict instead of guessing.',
        route: '/app/upload',
      },
      {
        instruction: 'The manager confirms the flagged terms and resolves the amendment conflict.',
        route: '/app/upload',
      },
      {
        instruction: 'New obligations for this lease now appear on Today, ready to work — a full lease, read once.',
        route: '/app/today',
      },
    ],
  },
]

export function getStoryById(id: number): GuidedDemoStory | undefined {
  return guidedDemoStories.find((s) => s.id === id)
}
