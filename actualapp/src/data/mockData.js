// ---------------------------------------------------------------------------
// Mock data seed for QueueSmart (A2 — no backend).
// createSeed() returns a fresh deep copy so the app can be reset to a known
// demo state. In A3 these seeds are replaced by API responses.
// ---------------------------------------------------------------------------

const minsAgo = (m) => new Date(Date.now() - m * 60_000).toISOString()
const daysAgo = (d) => new Date(Date.now() - d * 86_400_000).toISOString()

let seq = 1
const id = (p) => `${p}-${seq++}`

export function createSeed() {
  seq = 1

  // --- Accounts ------------------------------------------------------------
  // Two demo logins are surfaced on the sign-in screen.
  const users = [
    { id: 'u-you',   name: 'Alex Rivera',  email: 'user@queuesmart.app',  password: 'user1234', role: 'user' },
    { id: 'u-admin', name: 'Dana Osei',    email: 'admin@queuesmart.app', password: 'admin1234', role: 'admin' },
    { id: 'u-priya', name: 'Priya Nair',   email: 'priya@school.edu',     password: 'seed', role: 'user' },
    { id: 'u-marcus',name: 'Marcus Lee',   email: 'marcus@school.edu',    password: 'seed', role: 'user' },
    { id: 'u-sofia', name: 'Sofia Duarte', email: 'sofia@school.edu',     password: 'seed', role: 'user' },
    { id: 'u-jamal', name: 'Jamal Bright', email: 'jamal@school.edu',     password: 'seed', role: 'user' },
    { id: 'u-chen',  name: 'Chen Wei',     email: 'chen@school.edu',      password: 'seed', role: 'user' },
    { id: 'u-nadia', name: 'Nadia Khan',   email: 'nadia@school.edu',     password: 'seed', role: 'user' },
  ]

  // --- Services ------------------------------------------------------------
  const services = [
    { id: 's-adv',    name: 'Academic Advising',    description: 'Plan your courses, degree audit, and semester registration with an advisor.', duration: 15, priority: 'medium', isOpen: true,  icon: 'compass' },
    { id: 's-fin',    name: 'Financial Aid Office', description: 'Questions about scholarships, disbursements, and aid packages.',              duration: 12, priority: 'high',   isOpen: true,  icon: 'wallet' },
    { id: 's-it',     name: 'IT Help Desk',         description: 'Account resets, Wi-Fi, laptops, and software support for students.',           duration: 8,  priority: 'low',    isOpen: true,  icon: 'laptop' },
    { id: 's-lib',    name: 'Library Research Help',description: 'One-on-one help finding sources and using research databases.',               duration: 10, priority: 'low',    isOpen: true,  icon: 'book' },
    { id: 's-health', name: 'Student Health Clinic',description: 'Walk-in visits with a campus nurse or clinician.',                            duration: 25, priority: 'high',   isOpen: true,  icon: 'health' },
    { id: 's-reg',    name: 'Registrar Services',   description: 'Transcripts, enrollment verification, and records requests.',                 duration: 20, priority: 'medium', isOpen: false, icon: 'stamp' },
  ]

  // --- Live queue entries --------------------------------------------------
  // Array order == queue order (admins can reorder). status drives the
  // state machine: serving -> almost -> waiting are "active".
  const entries = [
    // Financial Aid — the demo user (u-you) is 3rd in line here
    { id: id('e'), serviceId: 's-fin', userId: 'u-marcus', userName: 'Marcus Lee',  priority: 'high',   status: 'serving', joinedAt: minsAgo(22) },
    { id: id('e'), serviceId: 's-fin', userId: 'u-priya',  userName: 'Priya Nair',  priority: 'high',   status: 'almost',  joinedAt: minsAgo(18) },
    { id: id('e'), serviceId: 's-fin', userId: 'u-you',    userName: 'Alex Rivera', priority: 'medium', status: 'waiting', joinedAt: minsAgo(9)  },
    { id: id('e'), serviceId: 's-fin', userId: 'u-sofia',  userName: 'Sofia Duarte',priority: 'medium', status: 'waiting', joinedAt: minsAgo(6)  },
    { id: id('e'), serviceId: 's-fin', userId: 'u-jamal',  userName: 'Jamal Bright',priority: 'low',    status: 'waiting', joinedAt: minsAgo(3)  },

    // Academic Advising
    { id: id('e'), serviceId: 's-adv', userId: 'u-chen',   userName: 'Chen Wei',    priority: 'medium', status: 'serving', joinedAt: minsAgo(14) },
    { id: id('e'), serviceId: 's-adv', userId: 'u-nadia',  userName: 'Nadia Khan',  priority: 'medium', status: 'waiting', joinedAt: minsAgo(5)  },

    // IT Help Desk
    { id: id('e'), serviceId: 's-it',  userId: 'u-sofia',  userName: 'Sofia Duarte',priority: 'low',    status: 'almost',  joinedAt: minsAgo(11) },
    { id: id('e'), serviceId: 's-it',  userId: 'u-jamal',  userName: 'Jamal Bright',priority: 'low',    status: 'waiting', joinedAt: minsAgo(7)  },

    // Student Health Clinic
    { id: id('e'), serviceId: 's-health', userId: 'u-nadia', userName: 'Nadia Khan',priority: 'high',   status: 'waiting', joinedAt: minsAgo(4)  },
  ]

  // --- Notifications (per-user; role:'admin' = all admins) -----------------
  const notifications = [
    { id: id('n'), userId: 'u-you', type: 'info',    title: 'You joined a queue', message: 'You are in line for Financial Aid Office.', createdAt: minsAgo(9), read: false },
    { id: id('n'), userId: 'u-you', type: 'info',    title: 'Position update',    message: 'You moved up to position 3 for Financial Aid Office.', createdAt: minsAgo(4), read: false },
    { id: id('n'), userId: 'u-you', type: 'success', title: 'Visit complete',     message: 'Your Library Research Help session was marked served.', createdAt: daysAgo(2), read: true },
    { id: id('n'), role: 'admin',   type: 'warn',    title: 'Queue filling up',   message: 'Financial Aid Office now has 5 people waiting.', createdAt: minsAgo(3), read: false },
    { id: id('n'), role: 'admin',   type: 'info',    title: 'Service closed',     message: 'Registrar Services was closed for the day.', createdAt: minsAgo(40), read: true },
  ]

  // --- Past queue history --------------------------------------------------
  const history = [
    { id: id('h'), userId: 'u-you', serviceName: 'Library Research Help', date: daysAgo(2),  outcome: 'served', waitedMin: 14 },
    { id: id('h'), userId: 'u-you', serviceName: 'IT Help Desk',          date: daysAgo(5),  outcome: 'served', waitedMin: 9  },
    { id: id('h'), userId: 'u-you', serviceName: 'Academic Advising',     date: daysAgo(9),  outcome: 'left',   waitedMin: 22 },
    { id: id('h'), userId: 'u-you', serviceName: 'Financial Aid Office',  date: daysAgo(16), outcome: 'served', waitedMin: 31 },
    { id: id('h'), userId: 'u-you', serviceName: 'Student Health Clinic', date: daysAgo(24), outcome: 'noshow', waitedMin: 0  },
  ]

  return { users, services, entries, notifications, history }
}
