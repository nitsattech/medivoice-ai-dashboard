export const day = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export const formatDate = (date: string, weekday = false) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { ...(weekday ? { weekday: 'short' } : {}), day: 'numeric', month: 'short', year: 'numeric' })

export const specialties = ['Cardiology', 'Orthopedics', 'Pediatrics', 'Dermatology', 'Gynecology']
export const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Marathi']
export const categories = ['Multi-Specialty', 'Cardiac Care', 'Orthopedics', 'Dental Care', 'Pediatric Care']
export const plans = [
  ['Starter', '₹9,999', 'Up to 500 AI calls'],
  ['Professional', '₹24,999', 'Up to 2,000 AI calls'],
  ['Enterprise', 'Custom', 'Unlimited calls and SLA'],
]
export const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export type Schedule = { days: { enabled: boolean; first: string; second: string }[]; duration: string; max: string; lunch: string }
const schedule = (): Schedule => ({
  days: week.map((_, i) => ({ enabled: i < 6, first: i === 5 ? '10:00 AM – 01:00 PM' : '09:00 AM – 01:00 PM', second: [0, 2, 4].includes(i) ? '04:00 PM – 07:00 PM' : '' })),
  duration: '20 min', max: '40', lunch: '01:00 PM – 04:00 PM',
})
export type Doctor = { id: number; name: string; role: string; dept: string; slots: number; status: string; schedule: Schedule }
export const makeDoctor = (id: number, name: string, role: string, dept: string, slots = 0, status = 'On Duty'): Doctor => ({ id, name, role, dept, slots, status, schedule: schedule() })
export const seedDoctors = [
  makeDoctor(1, 'Dr. Rajesh Mehta', 'Senior Cardiologist', 'Cardiology', 12),
  makeDoctor(2, 'Dr. Priya Nair', 'Orthopedic Surgeon', 'Orthopedics', 10),
  makeDoctor(3, 'Dr. Arjun Kapoor', 'Pediatrician', 'Pediatrics', 8),
  makeDoctor(4, 'Dr. Sneha Reddy', 'Dermatologist', 'Dermatology', 0, 'On Leave'),
  makeDoctor(5, 'Dr. Neha Joshi', 'Gynecologist', 'Gynecology', 9),
  ...['Vivek Shah', 'Aditi Verma', 'Maya Rao', 'Kiran Sen', 'Dev Khanna', 'Asha Patel', 'Nikhil Singh', 'Riya Joshi', 'Manav Iyer', 'Isha Bose', 'Tara Kale', 'Sanjay Das', 'Diya Roy'].map((name, i) =>
    makeDoctor(i + 6, `Dr. ${name}`, 'Consultant', [...specialties, 'Neurology', 'General Medicine', 'ENT'][i % 8], i === 0 || i > 10 ? 0 : 6 + i % 4, i === 0 ? 'On Leave' : i > 10 ? 'Off Duty' : 'On Duty')),
]
export type Appointment = { id: number; name: string; phone: string; profile: string; doctor: number; date: string; time: string; via: string; status: string }
const people = [
  ['Ananya Sharma', '98450 12374', '34 · Female'], ['Vikram Rao', '90031 56728', '52 · Male'],
  ['Meera Iyer', '87654 20931', '6 · Female (parent: Sunita Iyer)'], ['Rohan Desai', '99872 44107', '29 · Male'],
  ['Kavya Menon', '70123 98560', '41 · Female'], ['Farhan Ali', '98201 77342', '47 · Male'],
  ['Lakshmi Narayan', '94440 83215', '63 · Male'],
  ...['Aarav Patel', 'Nisha Kulkarni', 'Aditya Bose', 'Leela Singh', 'Ravi Bhat', 'Ishita Das', 'Samar Gupta', 'Tara Sethi', 'Arun Jain', 'Maya Joseph', 'Dev Pillai', 'Sara Khan'].map((name, i) => [name, `92000 ${81000 + i}`, `${26 + i} years`]),
]
export const seedAppointments: Appointment[] = people.map(([name, phone, profile], i) => ({
  id: i + 1, name, phone: `+91 ${phone}`, profile, doctor: [1, 2, 3, 4, 1, 5, 2][i % 7],
  date: day(i === 5 || i === 6 ? 1 : 0), time: ['10:30', '11:15', '12:00', '14:45', '16:20', '09:30', '10:45'][i % 7],
  via: ['AI Call', 'AI Call', 'Web Booking', 'AI Call', 'Front Desk', 'AI Call', 'AI Call'][i % 7],
  status: i === 3 || i === 6 ? 'Pending' : i === 5 ? 'Cancelled' : 'Confirmed',
}))
export const displayTime = (value: string) => {
  const [h, m] = value.split(':').map(Number)
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export type Call = { id: number; name: string; phone: string; profile: string; intent: string; outcome: string; seconds: number; appointment?: number; sample: number; lines: string[] }
const buildCall = (id: number, person: number | null, intent: string, outcome: string, seconds: number, sample: number, lines: string[], phone = '', profile = ''): Call => ({
  id, name: person === null ? 'Unknown Caller' : seedAppointments[person].name, phone: person === null ? phone : seedAppointments[person].phone,
  profile: person === null ? profile : seedAppointments[person].profile, intent, outcome, seconds, appointment: person === null ? undefined : person + 1, sample, lines,
})
const greeting = 'Good morning, City Care Hospital. How can I help you today?'
export const seedCalls: Call[] = [
  buildCall(1, 0, 'Book Appointment', 'Booked', 134, 1, [greeting, 'I want to see a cardiologist this week, preferably in the morning.', 'Dr. Rajesh Mehta has a morning slot at 10:30 AM. Shall I book it?', 'Yes, please. Book it.']),
  buildCall(2, null, 'Directions', 'Info Provided', 48, 2, [greeting, 'Where is the main entrance?', 'The main entrance is on Residency Road.', 'Thank you.'], '+91 70000 11223', 'Not registered'),
  buildCall(3, 1, 'Reschedule', 'Rescheduled', 97, 3, [greeting, 'Can I move my appointment?', 'I can move it to 11:15 AM.', 'That works for me.']),
  buildCall(4, null, 'Staff Transfer', 'Escalated', 182, 4, [greeting, 'Can I speak to a staff member?', 'I will transfer you to the front desk.', 'Thank you.'], '+91 88771 00245', 'Staff transfer requested'),
  buildCall(5, 2, 'Pediatric Query', 'Info Provided', 65, 5, [greeting, 'Where is the pediatrics reception?', 'Please check in at the main reception for directions.', 'Thank you.']),
  buildCall(6, 3, 'Book Appointment', 'Booked', 160, 6, [greeting, 'I would like a dermatology appointment.', 'There is an afternoon slot at 2:45 PM.', 'Please reserve it.']),
  buildCall(7, 5, 'Cancel Appointment', 'Cancelled', 58, 7, [greeting, 'I need to cancel my appointment.', 'Your cancellation has been recorded.', 'Thank you.']),
  buildCall(8, 4, 'Confirm Appointment', 'Info Provided', 102, 8, [greeting, 'Can you confirm my cardiology appointment?', 'You are scheduled with Doctor Rajesh Mehta at 4:20 PM.', 'Thank you for checking.']),
  ...Array.from({ length: 30 }, (_, i) => buildCall(i + 9, i < 19 ? i : null, 'General Inquiry', 'Info Provided', 102, 9, [greeting, 'When is the reception open?', 'The reception opens at nine in the morning.', 'Thanks for your help.'], `+91 92000 ${91000 + i}`, 'Not registered')),
]
export const duration = (seconds: number) => `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`
export type CallLog = {
  id: number | string
  created_at: string
  ai_number: string
  patient_name: string
  patient_phone: string
  doctor_name: string
  appointment_time: string | null
  status: string
  duration_seconds: number | null
  transcript: string | null
  audio_url: string | null
}
export type DoctorRow = {
  id: number | string
  ai_number: string
  name: string
  specialty: string
  timings: string | null
  days: string | string[] | null
  available: boolean
}
export type AISettingsRow = {
  ai_number: string
  greeting_message: string
  language: string
  voice_type: string
  after_hours_fallback: string
}
export type Hospital = { id: number | string; name: string; category: string; ai_number: string; status: string; plan: string; admin_email?: string | null; calls?: number }
export const seedHospitals: Hospital[] = [
  ['City Care Hospital', 'Multi-Specialty', '+91 80 4567 1200', 1284, 'Active'],
  ['Lotus Heart Institute', 'Cardiac Care', '+91 44 5501 7788', 954, 'Active'],
  ['Nova Ortho & Spine', 'Orthopedics', '+91 80 7720 5566', 715, 'Active'],
  ['Sunrise Dental Care', 'Dental Care', '+91 22 6712 3400', 612, 'Active'],
  ["Metro Children's Hospital", 'Pediatric Care', '+91 11 2938 4455', 388, 'Paused'],
  ['BrightSmile Dental Studio', 'Dental Care', '+91 40 6632 0912', 221, 'Paused'],
  ...['Westside Medical Center', 'Greenfield Hospital', 'Parkview Clinic', 'Bloom Children’s Clinic', 'Summit Medical Center', 'Oakwood Hospital', 'New Hope Clinic', 'Riverfront Medical'].map((name, i) => [name, categories[i % 5], `+91 80 4400 ${2200 + i}`, i < 6 ? [110, 104, 98, 92, 78, 164][i] : 0, i < 6 ? 'Active' : 'Pending']),
].map(([name, category, number, calls, status], i) => ({ id: i + 1, name: String(name), category: String(category), ai_number: String(number), calls: Number(calls), status: String(status), plan: 'Professional' }))
