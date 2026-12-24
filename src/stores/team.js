import { ref, watch } from 'vue'

const STORAGE_KEY = 'restoadmin-team-members'

const initialTeam = [
  { id: 1, name: 'Elena Vance', email: 'elena@grandcentral.test', role: 'Admin', shift: 'Morning', active: true },
  { id: 2, name: 'Marcus Sterling', email: 'marcus@grandcentral.test', role: 'Manager', shift: 'Evening', active: true },
  { id: 3, name: 'Nina Patel', email: 'nina@grandcentral.test', role: 'Cashier', shift: 'Morning', active: true },
  { id: 4, name: "Liam O'Connor", email: 'liam@grandcentral.test', role: 'Waiter', shift: 'Evening', active: true },
  { id: 5, name: 'Sophia Chen', email: 'sophia@grandcentral.test', role: 'Waiter', shift: 'Night', active: false },
  { id: 6, name: 'David Miller', email: 'david@grandcentral.test', role: 'Waiter', shift: 'Night', active: true },
]
const validRoles = ['Admin', 'Manager', 'Cashier', 'Waiter']
const validShifts = ['Morning', 'Evening', 'Night']

function normalizeMember(member, index) {
  if (!member || typeof member !== 'object') return null
  const savedRole = String(member.role || '').trim().toLowerCase()
  const role = savedRole === 'admin' || savedRole === 'administrator' ? 'Admin'
    : validRoles.find(option => option.toLowerCase() === savedRole) || 'Waiter'
  const savedShift = String(member.shift || '').trim().toLowerCase()
  const shift = validShifts.find(option => option.toLowerCase() === savedShift) || 'Evening'
  return { ...member, id: member.id ?? index + 1, role, shift, active: Boolean(member.active) }
}

function loadTeam() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved)) return saved.map(normalizeMember).filter(Boolean)
  } catch { /* Fall back to the bundled team when browser storage is unreadable. */ }
  return structuredClone(initialTeam)
}

export const teamMembers = ref(loadTeam())

watch(teamMembers, value => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}, { deep: true })
