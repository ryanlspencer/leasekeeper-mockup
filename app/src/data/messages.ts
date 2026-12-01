import type { Message } from '../types'

export const initialMessages: Message[] = [
  {
    id: 'msg-1',
    tenantId: 't-juniper-dental',
    from: 'manager',
    text: "Hi Dr. Patel, just a heads up that your certificate of insurance is past due for renewal — could you send an updated one when you get a chance?",
    date: 'Jan 6',
  },
  {
    id: 'msg-2',
    tenantId: 't-juniper-dental',
    from: 'tenant',
    text: "Thanks for the reminder, following up with our broker this week and will send it over as soon as it's ready.",
    date: 'Jan 7',
  },
  {
    id: 'msg-3',
    tenantId: 't-juniper-dental',
    from: 'manager',
    text: "Sounds good. Also, sorry to hear about the HVAC trouble in the exam rooms — we've got it in the queue and are looking at vendors now.",
    date: 'Jan 11',
  },
]
