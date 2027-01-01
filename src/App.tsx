import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { day, formatDate, specialties, languages, categories, plans, duration, type AISettingsRow, type CallLog, type DoctorRow, type Hospital } from './demo'
import { supabase, createAuthClient } from './lib/supabase'

const paths: Record<string, string> = {
  grid: 'M4 4h16v16H4zM4 11h16M11 4v16', calendar: 'M4 6h16v15H4zM8 3v6m8-6v6M4 10h16m-11 5 2 2 4-4',
  phone: 'M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2A18 18 0 0 1 3 5c0-1 1-2 2-2ZM15 4a6 6 0 0 1 5 5m-5-2a3 3 0 0 1 2 2',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2z',
  bot: 'M5 8h14v12H5zM12 4v4M2 12v5m20-5v5M9 13h.01m6 0h.01M9 17h6',
  card: 'M3 5h18v14H3zM3 10h18M6 15h4', exit: 'M10 4H5v16h5m4-13 5 5-5 5m-5-5h10',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM16 16l4 4',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', left: 'm15 6-6 6 6 6', plus: 'M12 5v14M5 12h14',
  export: 'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6', download: 'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  clock: 'M12 7v5l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', timer: 'M12 9v4m-2-10h4m-2 0v3m6 1 2 2M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  shield: 'M12 3 4 6v5c0 5 4 8 8 10 4-2 8-5 8-10V6zM12 7v9', check: 'm5 12 4 4L19 6',
  trend: 'm3 17 6-6 4 4 7-8m-5 0h5v5', mic: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6',
  play: 'm8 5 12 7-12 7z', pause: 'M9 6v12m6-12v12', eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  edit: 'M13 5H5v15h15v-8m-10 3 1-4 8-8 3 3-8 8z', more: 'M5 12h.01m7 0h.01m7 0h.01',
  building: 'M3 21V8h5m8 0h5v13M8 21V3h8v18M11 7h2m-2 4h2m-2 4h2m-2 4h2',
  chart: 'M4 4v16h16M9 15v-4m5 4V7m5 8V9', sliders: 'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h12m4 0h2M11 4v4m-5 2v4m9 2v4',
  gear: 'm10 3 4 0 1 3 3 1 3 3-2 2 1 3-2 3-3-1-2 4h-3l-1-4-3 1-2-3 1-3-2-2 3-3 3-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  trash: 'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7', close: 'm6 6 12 12M18 6 6 18', filter: 'M3 4h18l-7 8v7l-4 2v-9z',
  share: 'M7 12l10-6M7 12l10 6M7 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm14-6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h8', copy: 'M9 9h10v10H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', disc: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-6 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  hourglass: 'M6 3h12M6 21h12M7 3v3l5 6 5-6V3M7 21v-3l5-6 5 6v3',
  help: 'M10 9a2 2 0 1 1 3 2c-1 1-1 1-1 2m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7z', rupee: 'M5 4h14M5 9h14M8 4c9 0 9 10 0 10H5l11 7', menu: 'M4 6h16M4 12h16M4 18h16',
}
function Icon({ name, size = 16, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={name === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}><path d={paths[name] ?? paths.grid} /></svg>
}
const panel = 'min-w-0 rounded-xl border border-line bg-white shadow-[0_1px_3px_#0f172a15]'
const field = 'h-10 min-w-0 rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-muted'
const center = 'inline-flex shrink-0 items-center justify-center gap-2'
function Button({ children, icon, onClick, primary, type = 'button', disabled, className = '' }: { children: ReactNode; icon?: string; onClick?: () => void; primary?: boolean; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`${center} min-h-10 rounded-lg border px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${primary ? 'border-brand bg-brand text-white hover:border-deep hover:bg-deep' : 'border-line bg-white text-slate-700 hover:bg-soft'} ${className}`}>{icon && <Icon name={icon} size={15} />}{children}</button>
}
function IconButton({ icon, label, onClick, boxed = false, children }: { icon: string; label: string; onClick: () => void; boxed?: boolean; children?: ReactNode }) {
  return <button type="button" title={label} aria-label={label} onClick={onClick} className={`${center} relative h-10 w-10 rounded-lg text-muted hover:bg-soft ${boxed ? 'border border-line bg-white' : ''}`}><Icon name={icon} />{children}</button>
}
function Search({ value, onChange, placeholder, className = '' }: { value: string; onChange: (text: string) => void; placeholder: string; className?: string }) {
  return <label className={`relative block min-w-0 ${className}`}><Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" size={16} /><input type="search" aria-label={placeholder.replace('...', '')} placeholder={placeholder} className={`${field} w-full bg-transparent pl-9`} value={value} onChange={event => onChange(event.target.value)} /></label>
}
function Select({ value, onChange, options, label, className = '' }: { value: string; onChange: (value: string) => void; options: (string | [string, string])[]; label: string; className?: string }) {
  return <div className={`relative min-w-0 ${className}`}><select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className={`${field} w-full appearance-none pr-9`}>{options.map(option => { const [id, text] = typeof option === 'string' ? [option, option] : option; return <option value={id} key={id}>{text}</option> })}</select><Icon name="down" size={13} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" /></div>
}
function Switch({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)} className={`${center} h-11 min-w-11 rounded-lg`}><span className={`relative block h-5 w-9 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-[#dce3ec]'}`}><span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-4' : ''}`} /></span></button>
}
function Badge({ children, tone, dot = false }: { children: ReactNode; tone?: string; dot?: boolean }) {
  const text = String(children)
  const color = tone ?? (['Confirmed', 'Booked', 'On Duty', 'Active', 'Verified'].includes(text) ? 'green' : ['Pending', 'On Leave'].includes(text) ? 'amber' : ['Cancelled', 'Escalated'].includes(text) ? 'red' : ['AI Call', 'Rescheduled'].includes(text) ? 'teal' : 'gray')
  const shades: Record<string, string> = { green: 'border-emerald-200 bg-emerald-50 text-emerald-800', amber: 'border-amber-200 bg-amber-50 text-amber-800', red: 'border-red-200 bg-red-50 text-red-700', teal: 'border-teal-200 bg-mint text-deep', gray: 'border-line bg-soft text-slate-700' }
  return <span className={`${center} gap-1.5 rounded-full border px-2.5 py-0.5 text-xs leading-4 font-semibold whitespace-nowrap ${shades[color]}`}>{dot && <span className={`size-1.5 rounded-full ${color === 'green' ? 'bg-emerald-500' : color === 'amber' ? 'bg-amber-500' : color === 'teal' ? 'bg-brand' : 'bg-slate-400'}`} />}{children}</span>
}
function Tabs({ items, value, onChange }: { items: [string, string][]; value: string; onChange: (value: string) => void }) {
  return <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-soft p-1">{items.map(([id, label]) => <button type="button" aria-pressed={id === value} key={id} onClick={() => onChange(id)} className={`min-h-9 rounded-md px-3 whitespace-nowrap ${id === value ? 'bg-white font-semibold text-deep shadow-sm' : 'text-slate-700 hover:bg-white/70'}`}>{label}</button>)}</div>
}
function Heading({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl leading-tight font-bold tracking-[-0.035em]">{title}</h1><p className="mt-1.5 leading-5 text-muted">{subtitle}</p></div><div className="flex flex-wrap gap-3">{children}</div></div>
}
type Metric = [string, string | number, string, string?, string?, boolean?]
function Metrics({ items }: { items: Metric[] }) {
  return <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">{items.map(([label, value, icon, desc, descIcon, positive]) => <div key={label} className={`${panel} relative p-5`}><div className={`${center} absolute top-5 right-5 size-10 rounded-full bg-mint text-brand`}><Icon name={icon} size={18} /></div><p className="max-w-[calc(100%-48px)] leading-5 font-medium text-muted">{label}</p><p className="mt-3 text-[30px] leading-[1.12] font-bold tracking-[-0.04em]">{value}</p>{desc && <p className={`mt-2.5 flex items-center gap-1.5 text-xs leading-4 ${positive ? 'font-semibold text-emerald-700' : 'text-muted'}`}>{descIcon && <Icon name={descIcon} size={13} className="text-deep" />}{desc}</p>}</div>)}</div>
}
function Stack({ title, sub }: { title: string; sub?: string }) {
  return <><div className="font-semibold">{title}</div>{sub && <div className="text-xs leading-4 text-muted">{sub}</div>}</>
}
function Table({ headers, children, compact = false, min = 'min-w-[680px]' }: { headers: string[]; children: ReactNode; compact?: boolean; min?: string }) {
  return <div className="overflow-x-auto"><table className={`w-full ${min} text-left ${compact ? '[&_td:first-child]:pl-6 [&_td:last-child]:pr-3 [&_td]:px-2.5 [&_th:first-child]:pl-6 [&_th]:px-2.5' : '[&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_td]:px-2.5 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6 [&_th]:px-2.5'} [&_td]:h-[65px] [&_td]:py-2 [&_tr]:border-b [&_tr]:border-line`}><thead className="bg-canvas text-xs font-bold tracking-[0.025em] text-muted uppercase"><tr className="border-none!">{headers.map((name, i) => <th className={`h-10 whitespace-nowrap ${i === headers.length - 1 && /Action/.test(name) ? 'text-right' : ''}`} scope="col" key={name}>{name}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}
function Empty({ cols }: { cols: number }) { return <tr><td colSpan={cols} className="text-center text-muted">No matching records. Try changing your filters.</td></tr> }
function Pagination({ count, page, size, onChange, label }: { count: number; page: number; size: number; onChange: (n: number) => void; label: string }) {
  const pages = Math.max(1, Math.ceil(count / size))
  const numbers = Array.from({ length: Math.min(3, pages) }, (_, i) => Math.min(Math.max(1, page - 1), Math.max(1, pages - 2)) + i)
  return <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-muted"><span>Showing {count ? `${(page - 1) * size + 1}–${Math.min(page * size, count)}` : '0'} of {count} {label}</span><div className="flex gap-2">{[0, ...numbers, -1].map(n => <button key={n} type="button" disabled={n === 0 ? page === 1 : n === -1 ? page === pages : false} aria-label={n === 0 ? 'Previous page' : n === -1 ? 'Next page' : `Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n === 0 ? page - 1 : n === -1 ? page + 1 : n)} className={`${center} size-8 rounded-lg border ${n === page ? 'border-brand bg-brand font-semibold text-white' : 'border-line bg-white hover:bg-soft'} disabled:opacity-50`}>{n === 0 || n === -1 ? <Icon name={n === 0 ? 'left' : 'right'} size={14} /> : n}</button>)}</div></div>
}
function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <label className="block min-w-0 font-medium text-muted"><span className="mb-1.5 block">{label}</span>{children}</label>
}
const matches = (query: string, values: (string | number | null | undefined)[]) => {
  const needle = query.toLowerCase().trim()
  return !needle || values.some(value => String(value ?? '').toLowerCase().includes(needle)) || (/^\+?[\d\s-]+$/.test(needle) && values.some(value => String(value ?? '').replace(/\D/g, '').includes(needle.replace(/\D/g, ''))))
}
function normalizePhoneNumber(phone: string): string {
  const normalized = phone.replace(/[^\d+]/g, '')
  if (normalized.startsWith('0')) return normalized
  return /^[6-9]\d{9}$/.test(normalized) ? `+91${normalized}` : normalized
}
function isValidIndianPhone(phone: string): boolean {
  const normalized = phone.replace(/[\s-]/g, '')
  return /^(\+91)?[6-9]\d{9}$/.test(normalized) || /^0\d{9,10}$/.test(normalized)
}
function sanitizeIndianPhoneInput(raw: string): string {
  const sanitized = raw.replace(/(?!^\+)[^\d]/g, '')
  if (sanitized.startsWith('+91')) return sanitized.slice(0, 13)
  const digitsOnly = sanitized.replace(/\D/g, '')
  if (sanitized.startsWith('0')) return digitsOnly.slice(0, 11)
  return `${sanitized.startsWith('+') ? '+' : ''}${digitsOnly.slice(0, 10)}`
}
const initials = (name: string) => name.replace(/^Dr\. /, '').split(' ').slice(0, 2).map(part => part[0]).join('')
const csv = (rows: (string | number)[][]) => rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')
function download(filename: string, content: string, type = 'text/plain') {
  const href = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a'); anchor.href = href; anchor.download = filename; anchor.click()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}
const avgCallDuration = (logs: CallLog[]) => {
  const values = logs.map(item => Number(item.duration_seconds)).filter(n => Number.isFinite(n) && n >= 0)
  if (!values.length) return '0m 00s'
  return duration(Math.round(values.reduce((sum, n) => sum + n, 0) / values.length))
}
const formatCallTime = (value: string | null | undefined, fallback?: string): { date: string; time: string } => {
  const raw = value?.trim() || fallback?.trim() || ''
  if (!raw) return { date: '—', time: '' }
  if (raw.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const parsed = new Date(raw)
    if (!Number.isNaN(parsed.getTime())) {
      return {
        date: parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        time: parsed.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      }
    }
  }
  return { date: raw, time: '' }
}
const parseTranscript = (transcript: string | null | undefined, patientName: string) => {
  const lines = (transcript ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const firstName = patientName.trim().split(' ')[0] || 'Caller'
  return lines.map((line, index) => {
    const aiMatch = line.match(/^(?:ai|assistant|bot|agent|medivoice|medivoice ai)\s*:\s*(.+)$/i)
    if (aiMatch) return { speaker: 'MediVoice AI', isAI: true, text: aiMatch[1] }
    const userMatch = line.match(/^(?:patient|caller|user|customer)\s*:\s*(.+)$/i)
    if (userMatch) return { speaker: firstName, isAI: false, text: userMatch[1] }
    const isAI = index % 2 === 0
    return { speaker: isAI ? 'MediVoice AI' : firstName, isAI, text: line }
  })
}
const callStatusList = (logs: CallLog[], defaults: string[] = ['Confirmed', 'Pending', 'Cancelled']) =>
  Array.from(new Set([...defaults, ...logs.map(item => item.status).filter(Boolean)]))
function TranscriptView({ transcript, patientName }: { transcript: string | null; patientName: string }) {
  const lines = parseTranscript(transcript, patientName)
  if (!lines.length) return <p className="rounded-lg border border-line bg-canvas p-3 text-muted">No transcript available for this call.</p>
  return <div className="space-y-4">{lines.map((line, i) => <div key={i} className={`flex items-start gap-2.5 ${line.isAI ? 'pr-4' : 'justify-end pl-9'}`}>{line.isAI && <span className={`${center} size-8 rounded-full bg-brand text-white`}><Icon name="bot" size={15} /></span>}<div className={line.isAI ? '' : 'text-right'}><p className={`mb-1 text-xs font-medium ${line.isAI ? 'text-deep' : 'text-muted'}`}>{line.speaker}</p><p className={`rounded-xl border px-3.5 py-2.5 text-left ${line.isAI ? 'border-teal-100 bg-mint' : 'border-transparent bg-soft'}`}>{line.text}</p></div></div>)}</div>
}
const generateTempPassword = () => {
  const buffer = new Uint32Array(1)
  crypto.getRandomValues(buffer)
  return `Med@${String(buffer[0] % 10000).padStart(4, '0')}`
}
function OnboardSuccessContent({ hospitalName, aiNumber, email, password, authError, onClose, notify }: { hospitalName: string; aiNumber: string; email?: string; password?: string; authError?: string; onClose: () => void; notify: (text: string) => void }) {
  const [copied, setCopied] = useState(false)
  const copyCredentials = async () => {
    const lines = [
      `MediVoice AI - Hospital Portal Credentials`,
      `Hospital: ${hospitalName}`,
      `Assigned AI Number: ${aiNumber}`,
      ...(email ? [`Login Email: ${email}`] : []),
      ...(password && !authError ? [`Temporary Password: ${password}`] : []),
      `Portal URL: ${window.location.origin}`,
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      notify('Credentials copied to clipboard')
      setTimeout(() => setCopied(false), 2500)
    } catch {
      notify('Could not copy automatically. Please copy manually.')
    }
  }
  return <div className="space-y-5">
    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <span className={`${center} size-9 rounded-full bg-brand text-white`}><Icon name="check" size={18} /></span>
      <div>
        <p className="font-semibold text-deep">Hospital Onboarded Successfully</p>
        <p className="mt-0.5 text-xs text-muted">{authError ? 'The hospital record was saved, but the login account could not be created.' : email && password ? 'Share these credentials with the hospital admin so they can sign in.' : 'The hospital record has been created and is pending activation.'}</p>
      </div>
    </div>
    {authError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">Auth account error: {authError}</div>}
    <div className="grid gap-3 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-2">
      <div><p className="text-xs font-medium text-muted">Hospital Name</p><p className="mt-0.5 font-semibold text-ink">{hospitalName}</p></div>
      <div><p className="text-xs font-medium text-muted">Assigned AI Number</p><p className="mt-0.5 font-semibold text-ink">{aiNumber}</p></div>
      <div><p className="text-xs font-medium text-muted">Login Email</p><p className="mt-0.5 break-all font-semibold text-ink">{email || 'Not assigned'}</p></div>
      <div><p className="text-xs font-medium text-muted">Temporary Password</p><p className="mt-0.5 font-mono font-semibold text-ink">{authError ? 'Creation failed' : password || 'Not set'}</p></div>
    </div>
    {email && password && !authError && <p className="text-xs text-muted">Note: If email confirmation is enabled in Supabase Auth, the client must verify their email before signing in.</p>}
    <div className="flex flex-wrap justify-end gap-2">
      <Button onClick={onClose}>Done</Button>
      <Button primary icon={copied ? 'check' : 'copy'} onClick={() => { void copyCredentials() }}>{copied ? 'Copied!' : 'Copy Credentials'}</Button>
    </div>
  </div>
}
function recording(call: CallLog) {
  if (!call.audio_url) return
  const anchor = document.createElement('a')
  anchor.href = call.audio_url
  anchor.download = `medivoice-call-${call.id}.mp3`
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  anchor.click()
}

const clinicNav = [['Overview', 'grid'], ['Appointments', 'calendar'], ['Call Logs & Recordings', 'phone'], ['Doctors & Timings', 'user'], ['AI Settings', 'bot'], ['Billing & Usage', 'card'], ['Settings', 'gear'], ['Super Admin', 'building']]
const adminNav = [['Overview', 'disc'], ['Hospitals Directory', 'building'], ['Call Analytics', 'chart'], ['Billing & Subscriptions', 'file'], ['AI Voice Configuration', 'sliders'], ['Settings', 'gear']]
type Route = { page: string; admin: boolean }
function routeFromHash(): Route {
  const value = decodeURIComponent(window.location.hash.slice(1))
  const admin = value.startsWith('admin/')
  const page = admin ? value.slice(6) : value
  return { page: (admin ? [...adminNav.map(([name]) => name), 'Onboard New Hospital'] : clinicNav.map(([name]) => name)).includes(page) ? page : 'Overview', admin }
}
type Modal = { title: string; content: ReactNode }
function Dialog({ modal, close }: { modal: Modal; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const el = ref.current; el?.showModal(); return () => { if (el?.open) el.close() } }, [])
  return <dialog ref={ref} aria-labelledby="dialog-heading" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className="m-auto max-h-[90vh] w-[min(93vw,560px)] overflow-auto rounded-xl border border-line bg-white text-ink shadow-xl backdrop:bg-slate-900/35"><div className="flex items-center justify-between gap-3 border-b border-line px-6 py-3"><h2 id="dialog-heading" className="text-lg font-bold">{modal.title}</h2><IconButton icon="close" label="Close dialog" onClick={close} /></div><div className="p-6">{modal.content}</div></dialog>
}

function LoginScreen({ onSuccess }: { onSuccess: (email: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [view, setView] = useState<'login' | 'reset' | 'sent'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Please enter your email and password.')
      return
    }
    setSubmitting(true)
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })
      if (signInError) {
        setError(signInError.message)
        return
      }
      if (data.user?.email) onSuccess(data.user.email)
    } catch {
      setError('Unable to sign in right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  const handleReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const normalizedEmail = resetEmail.trim().toLowerCase()
    if (!normalizedEmail) {
      setError('Enter your account email address.')
      return
    }
    setSubmitting(true)
    try {
      const isSuperAdminEmail = normalizedEmail === 'admin@medivoice.ai' || normalizedEmail.endsWith('@medivoice.ai')
      if (!isSuperAdminEmail) {
        const { data: hospital, error: lookupError } = await supabase
          .from('hospitals')
          .select('id')
          .ilike('admin_email', normalizedEmail)
          .maybeSingle()
        if (lookupError) {
          setError(`Unable to verify this email address: ${lookupError.message}`)
          return
        }
        if (!hospital) {
          setError('No account found with this email address. Please contact Super Admin.')
          return
        }
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: window.location.origin,
      })
      if (resetError) {
        setError(resetError.message)
        return
      }
      setView('sent')
    } catch {
      setError('Unable to send a password reset link right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  const returnToLogin = () => {
    setView('login')
    setError('')
  }
  return <main className="grid min-h-screen place-items-center bg-canvas p-5">
    <div className={`${panel} w-full max-w-[420px] overflow-hidden`}>
      <div className="border-b border-line bg-white px-8 pt-8 pb-6 text-center">
        <div className={`${center} mx-auto mb-4 size-12 rounded-xl bg-brand text-white shadow-sm`}><Icon name="mic" size={22} /></div>
        <h1 className="text-2xl font-bold tracking-[-0.035em] text-ink">MediVoice AI</h1>
        <p className="mt-1.5 text-sm text-muted">{view === 'login' ? 'Sign in to manage your AI receptionist portal' : 'Secure access to your AI receptionist portal'}</p>
      </div>
      {view === 'login' ? <form className="space-y-4 p-8" onSubmit={e => { void handleSubmit(e) }}>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
        <Field label="Email address">
          <input type="email" autoComplete="email" required placeholder="name@hospital.com" className={`${field} w-full`} value={email} onChange={e => { setEmail(e.target.value); setError('') }} />
        </Field>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-sm font-medium text-muted">
            <label htmlFor="login-password">Password</label>
            <button type="button" className="text-xs font-semibold text-deep hover:underline" onClick={() => { setResetEmail(email); setView('reset'); setError('') }}>Forgot password?</button>
          </div>
          <div className="relative">
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required placeholder="Enter your password" className={`${field} w-full pr-10`} value={password} onChange={e => { setPassword(e.target.value); setError('') }} />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)} className={`${center} absolute top-1/2 right-1.5 size-8 -translate-y-1/2 rounded-md text-muted hover:bg-soft`}>
              <Icon name="eye" size={16} />
            </button>
          </div>
        </div>
        <Button primary type="submit" disabled={submitting} className="mt-2 w-full">
          {submitting ? 'Signing in...' : 'Sign In'}
        </Button>
        <p className="pt-2 text-center text-xs text-muted">Access is granted to Super Admins and assigned hospital administrators.</p>
      </form> : view === 'reset' ? <form className="space-y-4 p-8" onSubmit={e => { void handleReset(e) }}>
        <div><h2 className="text-lg font-bold">Reset Password</h2><p className="mt-1 text-sm text-muted">Enter your login email and we’ll send you a secure reset link.</p></div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
        <Field label="Email address">
          <input type="email" autoComplete="email" required placeholder="name@hospital.com" className={`${field} w-full`} value={resetEmail} onChange={e => { setResetEmail(e.target.value); setError('') }} />
        </Field>
        <Button primary type="submit" disabled={submitting} className="w-full">{submitting ? 'Sending...' : 'Send Reset Link'}</Button>
        <button type="button" onClick={returnToLogin} className="min-h-10 w-full rounded-lg text-sm font-semibold text-deep hover:bg-canvas">Back to sign in</button>
      </form> : <div className="space-y-4 p-8">
        <h2 className="text-lg font-bold">Reset Password</h2>
        <p role="status" className="rounded-lg border border-teal-200 bg-mint px-3.5 py-3 text-sm text-deep">Check your email for the password reset link</p>
        <button type="button" onClick={returnToLogin} className="min-h-10 w-full rounded-lg text-sm font-semibold text-deep hover:bg-canvas">Back to sign in</button>
      </div>}
    </div>
  </main>
}

function PasswordRecoveryScreen() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (password.length < 8) { setError('Use a password with at least 8 characters.'); return }
    if (password !== confirmPassword) { setError('The passwords do not match.'); return }
    setSaving(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) { setError(updateError.message); return }
      setSaved(true)
      setPassword('')
      setConfirmPassword('')
    } catch {
      setError('Unable to update your password right now. Please try again.')
    } finally {
      setSaving(false)
    }
  }
  const finish = async () => {
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setError(signOutError.message)
    } catch {
      setError('Unable to sign out right now. Please try again.')
    }
  }
  return <main className="grid min-h-screen place-items-center bg-canvas p-5">
    <section className={`${panel} w-full max-w-[420px] space-y-5 p-8`}>
      <div className="flex items-center gap-2.5"><span className={`${center} size-10 rounded-xl bg-brand text-white`}><Icon name="mic" size={19} /></span><span className="text-lg font-bold">MediVoice AI</span></div>
      {saved ? <>
        <div><h1 className="text-xl font-bold">Password Updated</h1><p role="status" className="mt-2 text-sm text-muted">Your password has been updated. Sign in with your new password to continue.</p></div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
        <Button primary onClick={() => { void finish() }} className="w-full">Continue to sign in</Button>
      </> : <>
        <div><h1 className="text-xl font-bold">Set New Password</h1><p className="mt-1 text-sm text-muted">Choose a new password with at least 8 characters.</p></div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
        <form className="space-y-4" onSubmit={e => { void submit(e) }}>
          <Field label="New Password"><input type="password" autoComplete="new-password" minLength={8} required className={`${field} w-full`} value={password} onChange={e => { setPassword(e.target.value); setError('') }} /></Field>
          <Field label="Confirm Password"><input type="password" autoComplete="new-password" minLength={8} required className={`${field} w-full`} value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} /></Field>
          <Button primary type="submit" disabled={saving} className="w-full">{saving ? 'Saving...' : 'Save New Password'}</Button>
        </form>
      </>}
    </section>
  </main>
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)
  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const [modal, setModal] = useState<Modal | null>(null)
  const [toast, setToast] = useState('')
  const [menu, setMenu] = useState('')
  const [liveDoctors, setLiveDoctors] = useState<DoctorRow[]>([])
  const [doctorsLoading, setDoctorsLoading] = useState(false)
  const [doctorsError, setDoctorsError] = useState('')
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [hospitalsLoading, setHospitalsLoading] = useState(false)
  const [hospitalsError, setHospitalsError] = useState('')
  const [callLogs, setCallLogs] = useState<CallLog[]>([])
  const [callLogsLoading, setCallLogsLoading] = useState(false)
  const [callLogsError, setCallLogsError] = useState('')
  const [selectedCallId, setSelectedCallId] = useState<CallLog['id'] | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const [aiSettings, setAiSettings] = useState<AISettingsRow | null>(null)
  const [aiSettingsLoading, setAiSettingsLoading] = useState(false)
  const [aiSettingsError, setAiSettingsError] = useState('')
  const [plan, setPlan] = useState('Professional')
  const [draft, setDraft] = useState<OnboardData | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [authUser, setAuthUser] = useState<{ id: string; email: string } | null>(null)
  const [userRole, setUserRole] = useState<'super_admin' | 'hospital_admin' | 'unauthorized' | null>(null)
  const [assignedHospital, setAssignedHospital] = useState<Hospital | null>(null)
  const [previewHospital, setPreviewHospital] = useState<Hospital | null>(null)
  const [authError, setAuthError] = useState('')
  const resolvedUserRef = useRef<string | null>(null)
  const isSuperAdmin = userRole === 'super_admin'
  const isHospitalAdmin = userRole === 'hospital_admin'
  const admin = isSuperAdmin ? route.admin : false
  const page = admin || route.admin === admin ? route.page : 'Overview'
  const activeHospital = isHospitalAdmin ? assignedHospital : previewHospital
  const activeHospitalName = activeHospital ? activeHospital.name : 'City Care Hospital'
  const activeAiNumber = activeHospital ? activeHospital.ai_number : null
  const scopedAiNumber = !admin ? activeAiNumber : null
  const currentAiNumber = activeAiNumber ?? ''
  const hospitalScopeKey = currentAiNumber || 'platform'
  const resolvedAiSettings: AISettingsRow = aiSettings && normalizePhoneNumber(aiSettings.ai_number) === normalizePhoneNumber(currentAiNumber)
    ? aiSettings
    : defaultAISettingsFor(activeHospitalName, currentAiNumber)
  const resolveRole = useCallback(async (email: string) => {
    const normalized = email.trim().toLowerCase()
    setAuthError('')
    if (normalized === 'admin@medivoice.ai') {
      setUserRole('super_admin')
      setAssignedHospital(null)
      setRoute({ page: 'Overview', admin: true })
      window.location.hash = '#admin/Overview'
      return
    }
    const { data, error } = await supabase
      .from('hospitals')
      .select('id, name, category, ai_number, status, plan, admin_email')
      .ilike('admin_email', normalized)
      .limit(1)
    if (error) {
      if (normalized.endsWith('@medivoice.ai')) {
        setUserRole('super_admin')
        setAssignedHospital(null)
        setRoute({ page: 'Overview', admin: true })
        window.location.hash = '#admin/Overview'
        return
      }
      setAuthError(`Could not verify hospital assignment: ${error.message}`)
      setUserRole('unauthorized')
      setAssignedHospital(null)
      return
    }
    const matched = (data ?? [])[0] as Hospital | undefined
    if (matched) {
      setUserRole('hospital_admin')
      setAssignedHospital(matched)
      setRoute({ page: 'Overview', admin: false })
      if (window.location.hash.startsWith('#admin/')) window.location.hash = '#Overview'
      return
    }
    if (normalized.endsWith('@medivoice.ai')) {
      setUserRole('super_admin')
      setAssignedHospital(null)
      setRoute({ page: 'Overview', admin: true })
      window.location.hash = '#admin/Overview'
      return
    }
    setUserRole('unauthorized')
    setAssignedHospital(null)
  }, [])
  useEffect(() => {
    let active = true
    const init = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (!active) return
      if (error) setAuthError(error.message)
      const user = data.session?.user
      if (user?.email) {
        resolvedUserRef.current = user.email.toLowerCase()
        setAuthUser({ id: user.id, email: user.email })
        await resolveRole(user.email)
      } else {
        resolvedUserRef.current = null
        setAuthUser(null)
        setUserRole(null)
        setAssignedHospital(null)
      }
      if (active) setAuthLoading(false)
    }
    void init()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
        setAuthLoading(false)
        return
      }
      const user = session?.user
      if (!user?.email) {
        setPasswordRecovery(false)
        resolvedUserRef.current = null
        setAuthUser(null)
        setUserRole(null)
        setAssignedHospital(null)
        setPreviewHospital(null)
        setAuthError('')
        setHospitals([])
        setCallLogs([])
        setLiveDoctors([])
        setAiSettings(null)
        setSelectedCallId(null)
        setModal(null)
        setMenu('')
        setAuthLoading(false)
        return
      }
      const nextEmail = user.email.toLowerCase()
      setAuthUser({ id: user.id, email: user.email })
      if (resolvedUserRef.current !== nextEmail) {
        resolvedUserRef.current = nextEmail
        setAuthLoading(true)
        void resolveRole(user.email).finally(() => setAuthLoading(false))
      }
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [resolveRole])
  useEffect(() => {
    const update = () => {
      const next = routeFromHash()
      if (isHospitalAdmin && next.admin) {
        window.location.hash = '#Overview'
        setRoute({ page: 'Overview', admin: false })
      } else {
        setRoute(next)
      }
      setQuery(''); setMenu(''); setNavOpen(false); window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [isHospitalAdmin])
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4200); return () => clearTimeout(timer) }, [toast])
  const fetchHospitals = useCallback(async (silent = false) => {
    if (!isSuperAdmin) return
    if (!silent) {
      setHospitalsLoading(true)
      setHospitalsError('')
    }
    const { data, error } = await supabase
      .from('hospitals')
      .select('id, name, category, ai_number, status, plan, admin_email')
    if (error) {
      if (!silent) {
        setHospitalsError(error.message)
        setHospitalsLoading(false)
      }
      return
    }
    setHospitalsError('')
    setHospitals(
      (data ?? []).map(row => ({
        id: row.id,
        name: row.name,
        category: row.category,
        ai_number: row.ai_number,
        status: row.status,
        plan: row.plan,
        admin_email: row.admin_email ?? null,
      }))
    )
    if (!silent) setHospitalsLoading(false)
  }, [isSuperAdmin])
  useEffect(() => {
    if (!isSuperAdmin) return
    void fetchHospitals()
    const channel = supabase
      .channel('hospitals-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospitals' },
        () => {
          void fetchHospitals(true)
        }
      )
      .subscribe()
    return () => {
      void supabase.removeChannel(channel)
    }
  }, [isSuperAdmin, fetchHospitals])
  const fetchCallLogs = useCallback(async (silent = false) => {
    if (!isSuperAdmin && !scopedAiNumber) return
    if (!silent) {
      setCallLogsLoading(true)
      setCallLogsError('')
    }
    const request = supabase
      .from('call_logs')
      .select('id, created_at, ai_number, patient_name, patient_phone, doctor_name, appointment_time, status, duration_seconds, transcript, audio_url')
      .order('created_at', { ascending: false })
    const { data, error } = await request
    if (error) {
      if (!silent) {
        setCallLogsError(error.message)
        setCallLogsLoading(false)
      }
      return
    }
    setCallLogsError('')
    const rows = (data ?? []) as CallLog[]
    const normalizedScope = scopedAiNumber ? normalizePhoneNumber(scopedAiNumber) : null
    setCallLogs(normalizedScope
      ? rows.filter(row => normalizePhoneNumber(row.ai_number) === normalizedScope)
      : rows)
    if (!silent) setCallLogsLoading(false)
  }, [isSuperAdmin, scopedAiNumber])
  useEffect(() => {
    if (!isSuperAdmin && !scopedAiNumber) return
    void fetchCallLogs()
    const upsertCallLog = (row: CallLog) => {
      if (scopedAiNumber && normalizePhoneNumber(row.ai_number) !== normalizePhoneNumber(scopedAiNumber)) return
      setCallLogs(current => {
        const exists = current.some(item => item.id === row.id)
        const next = exists
          ? current.map(item => item.id === row.id ? row : item)
          : [row, ...current]
        return next.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      })
    }
    const channel = supabase
      .channel(`call-logs-realtime-${scopedAiNumber ?? 'all'}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'call_logs' },
        payload => {
          if (payload.new && 'id' in payload.new) upsertCallLog(payload.new as CallLog)
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'call_logs' },
        payload => {
          if (payload.new && 'id' in payload.new) upsertCallLog(payload.new as CallLog)
        }
      )
      .subscribe()
    const interval = setInterval(() => {
      void fetchCallLogs(true)
    }, 10000)
    return () => {
      clearInterval(interval)
      void supabase.removeChannel(channel)
    }
  }, [isSuperAdmin, scopedAiNumber, fetchCallLogs])
  const fetchDoctors = useCallback(async (silent = false) => {
    if (!currentAiNumber) {
      setLiveDoctors([])
      setDoctorsError('')
      setDoctorsLoading(false)
      return
    }
    if (!silent) {
      setDoctorsLoading(true)
      setDoctorsError('')
    }
    const { data, error } = await supabase
      .from('doctors')
      .select('id, ai_number, name, specialty, timings, days, available')
    if (error) {
      if (!silent) {
        setDoctorsError(error.message)
        setDoctorsLoading(false)
      }
      return
    }
    setDoctorsError('')
    const normalizedAiNumber = normalizePhoneNumber(currentAiNumber)
    setLiveDoctors(((data ?? []) as DoctorRow[]).filter(row => normalizePhoneNumber(row.ai_number) === normalizedAiNumber))
    if (!silent) setDoctorsLoading(false)
  }, [currentAiNumber])
  useEffect(() => {
    void fetchDoctors()
  }, [fetchDoctors])
  const fetchAISettings = useCallback(async () => {
    if (!currentAiNumber) {
      setAiSettings(null)
      setAiSettingsError('')
      setAiSettingsLoading(false)
      return
    }
    setAiSettingsLoading(true)
    setAiSettingsError('')
    const { data, error } = await supabase
      .from('ai_settings')
      .select('ai_number, greeting_message, language, voice_type, after_hours_fallback')
    if (error) {
      setAiSettingsError(error.message)
      setAiSettings(null)
      setAiSettingsLoading(false)
      return
    }
    const normalizedAiNumber = normalizePhoneNumber(currentAiNumber)
    const matchingSettings = ((data ?? []) as AISettingsRow[])
      .filter(row => normalizePhoneNumber(row.ai_number) === normalizedAiNumber)
    const settings = matchingSettings.find(row => row.ai_number === normalizedAiNumber) ?? matchingSettings[0]
    setAiSettings(settings ?? defaultAISettingsFor(activeHospitalName, currentAiNumber))
    setAiSettingsLoading(false)
  }, [currentAiNumber, activeHospitalName])
  useEffect(() => {
    void fetchAISettings()
  }, [fetchAISettings])
  const addDoctor = async (input: { name: string; specialty: string; timings: string; days: string; available: boolean }): Promise<boolean> => {
    if (!currentAiNumber) {
      notify('Select a hospital workspace before adding a doctor.')
      return false
    }
    const { data, error } = await supabase
      .from('doctors')
      .insert({
        ai_number: normalizePhoneNumber(currentAiNumber),
        name: input.name.trim(),
        specialty: input.specialty.trim(),
        timings: input.timings.trim() || null,
        days: input.days.trim() || null,
        available: input.available,
      })
      .select('id, ai_number, name, specialty, timings, days, available')
      .single()
    if (error) {
      notify(`Failed to add doctor: ${error.message}`)
      return false
    }
    if (data) setLiveDoctors(items => [...items, data as DoctorRow])
    else await fetchDoctors(true)
    notify('Doctor added')
    return true
  }
  const updateDoctor = async (updated: DoctorRow): Promise<boolean> => {
    const previous = liveDoctors.find(item => item.id === updated.id)
    setLiveDoctors(items => items.map(item => item.id === updated.id ? updated : item))
    const { error } = await supabase
      .from('doctors')
      .update({
        name: updated.name,
        specialty: updated.specialty,
        timings: updated.timings,
        days: updated.days,
        available: updated.available,
      })
      .eq('id', updated.id)
    if (error) {
      if (previous) setLiveDoctors(items => items.map(item => item.id === updated.id ? previous : item))
      notify(`Failed to update doctor: ${error.message}`)
      return false
    }
    notify('Doctor updated')
    return true
  }
  const toggleDoctorAvailable = async (doctor: DoctorRow, available: boolean) => {
    const previous = doctor.available
    setLiveDoctors(items => items.map(item => item.id === doctor.id ? { ...item, available } : item))
    const { error } = await supabase
      .from('doctors')
      .update({ available })
      .eq('id', doctor.id)
    if (error) {
      setLiveDoctors(items => items.map(item => item.id === doctor.id ? { ...item, available: previous } : item))
      notify(`Failed to update availability: ${error.message}`)
      return
    }
    notify(`${doctor.name} marked ${available ? 'available' : 'unavailable'}`)
  }
  const deleteDoctor = async (doctor: DoctorRow): Promise<boolean> => {
    const { error } = await supabase
      .from('doctors')
      .delete()
      .eq('id', doctor.id)
    if (error) {
      notify(`Failed to remove doctor: ${error.message}`)
      return false
    }
    setLiveDoctors(items => items.filter(item => item.id !== doctor.id))
    notify('Doctor removed')
    return true
  }
  const saveAISettings = async (next: AISettingsRow): Promise<boolean> => {
    if (!currentAiNumber) {
      notify('Select a hospital workspace to save AI settings.')
      return false
    }
    const payload: AISettingsRow = {
      ai_number: normalizePhoneNumber(currentAiNumber),
      greeting_message: next.greeting_message.trim(),
      language: next.language,
      voice_type: next.voice_type,
      after_hours_fallback: next.after_hours_fallback.trim(),
    }
    const { error } = await supabase
      .from('ai_settings')
      .upsert(payload, { onConflict: 'ai_number' })
    if (error) {
      notify(`Failed to save AI settings: ${error.message}`)
      return false
    }
    setAiSettings(payload)
    notify('AI settings saved')
    return true
  }
  const toggleHospitalStatus = async (item: Hospital, nextStatus: 'Active' | 'Paused') => {
    const previous = item.status
    setHospitals(items => items.map(entry => entry.id === item.id ? { ...entry, status: nextStatus } : entry))
    const { error } = await supabase
      .from('hospitals')
      .update({ status: nextStatus })
      .eq('id', item.id)
    if (error) {
      setHospitals(items => items.map(entry => entry.id === item.id ? { ...entry, status: previous } : entry))
      notify(`Failed to update ${item.name}: ${error.message}`)
      return
    }
    notify(`${item.name} ${nextStatus === 'Active' ? 'activated' : 'paused'}`)
  }
  const createHospital = async (value: OnboardData): Promise<boolean> => {
    if (!isValidIndianPhone(value.aiNumber)) {
      notify('Enter a valid 10-digit Indian AI number.')
      return false
    }
    const hospitalName = value.name.trim()
    const aiNumber = normalizePhoneNumber(value.aiNumber)
    const adminEmail = value.adminEmail.trim().toLowerCase()
    const tempPassword = value.tempPassword.trim()
    const { error } = await supabase
      .from('hospitals')
      .insert({
        name: hospitalName,
        category: value.category,
        ai_number: aiNumber,
        status: 'Pending',
        plan: value.plan,
        admin_email: adminEmail || null,
      })
    if (error) {
      notify(`Failed to create hospital: ${error.message}`)
      return false
    }
    let authSignUpError = ''
    if (adminEmail && tempPassword) {
      const secondaryClient = createAuthClient()
      const { error: signUpError } = await secondaryClient.auth.signUp({
        email: adminEmail,
        password: tempPassword,
      })
      if (signUpError) authSignUpError = signUpError.message
    }
    await fetchHospitals()
    setDraft(null)
    go('Hospitals Directory')
    setModal({
      title: 'Hospital Onboarded Successfully',
      content: <OnboardSuccessContent
        hospitalName={hospitalName}
        aiNumber={aiNumber}
        email={adminEmail || undefined}
        password={tempPassword || undefined}
        authError={authSignUpError || undefined}
        onClose={close}
        notify={notify}
      />,
    })
    return true
  }
  const updateHospital = async (updated: Hospital): Promise<boolean> => {
    if (!isValidIndianPhone(updated.ai_number)) {
      notify('Enter a valid 10-digit Indian AI number.')
      return false
    }
    const previous = hospitals.find(entry => entry.id === updated.id)
    const normalizedHospital = { ...updated, ai_number: normalizePhoneNumber(updated.ai_number) }
    setHospitals(items => items.map(entry => entry.id === updated.id ? normalizedHospital : entry))
    const { error } = await supabase
      .from('hospitals')
      .update({
        name: updated.name,
        category: updated.category,
        ai_number: normalizedHospital.ai_number,
        plan: updated.plan,
        status: updated.status,
        admin_email: updated.admin_email?.trim().toLowerCase() || null,
      })
      .eq('id', updated.id)
    if (error) {
      if (previous) {
        setHospitals(items => items.map(entry => entry.id === updated.id ? previous : entry))
      }
      notify(`Failed to update ${updated.name}: ${error.message}`)
      return false
    }
    if (previewHospital?.id === updated.id) setPreviewHospital(normalizedHospital)
    notify('Hospital updated')
    return true
  }
  const deleteHospital = async (item: Hospital): Promise<boolean> => {
    const { error } = await supabase
      .from('hospitals')
      .delete()
      .eq('id', item.id)
    if (error) {
      notify(`Failed to remove ${item.name}: ${error.message}`)
      return false
    }
    setHospitals(items => items.filter(entry => entry.id !== item.id))
    if (previewHospital?.id === item.id) setPreviewHospital(null)
    notify('Hospital removed')
    return true
  }
  const notify = (text: string) => setToast(text)
  const close = () => setModal(null)
  const go = (next: string, toAdmin = admin) => {
    const allowedAdmin = isSuperAdmin ? toAdmin : false
    const hash = `#${allowedAdmin ? 'admin/' : ''}${encodeURIComponent(next)}`
    if (window.location.hash !== hash) window.location.hash = hash
    setRoute({ page: next, admin: allowedAdmin }); setQuery(''); setMenu(''); setNavOpen(false); window.scrollTo(0, 0)
  }
  const openHospitalWorkspace = (hospital: Hospital) => {
    setPreviewHospital(hospital)
    setSelectedCallId(null)
    setQuery('')
    setMenu('')
    close()
    go('Overview', false)
    notify(`Viewing workspace: ${hospital.name}`)
  }
  const backToSuperAdmin = () => {
    setPreviewHospital(null)
    setSelectedCallId(null)
    go('Overview', true)
  }
  const createAppointment = async (input: { patient_name: string; patient_phone: string; doctor_name: string; appointment_time: string; transcript: string }): Promise<boolean> => {
    if (!currentAiNumber) {
      notify('Select a hospital workspace before booking an appointment.')
      return false
    }
    const { error } = await supabase
      .from('call_logs')
      .insert({
        ai_number: normalizePhoneNumber(currentAiNumber),
        patient_name: input.patient_name.trim(),
        patient_phone: input.patient_phone.trim(),
        doctor_name: input.doctor_name.trim(),
        appointment_time: input.appointment_time,
        status: 'Confirmed',
        duration_seconds: 0,
        transcript: input.transcript.trim() || 'Manually booked via front desk.',
      })
    if (error) {
      notify(`Failed to create appointment: ${error.message}`)
      return false
    }
    await fetchCallLogs(true)
    notify('Appointment created')
    return true
  }
  const appointmentForm = () => setModal({
    title: 'New Appointment',
    content: <NewAppointmentForm doctors={liveDoctors} currentAiNumber={currentAiNumber} onCreate={createAppointment} close={close} />,
  })
  const showCallDetails = (item: CallLog) => {
    const slot = formatCallTime(item.appointment_time, item.created_at)
    setModal({
      title: 'Call & Appointment Details',
      content: <div className="space-y-4">
        <div className="flex items-start justify-between gap-3"><Stack title={item.patient_name || 'Unknown Caller'} sub={`${item.patient_phone || '—'} · AI: ${item.ai_number || '—'}`} /><Badge>{item.status || 'Unknown'}</Badge></div>
        <div className="grid grid-cols-2 gap-3"><Stack title={item.doctor_name || 'Not assigned'} sub={`Duration: ${duration(Math.max(0, Math.round(Number(item.duration_seconds) || 0)))}`} /><Stack title={slot.date} sub={slot.time} /></div>
        {item.audio_url && <div><p className="mb-2 text-xs font-bold tracking-wide text-muted">RECORDING</p><audio controls src={item.audio_url} className="w-full" /></div>}
        <div><p className="mb-3 text-xs font-bold tracking-wide text-muted">TRANSCRIPT</p><div className="max-h-64 overflow-y-auto pr-1"><TranscriptView transcript={item.transcript} patientName={item.patient_name || 'Caller'} /></div></div>
      </div>,
    })
  }
  const exportCallLogs = (items: CallLog[], filename = 'medivoice-call-logs.csv') => {
    download(filename, csv([['Patient', 'Phone', 'Doctor', 'Appointment Time', 'AI Number', 'Duration', 'Status'], ...items.map(item => [item.patient_name ?? '', item.patient_phone ?? '', item.doctor_name ?? '', item.appointment_time ?? item.created_at ?? '', item.ai_number ?? '', duration(Math.max(0, Math.round(Number(item.duration_seconds) || 0))), item.status ?? ''])]), 'text/csv')
    notify('Report downloaded')
  }
  const signOut = () => {
    setMenu('')
    close()
    setPreviewHospital(null)
    void supabase.auth.signOut().then(({ error }) => {
      if (error) notify(`Failed to sign out: ${error.message}`)
    })
  }
  const showSearchResults = query.trim() && (admin ? ['Onboard New Hospital', 'Billing & Subscriptions', 'Settings', 'AI Voice Configuration'].includes(page) : ['AI Settings', 'Billing & Usage'].includes(page))
  const searchResults = admin
    ? hospitals.filter(item => matches(query, [item.name, item.ai_number, item.category, item.plan, item.admin_email])).map(item => ({ id: item.id, label: item.name, sub: item.ai_number, select: () => { setQuery(''); setModal({ title: item.name, content: <div className="space-y-4"><Stack title={item.category} sub={item.ai_number} /><Stack title={`Plan: ${item.plan || '—'}`} sub={item.admin_email ? `Admin: ${item.admin_email}` : `${(item.calls ?? 0).toLocaleString()} calls this month`} /><Badge dot>{item.status}</Badge></div> }) } }))
    : callLogs.filter(item => matches(query, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number, item.status, item.transcript])).map(item => ({ id: item.id, label: item.patient_name || 'Unknown Caller', sub: item.doctor_name || item.patient_phone, select: () => { setQuery(''); showCallDetails(item) } }))
  const searchPlaceholder = admin ? 'Search hospitals, numbers, or records...' : page === 'Call Logs & Recordings' ? 'Search calls, numbers, or transcripts...' : page === 'Doctors & Timings' ? 'Search doctors, departments, or slots...' : 'Search patients, doctors, or appointments...'
  const brand = <><span className={`${center} size-9 rounded-xl bg-brand text-white`}><Icon name="mic" size={18} /></span><span className="text-lg font-bold tracking-[-0.035em]">MediVoice AI</span></>
  if (passwordRecovery) return <PasswordRecoveryScreen />
  if (authLoading) return <main className="grid min-h-screen place-items-center bg-canvas p-5"><div className={`${panel} flex flex-col items-center gap-3 p-8 text-center`}><div className="flex items-center gap-2.5">{brand}</div><p className="text-sm text-muted">Checking your session...</p></div></main>
  if (!authUser) return <LoginScreen onSuccess={email => { resolvedUserRef.current = email.toLowerCase(); setAuthLoading(true); void resolveRole(email).finally(() => setAuthLoading(false)) }} />
  if (userRole === 'unauthorized') return <main className="grid min-h-screen place-items-center bg-canvas p-5"><div className={`${panel} w-full max-w-md space-y-5 p-8`}><div className="flex items-center gap-2.5">{brand}</div><h1 className="text-xl font-bold">Account not linked to a hospital</h1><p className="text-sm text-muted">{authError || `The account ${authUser.email} is not assigned as a Super Admin or Hospital Admin.`}</p><Button primary onClick={signOut} className="w-full">Sign Out</Button></div></main>
  return <div className="min-h-screen lg:pl-60">
    {navOpen && <button type="button" aria-label="Close sidebar" onClick={() => setNavOpen(false)} className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-white px-5 pb-5 transition-transform ${navOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <a href={admin ? '#admin/Overview' : '#Overview'} onClick={e => { e.preventDefault(); go('Overview') }} className="flex h-16 shrink-0 items-center gap-2.5 px-2">{brand}</a>
      {admin && <p className="mt-4 mb-5 px-3 text-xs font-semibold tracking-wider text-muted">SUPER ADMIN PORTAL</p>}
      <nav aria-label={admin ? 'Super admin navigation' : 'Hospital navigation'} className={`flex flex-col gap-1 ${admin ? '' : 'mt-4'}`}>
        {(admin ? adminNav : clinicNav.slice(0, 5)).map(([label, icon]) => {
          const active = label === page || (label === 'Hospitals Directory' && page === 'Onboard New Hospital')
          return <a key={label} href={`#${admin ? 'admin/' : ''}${encodeURIComponent(label)}`} onClick={e => { e.preventDefault(); go(label) }} aria-current={active ? 'page' : undefined} className={`flex min-h-10 items-center gap-3.5 rounded-lg px-3.5 py-2.5 font-medium ${active ? 'bg-mint font-semibold text-deep' : 'text-slate-700 hover:bg-canvas'}`}><Icon name={icon} size={17} /><span className="max-w-[142px]">{label}</span></a>
        })}
      </nav>
      <div className="mt-auto space-y-2 pt-5">
        {admin ? <><div className="rounded-xl border border-line bg-canvas p-2.5">
          <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-muted uppercase">Switch Hospital</p>
          <Select
            label="Switch to hospital workspace"
            value=""
            options={[
              ['', hospitalsLoading ? 'Loading hospitals...' : hospitals.length ? 'Open hospital...' : 'No hospitals yet'],
              ...hospitals.map(item => [String(item.id), item.name] as [string, string]),
            ]}
            onChange={selectedId => {
              const target = hospitals.find(item => String(item.id) === selectedId)
              if (target) openHospitalWorkspace(target)
            }}
          />
        </div><div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas p-2.5"><span className={`${center} size-9 rounded-full bg-brand font-semibold text-white`}>AC</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">Admin Console</p><p className="truncate text-xs text-muted">{authUser.email}</p></div><IconButton icon="exit" label="Logout" onClick={signOut} /></div></> : <div className="space-y-1 border-t border-line pt-3">
          {isSuperAdmin && <button type="button" onClick={backToSuperAdmin} className="mb-2 flex min-h-10 w-full items-center gap-2 rounded-lg border border-teal-200 bg-mint px-3.5 text-sm font-semibold text-deep transition-colors hover:border-brand hover:bg-brand hover:text-white"><Icon name="left" size={15} />Back to Super Admin</button>}
          {clinicNav.slice(5).filter(([label]) => label !== 'Super Admin').map(([label, icon]) => <a key={label} href={`#${encodeURIComponent(label)}`} onClick={e => { e.preventDefault(); go(label) }} aria-current={page === label ? 'page' : undefined} className={`flex min-h-10 items-center gap-3.5 rounded-lg px-3.5 font-medium ${page === label ? 'bg-mint text-deep' : 'text-slate-700 hover:bg-canvas'}`}><Icon name={icon} />{label}</a>)}
          <button onClick={signOut} className="flex min-h-10 w-full items-center gap-3.5 rounded-lg px-3.5 text-slate-700 hover:bg-canvas"><Icon name="exit" />Logout</button>
        </div>}
      </div>
    </aside>
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-8">
      <button aria-label="Open navigation" onClick={() => setNavOpen(true)} className={`${center} size-10 rounded-lg border border-line lg:hidden`}><Icon name="menu" /></button>
      {admin && <div className="hidden shrink-0 items-center gap-1.5 text-muted xl:flex"><button onClick={() => go('Overview')} className="hover:text-deep">{page === 'Onboard New Hospital' ? 'Hospitals Management' : 'Overview'}</button><Icon name="right" size={12} /><b className="text-ink">{page === 'Overview' ? 'Dashboard' : page}</b></div>}
      <div className={`relative min-w-0 flex-1 ${admin ? 'ml-auto max-w-[320px]' : 'max-w-[448px]'}`}><Search className="w-full rounded-lg bg-canvas" value={query} onChange={setQuery} placeholder={searchPlaceholder} />
        {showSearchResults && <div className={`${panel} absolute inset-x-0 top-12 max-h-72 overflow-auto p-2`} aria-label="Search results">{searchResults.length ? searchResults.slice(0, 8).map(item => <button key={item.id} onClick={item.select} className="block min-h-11 w-full rounded-md p-2 text-left hover:bg-canvas"><Stack title={item.label} sub={item.sub} /></button>) : <p className="p-2 text-muted">No matching records.</p>}</div>}</div>
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
        {!admin && <button onClick={() => go('AI Settings')} className="hidden sm:block"><Badge dot tone={!activeHospital || activeHospital.status === 'Active' ? 'green' : 'gray'}>{!activeHospital || activeHospital.status === 'Active' ? 'AI Agent: Online • Live' : 'AI Agent: Paused'}</Badge></button>}
        <div className="relative"><IconButton icon="bell" label="Notifications" boxed onClick={() => setMenu(menu === 'alerts' ? '' : 'alerts')}><span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-red-500" /></IconButton>
          {menu === 'alerts' && <div className={`${panel} absolute top-12 right-0 w-64 p-4`}><p className="mb-2 font-semibold">Notifications</p><p className="text-muted">You’re viewing the demo workspace. There are no new alerts.</p></div>}</div>
        {admin && <><IconButton icon="help" label="Help" boxed onClick={() => setModal({ title: 'Super Admin Help', content: <p className="text-muted">Use the directory to manage hospitals or start onboarding.</p> })} /><div className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-slate-700 xl:flex"><Icon name="calendar" size={15} />{formatDate(day(), true)}</div></>}
        <div className="relative border-l border-line pl-2.5 sm:pl-4"><button type="button" className="flex min-h-11 items-center gap-2.5 font-semibold" aria-expanded={menu === 'account'} onClick={() => setMenu(menu === 'account' ? '' : 'account')}><span className={`${center} size-9 rounded-full ${admin ? 'bg-brand text-white' : 'bg-[#c7f8ee] text-deep'}`}>{admin ? 'AC' : initials(activeHospitalName)}</span><span className="hidden xl:inline">{admin ? 'Admin Console' : activeHospitalName}</span>{isSuperAdmin && previewHospital && <Badge tone="teal">Preview</Badge>}<Icon name="down" size={14} className="text-muted" /></button>
          {menu === 'account' && <div className={`${panel} absolute top-12 right-0 w-56 p-2`}><p className="truncate border-b border-line px-2 pt-1 pb-2 text-xs text-muted">{authUser.email}</p><button type="button" className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-canvas" onClick={() => go('Settings')}>Account &amp; Security</button>{isSuperAdmin && !admin && <button type="button" className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-canvas" onClick={backToSuperAdmin}>← Back to Super Admin</button>}<button type="button" className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-canvas" onClick={signOut}>Log out</button></div>}</div>
      </div>
    </header>
    <main className="p-4 sm:p-8">
      {!admin && page === 'Overview' && <Overview hospitalName={activeHospitalName} callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} onNew={() => appointmentForm()} exportLogs={items => exportCallLogs(items, 'medivoice-appointments.csv')} onViewDetails={showCallDetails} notify={notify} />}
      {!admin && page === 'Appointments' && <Appointments callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} onNew={() => appointmentForm()} exportLogs={items => exportCallLogs(items, 'medivoice-appointments.csv')} onView={showCallDetails} />}
      {(!admin && page === 'Call Logs & Recordings' || admin && page === 'Call Analytics') && <Calls callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} selectedId={selectedCallId} selectCall={item => { setSelectedCallId(item.id); setAutoPlay(false) }} autoPlay={autoPlay} notify={notify} exportLogs={exportCallLogs} />}
      {!admin && page === 'Doctors & Timings' && <Doctors key={hospitalScopeKey} doctors={liveDoctors} loading={doctorsLoading} error={doctorsError} onRetry={() => void fetchDoctors()} currentAiNumber={currentAiNumber} hospitalLabel={activeHospital ? `${activeHospital.name} (${activeHospital.ai_number})` : undefined} query={query} onAdd={addDoctor} onUpdate={updateDoctor} onToggleAvailable={toggleDoctorAvailable} onDelete={deleteDoctor} setModal={setModal} close={close} />}
      {(!admin && page === 'AI Settings' || admin && page === 'AI Voice Configuration') && <AISettings key={`${page}-${hospitalScopeKey}`} value={resolvedAiSettings} loading={aiSettingsLoading} error={aiSettingsError} onRetry={() => void fetchAISettings()} currentAiNumber={currentAiNumber} hospitalName={activeHospitalName} hospitalLabel={activeHospital ? `${activeHospital.name} (${activeHospital.ai_number})` : undefined} onSave={saveAISettings} notify={notify} />}
      {page === 'Settings' && <AccountSecurity authUser={authUser} isHospitalAdmin={isHospitalAdmin} currentAiNumber={currentAiNumber} notify={notify} />}
      {(!admin && page === 'Billing & Usage' || admin && page === 'Billing & Subscriptions') && <Billing plan={plan} setPlan={next => { setPlan(next); close(); notify('Demo subscription updated') }} setModal={setModal} notify={notify} />}
      {admin && page === 'Overview' && <SuperAdminOverview hospitals={hospitals} callLogs={callLogs} loading={hospitalsLoading || callLogsLoading} error={hospitalsError || callLogsError} onRetry={() => { void fetchHospitals(); void fetchCallLogs() }} onOnboard={() => go('Onboard New Hospital')} onViewAll={() => go('Hospitals Directory')} onOpenWorkspace={openHospitalWorkspace} setModal={setModal} />}
      {admin && page === 'Hospitals Directory' && <Hospitals key={page} hospitals={hospitals} callLogs={callLogs} loading={hospitalsLoading} error={hospitalsError} onRetry={() => void fetchHospitals()} query={query} onOnboard={() => go('Onboard New Hospital')} onOpenWorkspace={openHospitalWorkspace} onToggleStatus={toggleHospitalStatus} onUpdate={updateHospital} onDelete={deleteHospital} close={close} setModal={setModal} />}
      {admin && page === 'Onboard New Hospital' && <Onboard draft={draft} onDraft={value => { setDraft(value); notify('Draft saved for this session') }} cancel={() => go('Hospitals Directory')} onCreate={createHospital} notify={notify} />}
    </main>
    {modal && <Dialog modal={modal} close={close} />}
    {toast && <div role="status" className="fixed right-5 bottom-5 z-50 flex max-w-[calc(100vw-40px)] items-center gap-3 rounded-xl border border-teal-200 bg-mint py-2 pr-2 pl-4 font-semibold text-deep shadow-lg"><Icon name="check" />{toast}<IconButton icon="close" label="Dismiss notification" onClick={() => setToast('')} /></div>}
  </div>
}

function Overview({ hospitalName, callLogs, loading, error, onRetry, query, onNew, exportLogs, onViewDetails, notify }: { hospitalName: string; callLogs: CallLog[]; loading: boolean; error: string; onRetry: () => void; query: string; onNew: () => void; exportLogs: (items: CallLog[]) => void; onViewDetails: (item: CallLog) => void; notify: (message: string) => void }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playingId, setPlayingId] = useState<CallLog['id'] | null>(null)
  const recent = callLogs.filter(item => matches(query, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number, item.status, item.transcript])).slice(0, 6)
  const total = callLogs.length
  const confirmed = callLogs.filter(item => item.status?.trim().toLowerCase() === 'confirmed').length
  const avgDuration = avgCallDuration(callLogs)
  useEffect(() => {
    const el = audioRef.current
    return () => { el?.pause() }
  }, [])
  const toggleAudio = (item: CallLog) => {
    const el = audioRef.current
    if (!el || !item.audio_url) {
      onViewDetails(item)
      return
    }
    if (playingId === item.id && !el.paused) {
      el.pause()
      setPlayingId(null)
      return
    }
    if (el.getAttribute('src') !== item.audio_url) {
      el.src = item.audio_url
    }
    el.play()
      .then(() => setPlayingId(item.id))
      .catch(() => {
        setPlayingId(null)
        notify('Playback could not start for this recording.')
      })
  }
  return <>
    <audio ref={audioRef} hidden onEnded={() => setPlayingId(null)} onPause={() => setPlayingId(null)} onError={() => { setPlayingId(null); notify('Unable to load audio recording.') }} />
    <Heading title={`Welcome back, ${hospitalName}`} subtitle="AI Receptionist Daily Activity Overview"><Button icon="export" onClick={() => exportLogs(query ? recent : callLogs)}>Export Report</Button><Button icon="plus" primary onClick={onNew}>New Appointment</Button></Heading>
    <Metrics items={[
      ["Today's AI Calls", total, 'phone', `${callLogs.filter(item => !!item.audio_url).length} recordings stored`, 'trend', true],
      ['Appointments Booked Today', confirmed, 'calendar', `${total ? Math.round(confirmed / total * 100) : 0}% conversion rate`, 'chart', true],
      ['Missed Calls Saved', '100%', 'shield', 'Zero unanswered calls', 'check', true],
      ['Avg Call Duration', avgDuration, 'timer', 'Optimal patient interaction', 'clock'],
    ]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load call logs from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,2.43fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.43fr)_minmax(0,1fr)]">
      <section className={`${panel} overflow-hidden`}><div className="flex min-h-16 items-center justify-between gap-2 border-b border-line px-6"><h2 className="text-base font-semibold">Recent Appointments Booked by AI</h2><Badge dot tone="green">Live Feed</Badge></div>
        <Table headers={['Patient Name', 'Phone Number', 'Doctor', 'Date & Time', 'Status', 'Call Audio & Transcript']} compact min="min-w-[720px]">
          {loading ? <tr><td colSpan={6} className="text-center text-muted">Loading call logs...</td></tr> : recent.map(item => {
            const slot = formatCallTime(item.appointment_time, item.created_at)
            const hasAudio = Boolean(item.audio_url)
            const isPlaying = playingId === item.id
            return <tr key={item.id} className="last:border-b-0"><td className="font-semibold whitespace-nowrap">{item.patient_name || 'Unknown Caller'}</td><td className="whitespace-nowrap">{item.patient_phone || '—'}</td><td className="whitespace-nowrap"><Stack title={item.doctor_name || 'Not assigned'} sub={item.ai_number || undefined} /></td><td className="whitespace-nowrap">{slot.date}{slot.time && <div className="text-xs text-muted">{slot.time}</div>}</td><td><Badge>{item.status || 'Unknown'}</Badge></td><td><div className="flex items-center gap-2"><button type="button" onClick={() => toggleAudio(item)} className={`${center} min-h-8 gap-1 rounded-lg bg-brand px-2.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-deep`}><Icon name={hasAudio ? (isPlaying ? 'pause' : 'play') : 'eye'} size={10} />{hasAudio ? (isPlaying ? 'Pause' : 'Play Audio') : 'View Details'}</button>{hasAudio && <><Wave small /><IconButton icon="file" label={`View transcript for ${item.patient_name || 'caller'}`} onClick={() => onViewDetails(item)} /></>}</div></td></tr>
          })}
          {!loading && !recent.length && <Empty cols={6} />}
        </Table>
      </section>
      <Activity totalCalls={total} />
    </div>
  </>
}
function Wave({ small = false }: { small?: boolean }) {
  const heights = [8, 15, 25, 19, 32, 22, 12, 29, 19, 35, 16, 26, 8, 22, 32, 19, 12, 29, 15, 26, 8, 19, 29, 12, 22, 15, 32, 19, 8, 25]
  return <div aria-hidden="true" className={`flex items-end justify-between ${small ? 'h-6 w-6 shrink-0 gap-0.5 py-1' : 'h-14 gap-1 rounded-lg border border-line bg-canvas px-3 py-2'}`}>{(small ? heights.slice(0, 6) : heights).map((height, index) => <span key={index} className={`w-0.5 rounded-full ${index < 12 && !small ? 'bg-brand' : 'bg-teal-400'}`} style={{ height: small ? height / 1.85 : height }} />)}</div>
}
function Activity({ totalCalls }: { totalCalls: number }) {
  const times = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM']
  const shape = 'M26 171 C36 149 45 128 53 98 C61 67 69 73 78 92 C88 116 95 101 103 66 C110 31 119 40 125 78 C132 130 143 134 157 148 C174 165 174 180 185 169 C195 157 197 141 206 149 C214 157 214 192 228 199 C238 204 247 200 253 198'
  return <section className={`${panel} overflow-hidden`}>
    <div className="flex min-h-[84px] items-start justify-between gap-2 border-b border-line px-6 py-5"><div><h2 className="text-base font-semibold">AI Status &amp; Activity</h2><p className="mt-1 text-xs text-muted">Calls handled per hour, today</p></div><Badge dot tone="teal">Active</Badge></div>
    <div className="px-4 pt-3 pb-5"><svg role="img" aria-label="Calls per hour area chart. Highest activity in the late morning." viewBox="0 0 267 255" className="mx-auto block w-full max-w-[340px]">
      <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#0d9488" stopOpacity="0.09" /><stop offset="1" stopColor="#0d9488" stopOpacity="0.15" /></linearGradient></defs>
      {[0, 2, 4, 6].map((n, i) => <g key={n}><line x1="26" y1={226 - i * 55} x2="254" y2={226 - i * 55} stroke="#eaf0f5" /><text x="24" y={229 - i * 55} textAnchor="end" fill="#526683" fontSize="10">{n}</text></g>)}
      <path d={`${shape} L253 226H26Z`} fill="url(#area)" /><path d={shape} fill="none" stroke="#009688" strokeWidth="2.8" />
      {times.map((time, i) => <text key={time} x={24 + i * 22.7} y="237" fontSize="9" fill="#526683" transform={`rotate(29 ${24 + i * 22.7} 237)`}>{time}</text>)}
    </svg>
      <div className="mt-3 grid grid-cols-2 gap-3">{[['Total Calls Today', String(totalCalls)], ['Peak Hour', '10 AM']].map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-canvas px-4 py-3"><p className="mb-1 text-xs text-muted">{label}</p><b className="text-lg">{value}</b></div>)}</div>
    </div>
  </section>
}

function Appointments({ callLogs, loading, error, onRetry, query, onNew, exportLogs, onView }: { callLogs: CallLog[]; loading: boolean; error: string; onRetry: () => void; query: string; onNew: () => void; exportLogs: (items: CallLog[]) => void; onView: (item: CallLog) => void }) {
  const [tab, setTab] = useState('All')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [doctor, setDoctor] = useState('')
  const [page, setPage] = useState(1)
  const statuses = callStatusList(callLogs)
  const doctorsList = Array.from(new Set(callLogs.map(item => item.doctor_name).filter(Boolean)))
  const base = callLogs.filter(item =>
    (!doctor || item.doctor_name === doctor) &&
    matches(search, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number]) &&
    matches(query, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number, item.appointment_time, item.status, item.transcript])
  )
  const count = (status: string) => status === 'All' ? base.length : base.filter(item => item.status?.trim().toLowerCase() === status.toLowerCase()).length
  const filtered = base.filter(item =>
    (tab === 'All' || item.status?.trim().toLowerCase() === tab.toLowerCase()) &&
    (!statusFilter || item.status?.trim().toLowerCase() === statusFilter.toLowerCase())
  )
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 7)))
  return <>
    <Heading title="Appointments" subtitle="Manage AI-booked and front-desk appointments across all departments"><Button icon="export" onClick={() => exportLogs(filtered)}>Export</Button><Button icon="plus" primary onClick={onNew}>New Appointment</Button></Heading>
    <Metrics items={[["Today's Appointments", count('All'), 'calendar'], ['Confirmed', count('Confirmed'), 'check'], ['Pending Confirmation', count('Pending'), 'hourglass'], ['Cancelled / No-show', count('Cancelled'), 'user']]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load appointments from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <section className={`${panel} overflow-hidden`}>
      <div className="space-y-4 px-6 pt-5 pb-4">
        <Tabs items={['All', ...statuses].map(status => [status, `${status} ${count(status)}`])} value={tab} onChange={value => { setTab(value); setStatusFilter(''); setPage(1) }} />
        <div className="flex flex-wrap gap-3">
          <Select label="Status" value={statusFilter} onChange={value => { setStatusFilter(value); setTab('All'); setPage(1) }} options={[['', 'All Status'], ...statuses]} />
          <Select label="Doctor" value={doctor} onChange={value => { setDoctor(value); setPage(1) }} options={[['', 'All Doctors'], ...doctorsList]} />
          <Search value={search} onChange={value => { setSearch(value); setPage(1) }} placeholder="Search patient or phone..." className="w-56" />
        </div>
      </div>
      <Table headers={['Patient Name', 'Phone Number', 'Doctor', 'AI Number', 'Date & Time', 'Duration', 'Status', 'Actions']} min="min-w-[1050px]">
        {loading ? <tr><td colSpan={8} className="text-center text-muted">Loading appointments...</td></tr> : filtered.slice((current - 1) * 7, current * 7).map(item => {
          const slot = formatCallTime(item.appointment_time, item.created_at)
          return <tr key={item.id} className="hover:bg-canvas/60"><td><Stack title={item.patient_name || 'Unknown Caller'} sub={item.audio_url ? 'Audio available' : undefined} /></td><td className="whitespace-nowrap">{item.patient_phone || '—'}</td><td><Stack title={item.doctor_name || 'Not assigned'} /></td><td className="whitespace-nowrap">{item.ai_number || '—'}</td><td className="whitespace-nowrap">{slot.date}{slot.time && <div className="text-xs text-muted">{slot.time}</div>}</td><td className="whitespace-nowrap">{duration(Math.max(0, Math.round(Number(item.duration_seconds) || 0)))}</td><td><Badge>{item.status || 'Unknown'}</Badge></td><td><div className="flex justify-end"><IconButton icon="eye" label={`View ${item.patient_name || 'caller'}`} onClick={() => onView(item)} /></div></td></tr>
        })}
        {!loading && !filtered.length && <Empty cols={8} />}
      </Table>
      <Pagination count={filtered.length} size={7} page={current} onChange={setPage} label="appointments" />
    </section>
  </>
}

function Calls({ callLogs, loading, error, onRetry, query, selectedId, selectCall, autoPlay, notify, exportLogs }: { callLogs: CallLog[]; loading: boolean; error: string; onRetry: () => void; query: string; selectedId: CallLog['id'] | null; selectCall: (item: CallLog) => void; autoPlay: boolean; notify: (message: string) => void; exportLogs: (items: CallLog[]) => void }) {
  const [tab, setTab] = useState('All Calls')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [doctorFilter, setDoctorFilter] = useState('All Doctors')
  const [page, setPage] = useState(1)
  const statuses = callStatusList(callLogs)
  const doctorsList = Array.from(new Set(callLogs.map(item => item.doctor_name).filter(Boolean)))
  const calls = callLogs.filter(item =>
    (tab === 'All Calls' || item.status?.trim().toLowerCase() === tab.toLowerCase()) &&
    (statusFilter === 'All Status' || item.status?.trim().toLowerCase() === statusFilter.toLowerCase()) &&
    (doctorFilter === 'All Doctors' || item.doctor_name === doctorFilter) &&
    matches(search, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number]) &&
    matches(query, [item.patient_name, item.patient_phone, item.doctor_name, item.ai_number, item.status, item.transcript])
  )
  const current = Math.min(page, Math.max(1, Math.ceil(calls.length / 7)))
  const active = calls.find(item => item.id === selectedId) ?? calls[0]
  const recordingsCount = callLogs.filter(item => !!item.audio_url).length
  const transcriptsPct = callLogs.length ? `${Math.round(callLogs.filter(item => !!item.transcript?.trim()).length / callLogs.length * 100)}%` : '0%'
  return <>
    <Heading title="Call Logs & Recordings" subtitle="Review every AI-handled call, listen to recordings, and read transcripts"><Button icon="export" onClick={() => exportLogs(calls)}>Export Logs</Button><Button icon="download" primary disabled={!active?.audio_url} onClick={() => active && recording(active)}>Download Recording</Button></Heading>
    <Metrics items={[['Total Calls Today', callLogs.length, 'phone', 'Live call logs', 'trend', true], ['Recordings Stored', recordingsCount, 'disc', 'Audio URLs available', 'card'], ['Avg Call Duration', avgCallDuration(callLogs), 'timer', 'Optimal patient interaction', 'clock'], ['Transcripts Ready', transcriptsPct, 'file', 'Calls with transcript', 'check', true]]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load call logs from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
      <section className={`${panel} overflow-hidden`}>
        <div className="space-y-4 border-b border-line px-6 pt-5 pb-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold">Call Log</h2><Tabs value={tab} items={['All Calls', ...statuses].map(label => [label, label])} onChange={value => { setTab(value); setStatusFilter('All Status'); setPage(1) }} /></div>
          <div className="flex flex-wrap gap-3"><Search className="min-w-36 flex-1" value={search} onChange={value => { setSearch(value); setPage(1) }} placeholder="Search caller or number..." /><Select label="Call status" options={['All Status', ...statuses]} value={statusFilter} onChange={value => { setStatusFilter(value); setTab('All Calls'); setPage(1) }} /><Select className="max-w-44" label="Doctor" options={['All Doctors', ...doctorsList]} value={doctorFilter} onChange={value => { setDoctorFilter(value); setPage(1) }} /></div>
        </div>
        <Table headers={['Caller', 'Phone Number', 'Doctor', 'Status', 'Duration']} compact min="min-w-[560px]">
          {loading ? <tr><td colSpan={5} className="text-center text-muted">Loading call logs...</td></tr> : calls.slice((current - 1) * 7, current * 7).map(item => <tr key={item.id} onClick={() => selectCall(item)} className={`cursor-pointer hover:bg-mint ${active?.id === item.id ? 'bg-[#f4fbfa]' : ''}`}><td><button aria-pressed={active?.id === item.id} type="button" className="min-h-11 text-left" onClick={e => { e.stopPropagation(); selectCall(item) }}><Stack title={item.patient_name || 'Unknown Caller'} sub={item.ai_number || undefined} /></button></td><td className="whitespace-nowrap">{item.patient_phone || '—'}</td><td>{item.doctor_name || 'Not assigned'}</td><td><Badge>{item.status || 'Unknown'}</Badge></td><td className="whitespace-nowrap">{duration(Math.max(0, Math.round(Number(item.duration_seconds) || 0)))}</td></tr>)}
          {!loading && !calls.length && <Empty cols={5} />}
        </Table>
        <Pagination count={calls.length} size={7} page={current} onChange={setPage} label="calls" />
      </section>
      {active ? <Player key={active.id} call={active} autoplay={autoPlay && active.id === selectedId} notify={notify} /> : <div className={`${panel} p-6 text-muted`}>{loading ? 'Loading recording...' : 'No recording matches the current filters.'}</div>}
    </div>
  </>
}
function Player({ call, autoplay, notify }: { call: CallLog; autoplay: boolean; notify: (message: string) => void }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [length, setLength] = useState(0)
  const [speed, setSpeed] = useState(1)
  const play = () => {
    if (!call.audio_url) { notify('No audio recording available for this call.'); return }
    audio.current?.play().catch(() => notify('Playback could not start. Try Play again or download the recording.'))
  }
  useEffect(() => { if (autoplay && call.audio_url) void audio.current?.play().catch(() => {}) }, [autoplay, call.audio_url])
  const clock = (value: number) => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(Math.floor(value % 60)).padStart(2, '0')}`
  const created = formatCallTime(call.created_at)
  const slot = formatCallTime(call.appointment_time, call.created_at)
  const share = async () => {
    const parsed = parseTranscript(call.transcript, call.patient_name || 'Caller')
    const body = parsed.length ? parsed.map(line => `${line.speaker}: ${line.text}`).join('\n') : (call.transcript || 'No transcript available.')
    const text = `MediVoice AI transcript · ${call.patient_name || 'Unknown Caller'}\n${body}`
    try { await navigator.clipboard.writeText(text); notify('Transcript copied to clipboard') } catch { download(`transcript-${call.id}.txt`, text); notify('Transcript downloaded') }
  }
  return <section className={`${panel} overflow-hidden`}>
    <div className="flex items-start justify-between gap-2 border-b border-line p-6 py-5"><div><p className="mb-1 text-xs font-bold tracking-wide text-deep">NOW PLAYING</p><h2 className="text-base font-semibold">{call.patient_name || 'Unknown Caller'}</h2><p className="mt-1 text-xs text-muted">{call.patient_phone || '—'} · {created.date}{created.time ? `, ${created.time}` : ''}</p></div><Badge>{call.status || 'Unknown'}</Badge></div>
    <div className="space-y-4 px-6 py-5">
      <audio ref={audio} src={call.audio_url ?? undefined} preload="metadata" onLoadedMetadata={e => setLength(e.currentTarget.duration)} onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setPlaying(false)} />
      <div className="flex items-center gap-3"><button type="button" disabled={!call.audio_url} aria-label={playing ? 'Pause recording' : 'Play recording'} onClick={() => playing ? audio.current?.pause() : play()} className={`${center} size-11 rounded-full bg-brand text-white hover:bg-deep disabled:cursor-not-allowed disabled:opacity-45`}><Icon name={playing ? 'pause' : 'play'} /></button><div className="min-w-0 flex-1"><input aria-label="Seek in recording" type="range" min={0} max={length || 1} step={0.1} value={position} disabled={!call.audio_url} onChange={e => { if (audio.current) audio.current.currentTime = Number(e.target.value); setPosition(Number(e.target.value)) }} className="block h-4 w-full accent-brand disabled:opacity-45" /><div className="flex justify-between text-xs text-muted"><span>{clock(position)}</span><span>{clock(length)}</span></div></div><button aria-label={`Playback speed ${speed} times`} disabled={!call.audio_url} className="min-h-9 rounded-lg border border-line px-2 font-semibold text-muted hover:bg-canvas disabled:opacity-45" onClick={() => { const next = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 2 : 1; if (audio.current) audio.current.playbackRate = next; setSpeed(next) }}>{speed}x</button></div>
      <Wave />
      <div><h3 className="mb-4 text-xs font-bold tracking-wide text-muted">TRANSCRIPT</h3><TranscriptView transcript={call.transcript} patientName={call.patient_name || 'Caller'} /></div>
      <div><h3 className="mb-3 text-xs font-bold tracking-wide text-muted">EXTRACTED DETAILS</h3><div className="grid grid-cols-2 gap-3">{[['AI Number', call.ai_number || 'Not specified'], ['Doctor', call.doctor_name || 'Not assigned'], ['Preferred Slot', slot.time ? `${slot.date}, ${slot.time}` : slot.date], ['Booking', call.status || 'Unknown']].map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-canvas p-3"><p className="mb-1 text-xs text-muted">{label}</p><b className={value === 'Confirmed' ? 'text-deep' : ''}>{value}</b></div>)}</div></div>
    </div>
    <div className="grid grid-cols-2 gap-3 border-t border-line px-6 py-4"><Button icon="download" disabled={!call.audio_url} onClick={() => recording(call)}>Download</Button><Button icon="share" primary onClick={() => void share()}>Share</Button></div>
  </section>
}

function NewAppointmentForm({ doctors, currentAiNumber, onCreate, close }: { doctors: DoctorRow[]; currentAiNumber: string; onCreate: (input: { patient_name: string; patient_phone: string; doctor_name: string; appointment_time: string; transcript: string }) => Promise<boolean>; close: () => void }) {
  const [submitting, setSubmitting] = useState(false)
  const [customDoctor, setCustomDoctor] = useState(doctors[0]?.name ?? '')
  return <form className="grid gap-4 sm:grid-cols-2" onSubmit={async event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const get = (key: string) => String(form.get(key) ?? '').trim()
    const patient_name = get('name')
    const patient_phone = get('phone')
    const doctor_name = doctors.length ? get('doctor') : customDoctor.trim()
    const dateVal = get('date') || day()
    const timeVal = get('time') || '10:30'
    if (!patient_name || !patient_phone || !doctor_name) return
    setSubmitting(true)
    try {
      const ok = await onCreate({
        patient_name,
        patient_phone,
        doctor_name,
        appointment_time: `${dateVal}T${timeVal}:00`,
        transcript: get('notes'),
      })
      if (ok) close()
    } finally {
      setSubmitting(false)
    }
  }}>
    {!currentAiNumber && <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 sm:col-span-2">Select a hospital workspace before booking an appointment.</p>}
    <Field label="Patient name"><input className={`${field} w-full`} name="name" type="text" required placeholder="Full name" /></Field>
    <Field label="Phone number"><input className={`${field} w-full`} name="phone" type="tel" required placeholder="+91 98450 12345" /></Field>
    <Field label="Doctor">
      {doctors.length ? (
        <select className={`${field} w-full`} name="doctor" defaultValue={doctors[0]?.name}>
          {doctors.map(doctor => <option key={doctor.id} value={doctor.name}>{doctor.name} ({doctor.specialty})</option>)}
        </select>
      ) : (
        <input className={`${field} w-full`} name="doctor" required placeholder="Dr. Full Name" value={customDoctor} onChange={e => setCustomDoctor(e.target.value)} />
      )}
    </Field>
    <Field label="Date"><input className={`${field} w-full`} name="date" type="date" required defaultValue={day()} /></Field>
    <Field label="Time"><input className={`${field} w-full`} name="time" type="time" required defaultValue="10:30" /></Field>
    <div className="sm:col-span-2"><Field label="Notes (optional)"><textarea className={`${field} min-h-20 w-full py-2`} name="notes" placeholder="Reason for visit or front-desk notes" /></Field></div>
    <div className="flex justify-end gap-2 sm:col-span-2"><Button onClick={close} disabled={submitting}>Cancel</Button><Button primary type="submit" disabled={submitting || !currentAiNumber}>{submitting ? 'Creating...' : 'Create Appointment'}</Button></div>
  </form>
}
function DoctorFormModal({ initial, onSave, close, submitLabel }: { initial?: DoctorRow; onSave: (input: { name: string; specialty: string; timings: string; days: string; available: boolean }) => Promise<boolean>; close: () => void; submitLabel: string }) {
  const [submitting, setSubmitting] = useState(false)
  const [available, setAvailable] = useState(initial?.available ?? true)
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const specialty = String(data.get('specialty') ?? '').trim()
    const timings = String(data.get('timings') ?? '').trim()
    const days = String(data.get('days') ?? '').trim()
    if (!name || !specialty) return
    setSubmitting(true)
    try {
      const ok = await onSave({ name, specialty, timings, days, available })
      if (ok) close()
    } finally {
      setSubmitting(false)
    }
  }}>
    <Field label="Doctor name"><input name="name" className={`${field} w-full`} placeholder="Dr. Full Name" defaultValue={initial?.name ?? ''} required /></Field>
    <Field label="Specialty"><input name="specialty" className={`${field} w-full`} list="specialty-suggestions" placeholder="Cardiology" defaultValue={initial?.specialty ?? specialties[0]} required /><datalist id="specialty-suggestions">{specialties.map(s => <option key={s} value={s} />)}</datalist></Field>
    <Field label="Timings"><input name="timings" className={`${field} w-full`} placeholder="09:00 AM – 05:00 PM" defaultValue={initial?.timings ?? '09:00 AM – 05:00 PM'} /></Field>
    <Field label="Days"><input name="days" className={`${field} w-full`} placeholder="Mon, Tue, Wed, Thu, Fri" defaultValue={formatDoctorDays(initial?.days ?? 'Mon – Sat')} /></Field>
    <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-4 py-2"><span className="font-medium text-ink">Available for booking</span><Switch label="Doctor availability" checked={available} onChange={setAvailable} /></div>
    <div className="flex justify-end gap-2"><Button onClick={close} disabled={submitting}>Cancel</Button><Button primary type="submit" disabled={submitting}>{submitting ? 'Saving...' : submitLabel}</Button></div>
  </form>
}
function DeleteDoctorConfirm({ doctor, onDelete, close }: { doctor: DoctorRow; onDelete: (doctor: DoctorRow) => Promise<boolean>; close: () => void }) {
  const [submitting, setSubmitting] = useState(false)
  return <>
    <p className="mb-5 text-muted">{doctor.name} will be permanently removed from the doctors table.</p>
    <div className="flex justify-end gap-2">
      <Button onClick={close} disabled={submitting}>Cancel</Button>
      <Button primary disabled={submitting} onClick={async () => {
        setSubmitting(true)
        try {
          const ok = await onDelete(doctor)
          if (ok) close()
        } finally {
          setSubmitting(false)
        }
      }}>{submitting ? 'Removing...' : 'Remove Doctor'}</Button>
    </div>
  </>
}
function Doctors({ doctors, loading, error, onRetry, currentAiNumber, hospitalLabel, query, onAdd, onUpdate, onToggleAvailable, onDelete, setModal, close }: { doctors: DoctorRow[]; loading: boolean; error: string; onRetry: () => void; currentAiNumber: string; hospitalLabel?: string; query: string; onAdd: (input: { name: string; specialty: string; timings: string; days: string; available: boolean }) => Promise<boolean>; onUpdate: (doctor: DoctorRow) => Promise<boolean>; onToggleAvailable: (doctor: DoctorRow, available: boolean) => Promise<void>; onDelete: (doctor: DoctorRow) => Promise<boolean>; setModal: (modal: Modal) => void; close: () => void }) {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [selected, setSelected] = useState<DoctorRow['id'] | null>(doctors[0]?.id ?? null)
  const specialtyList = Array.from(new Set([...doctors.map(item => item.specialty).filter(Boolean)]))
  const filtered = doctors.filter(doctor =>
    (department === 'All' || doctor.specialty === department) &&
    matches(search, [doctor.name, doctor.specialty, doctor.timings, formatDoctorDays(doctor.days)]) &&
    matches(query, [doctor.name, doctor.specialty, doctor.timings, formatDoctorDays(doctor.days)])
  )
  const active = filtered.find(item => item.id === selected) ?? filtered[0]
  const openAdd = () => setModal({
    title: 'Add Doctor',
    content: <DoctorFormModal submitLabel="Add Doctor" onSave={onAdd} close={close} />,
  })
  const openEdit = (doctor: DoctorRow) => setModal({
    title: 'Edit Doctor',
    content: <DoctorFormModal initial={doctor} submitLabel="Save Changes" onSave={input => onUpdate({ ...doctor, name: input.name, specialty: input.specialty, timings: input.timings || null, days: input.days || null, available: input.available })} close={close} />,
  })
  const openDelete = (doctor: DoctorRow) => setModal({
    title: 'Remove Doctor?',
    content: <DeleteDoctorConfirm doctor={doctor} onDelete={onDelete} close={close} />,
  })
  const availableCount = doctors.filter(item => item.available).length
  const unavailableCount = doctors.length - availableCount
  return <>
    <Heading title="Doctors & Timings" subtitle={hospitalLabel ? `Consultation hours for ${hospitalLabel}` : 'Set consultation hours that the AI receptionist uses when booking patients'}>
      <Button primary icon="plus" disabled={!currentAiNumber} onClick={openAdd}>Add Doctor</Button>
    </Heading>
    <Metrics items={[
      ['Total Doctors', doctors.length, 'user', `${specialtyList.length} specialties`, 'shield'],
      ['Available Today', availableCount, 'user', 'Open for AI booking', 'check', true],
      ['Unavailable', unavailableCount, 'calendar', unavailableCount ? 'Paused from booking' : 'All doctors active', 'calendar'],
      ['Assigned AI Line', currentAiNumber ? 'Connected' : 'Unset', 'clock', currentAiNumber || 'Select a hospital workspace', 'bolt'],
    ]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load doctors from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    {!currentAiNumber && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Select a hospital workspace from the Super Admin portal to manage its live doctors.</div>}
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.655fr)_minmax(0,1fr)]">
      <section className={`${panel} overflow-hidden`}>
        <div className="space-y-3 border-b border-line px-6 py-5">
          <div className="flex justify-between"><h2 className="text-base font-semibold">Doctors</h2><span className="text-xs text-muted">{filtered.length} total</span></div>
          <Search placeholder="Search doctor or specialty..." value={search} onChange={setSearch} />
          <div className="flex flex-wrap gap-2">
            {['All', ...specialtyList].map(dept => <button key={dept} type="button" aria-pressed={department === dept} onClick={() => setDepartment(dept)} className={`min-h-7 rounded-full border px-3 text-xs font-medium ${department === dept ? 'border-brand bg-brand text-white' : 'border-line text-slate-700 hover:bg-canvas'}`}>{dept}</button>)}
          </div>
        </div>
        <div className="max-h-[420px] overflow-auto">
          {loading ? (
            <p className="p-6 text-center text-muted">Loading doctors...</p>
          ) : filtered.length ? (
            filtered.map(doctor => (
              <div key={doctor.id} onClick={() => setSelected(doctor.id)} className={`flex min-h-[73px] w-full cursor-pointer items-center gap-3 border-b border-l-4 border-b-line py-3 pr-4 pl-5 text-left last:border-b-0 ${doctor.id === active?.id ? 'border-l-brand bg-[#f4fbfa]' : 'border-l-transparent hover:bg-canvas'}`}>
                <span className={`${center} size-10 rounded-full font-semibold ${active?.id === doctor.id ? 'bg-[#c7f8ee] text-deep' : 'bg-soft text-slate-700'}`}>{initials(doctor.name || 'DR')}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{doctor.name}</p>
                  <p className="truncate text-xs text-muted">{doctor.specialty} · {doctor.timings || 'Hours not set'}</p>
                </div>
                <Badge dot tone={doctor.available ? 'green' : 'gray'}>{doctor.available ? 'Available' : 'Unavailable'}</Badge>
              </div>
            ))
          ) : (
            <p className="p-6 text-muted">No doctors found for this hospital. Click &ldquo;Add Doctor&rdquo; to create one.</p>
          )}
        </div>
      </section>
      {active ? (
        <section className={`${panel} overflow-hidden`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-5">
            <div>
              <h2 className="text-base font-semibold">{active.name}</h2>
              <p className="mt-1 text-xs text-muted">{active.specialty} · {active.ai_number}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button icon="edit" onClick={() => openEdit(active)}>Edit</Button>
              <IconButton icon="trash" boxed label={`Remove ${active.name}`} onClick={() => openDelete(active)} />
            </div>
          </div>
          <div className="space-y-5 p-6">
            <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3">
              <div>
                <p className="font-semibold text-ink">AI Booking Availability</p>
                <p className="text-xs text-muted">{active.available ? 'The AI receptionist can book appointments for this doctor.' : 'Temporarily paused from new AI bookings.'}</p>
              </div>
              <Switch label={`Toggle availability for ${active.name}`} checked={active.available} onChange={next => { void onToggleAvailable(active, next) }} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-muted">Consultation Timings</p>
                <p className="mt-2 inline-flex items-center gap-2 font-semibold text-deep"><Icon name="clock" size={14} />{active.timings || 'Not configured'}</p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-muted">Specialty</p>
                <p className="mt-2 font-semibold text-ink">{active.specialty || '—'}</p>
              </div>
            </div>
            <div>
              <p className="mb-2.5 text-xs font-bold tracking-wide text-muted uppercase">Available Days</p>
              <div className="flex flex-wrap gap-2">
                {doctorDayList(active.days).length ? doctorDayList(active.days).map(dayLabel => (
                  <span key={dayLabel} className={`${center} rounded-lg border border-teal-200 bg-mint px-3 py-1.5 text-xs font-semibold text-deep`}>{dayLabel}</span>
                )) : <span className="text-sm text-muted">No days specified</span>}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className={`${panel} grid min-h-[260px] place-items-center p-6 text-center text-muted`}>
          <div>
            <p className="font-semibold text-ink">{loading ? 'Loading doctor schedule...' : 'No doctor selected'}</p>
            <p className="mt-1 text-sm">{currentAiNumber ? 'Add or select a doctor to manage timings and availability.' : 'Switch into a hospital workspace to view its doctors.'}</p>
          </div>
        </section>
      )}
    </div>
  </>
}

function EditHospitalForm({ item, onUpdate, close }: { item: Hospital; onUpdate: (item: Hospital) => Promise<boolean>; close: () => void }) {
  const [submitting, setSubmitting] = useState(false)
  const [aiNumber, setAiNumber] = useState(item.ai_number)
  const validAI = isValidIndianPhone(aiNumber)
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim()
    if (!name || !isValidIndianPhone(aiNumber)) return
    const ai_number = normalizePhoneNumber(aiNumber)
    setSubmitting(true)
    try {
      const ok = await onUpdate({ ...item, name, ai_number, category: String(data.get('category')), plan: String(data.get('plan')), status: String(data.get('status')), admin_email: String(data.get('admin_email') ?? '').trim().toLowerCase() || null })
      if (ok) close()
    } finally {
      setSubmitting(false)
    }
  }}>
    <Field label="Hospital Name"><input className={`${field} w-full`} name="name" defaultValue={item.name} required /></Field>
    <Field label="Assigned AI Number"><div className="flex items-center gap-2"><input className={`${field} min-w-0 flex-1`} name="number" type="tel" value={aiNumber} onChange={event => setAiNumber(sanitizeIndianPhoneInput(event.target.value))} required /><div className="shrink-0">{aiNumber.trim() && <Badge dot tone={validAI ? 'green' : 'amber'}>{validAI ? 'Format valid' : 'Enter 10-digit number'}</Badge>}</div></div></Field>
    <Field label="Admin Login Email (optional)"><input className={`${field} w-full`} name="admin_email" type="email" placeholder="admin@hospital.com" defaultValue={item.admin_email ?? ''} /></Field>
    <Field label="Category"><select className={`${field} w-full`} name="category" defaultValue={item.category}>{categories.map(value => <option key={value}>{value}</option>)}</select></Field>
    <Field label="Plan"><select className={`${field} w-full`} name="plan" defaultValue={item.plan}>{plans.map(([title]) => <option key={title}>{title}</option>)}</select></Field>
    <Field label="Status"><select className={`${field} w-full`} name="status" defaultValue={item.status}>{['Active', 'Paused', 'Pending'].map(value => <option key={value}>{value}</option>)}</select></Field>
    <div className="flex justify-end gap-2"><Button onClick={close} disabled={submitting}>Cancel</Button><Button primary type="submit" disabled={submitting || !validAI}>{submitting ? 'Saving...' : 'Save Changes'}</Button></div>
  </form>
}
function DeleteHospitalConfirm({ item, onDelete, close }: { item: Hospital; onDelete: (item: Hospital) => Promise<boolean>; close: () => void }) {
  const [submitting, setSubmitting] = useState(false)
  return <>
    <p className="mb-5 text-muted">{item.name} will be permanently removed from the hospitals database.</p>
    <div className="flex justify-end gap-2">
      <Button onClick={close} disabled={submitting}>Cancel</Button>
      <Button primary disabled={submitting} onClick={async () => {
        setSubmitting(true)
        try {
          const ok = await onDelete(item)
          if (ok) close()
        } finally {
          setSubmitting(false)
        }
      }}>{submitting ? 'Removing...' : 'Remove Hospital'}</Button>
    </div>
  </>
}
function SuperAdminOverview({ hospitals, callLogs, loading, error, onRetry, onOnboard, onViewAll, onOpenWorkspace, setModal }: { hospitals: Hospital[]; callLogs: CallLog[]; loading: boolean; error: string; onRetry: () => void; onOnboard: () => void; onViewAll: () => void; onOpenWorkspace: (hospital: Hospital) => void; setModal: (modal: Modal) => void }) {
  const active = hospitals.filter(item => item.status === 'Active').length
  const pending = hospitals.filter(item => item.status === 'Pending').length
  const paused = hospitals.filter(item => item.status === 'Paused').length
  const totalCalls = callLogs.length
  const confirmed = callLogs.filter(c => c.status === 'Confirmed').length
  const conversion = totalCalls ? Math.round((confirmed / totalCalls) * 100) : 0
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = day(i - 6)
    const label = new Date(`${key}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })
    const dayCalls = callLogs.filter(item => item.created_at?.slice(0, 10) === key)
    return {
      key,
      label,
      total: dayCalls.length,
      confirmed: dayCalls.filter(c => c.status === 'Confirmed').length,
    }
  })
  const maxBar = Math.max(1, ...days.map(d => d.total))
  const statusRows = [
    ['Active', active, 'bg-emerald-500'],
    ['Pending', pending, 'bg-amber-500'],
    ['Paused', paused, 'bg-slate-400'],
  ] as const
  return <>
    <Heading title="Platform Overview" subtitle="Live metrics, call trends, and recent activity across all hospitals">
      <Button onClick={onViewAll}>View Directory</Button>
      <Button icon="plus" primary onClick={onOnboard}>Onboard New Hospital</Button>
    </Heading>
    <Metrics items={[
      ['Total Active Hospitals', active, 'building', `${hospitals.length} registered`, 'trend', true],
      ['Total AI Calls Handled', totalCalls.toLocaleString('en-IN'), 'phone', `Avg ${avgCallDuration(callLogs)}`, 'trend', true],
      ['Total Appointments Booked', confirmed.toLocaleString('en-IN'), 'calendar', `${conversion}% conversion`, 'trend', true],
      ['Monthly Recurring Revenue', `₹${(active * 7000).toLocaleString('en-IN')}`, 'rupee', 'Target: ₹100k', 'chart'],
    ]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load live platform data: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <section className={`${panel} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-5">
          <div>
            <h2 className="text-base font-semibold">Platform Call &amp; Appointment Trends</h2>
            <p className="mt-0.5 text-xs text-muted">Last 7 days of live AI calls and confirmed bookings</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-teal-200" />AI Calls</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand" />Confirmed</span>
            <Badge dot tone="teal">Live</Badge>
          </div>
        </div>
        <div className="p-6">
          <div className="grid h-48 grid-cols-7 items-end gap-3 border-b border-line pb-3" role="img" aria-label="7-day bar chart comparing total AI calls and confirmed appointments">
            {days.map(entry => (
              <div key={entry.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-semibold text-muted">{entry.total > 0 ? entry.total : ''}</span>
                <div className="flex h-[calc(100%-1.5rem)] w-full max-w-12 items-end justify-center gap-1">
                  <div title={`${entry.total} AI calls`} className="w-1/2 rounded-t-md bg-teal-200 transition-all" style={{ height: `${entry.total ? Math.max(8, Math.round((entry.total / maxBar) * 100)) : 4}%` }} />
                  <div title={`${entry.confirmed} confirmed`} className="w-1/2 rounded-t-md bg-brand transition-all" style={{ height: `${entry.confirmed ? Math.max(8, Math.round((entry.confirmed / maxBar) * 100)) : 4}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-3 text-center text-xs font-medium text-muted">
            {days.map(entry => <span key={entry.key}>{entry.label}</span>)}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ['Conversion Rate', `${conversion}%`, `${confirmed} of ${totalCalls} calls`],
              ['Avg Call Duration', avgCallDuration(callLogs), 'Across all hospitals'],
              ['Pending Activation', String(pending), `${active} active · ${paused} paused`],
            ].map(([label, value, sub]) => (
              <div key={label} className="rounded-lg border border-line bg-canvas px-4 py-3">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 text-lg font-bold text-ink">{value}</p>
                <p className="mt-0.5 text-xs text-muted">{sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-2.5 border-t border-line pt-5">
            <p className="text-xs font-bold tracking-wide text-muted uppercase">Hospital Status Breakdown</p>
            {statusRows.map(([label, count, color]) => (
              <div key={label} className="flex items-center gap-3 text-sm">
                <span className="w-16 font-medium text-slate-700">{label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${hospitals.length ? Math.round((count / hospitals.length) * 100) : 0}%` }} />
                </div>
                <span className="w-8 text-right font-semibold text-ink">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className={`${panel} overflow-hidden`}>
        <div className="flex items-center justify-between gap-2 border-b border-line px-6 py-5">
          <div>
            <h2 className="text-base font-semibold">Recent Hospital Activity</h2>
            <p className="mt-0.5 text-xs text-muted">Latest hospitals registered on MediVoice AI</p>
          </div>
          <span className="text-xs font-medium text-muted">{hospitals.length} total</span>
        </div>
        <div className="divide-y divide-line">
          {loading && !hospitals.length ? (
            <p className="p-6 text-center text-sm text-muted">Loading recent activity...</p>
          ) : hospitals.length ? (
            hospitals.slice(0, 5).map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setModal({ title: item.name, content: <div className="space-y-4"><Stack title={item.category} sub={item.ai_number} /><Stack title={`Plan: ${item.plan || '—'}`} sub={item.admin_email ? `Admin login: ${item.admin_email}` : `${(item.calls ?? 0).toLocaleString()} calls this month`} /><Badge dot>{item.status}</Badge><div className="flex justify-end"><Button primary icon="right" onClick={() => onOpenWorkspace(item)}>Open Workspace</Button></div></div> })}
                className="flex w-full items-center justify-between gap-3 px-6 py-3.5 text-left transition-colors hover:bg-canvas"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{item.name}</p>
                  <p className="truncate text-xs text-muted">{item.category} · {item.ai_number}</p>
                </div>
                <Badge dot>{item.status}</Badge>
              </button>
            ))
          ) : (
            <p className="p-6 text-center text-sm text-muted">No hospitals registered yet.</p>
          )}
        </div>
        <div className="space-y-3 border-t border-line bg-canvas p-5">
          <p className="text-xs font-bold tracking-wide text-muted uppercase">Quick Actions</p>
          <Button icon="plus" primary onClick={onOnboard} className="w-full">Onboard New Hospital</Button>
          <button type="button" onClick={onViewAll} className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-deep transition-colors hover:bg-mint">
            View All Hospitals →
          </button>
        </div>
      </section>
    </div>
  </>
}
function Hospitals({ hospitals, callLogs, loading, error, onRetry, query, onOnboard, onOpenWorkspace, onToggleStatus, onUpdate, onDelete, close, setModal }: { hospitals: Hospital[]; callLogs: CallLog[]; loading: boolean; error: string; onRetry: () => void; query: string; onOnboard: () => void; onOpenWorkspace: (hospital: Hospital) => void; onToggleStatus: (item: Hospital, nextStatus: 'Active' | 'Paused') => Promise<void>; onUpdate: (item: Hospital) => Promise<boolean>; onDelete: (item: Hospital) => Promise<boolean>; close: () => void; setModal: (modal: Modal) => void }) {
  const [tab, setTab] = useState('All')
  const [status, setStatus] = useState('All Status')
  const [category, setCategory] = useState('All Categories')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const matching = hospitals.filter(item => (category === 'All Categories' || item.category === category) && matches(search, [item.name, item.ai_number, item.category, item.plan, item.admin_email]) && matches(query, [item.name, item.ai_number, item.category, item.plan, item.admin_email, item.status]))
  const filtered = matching.filter(item => (status === 'All Status' || item.status === status) && (tab === 'All' || item.status === tab))
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 6)))
  const active = hospitals.filter(item => item.status === 'Active').length
  const totalCalls = callLogs.length
  const confirmed = callLogs.filter(c => c.status === 'Confirmed').length
  const conversion = totalCalls ? Math.round((confirmed / totalCalls) * 100) : 0
  const edit = (item: Hospital) => setModal({ title: 'Edit Hospital', content: <EditHospitalForm item={item} onUpdate={onUpdate} close={close} /> })
  return <>
    <Heading title="Hospitals Management" subtitle="Monitor, manage, and onboard healthcare clients across the platform"><Button icon="plus" primary onClick={onOnboard}>Onboard New Hospital</Button></Heading>
    <Metrics items={[[ 'Total Active Hospitals', active, 'building', `${hospitals.length} registered`, 'trend', true], ['Total AI Calls Handled', totalCalls.toLocaleString('en-IN'), 'phone', `Avg ${avgCallDuration(callLogs)}`, 'trend', true], ['Total Appointments Booked', confirmed.toLocaleString('en-IN'), 'calendar', `${conversion}% conversion`, 'trend', true], ['Monthly Recurring Revenue', `₹${(active * 7000).toLocaleString('en-IN')}`, 'rupee', 'Target: ₹100k', 'chart']]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load hospitals from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <section className={`${panel} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-3 px-6 py-5"><h2 className="mr-auto text-base font-semibold whitespace-nowrap">Registered Hospitals</h2><Tabs items={['All', 'Active', 'Pending'].map(entry => [entry, `${entry === 'All' ? 'All Hospitals' : entry} (${entry === 'All' ? matching.length : matching.filter(item => item.status === entry).length})`])} value={tab} onChange={value => { setTab(value); setStatus('All Status'); setPage(1) }} />
        <Search value={search} onChange={value => { setSearch(value); setPage(1) }} placeholder="Search hospital..." className="w-48" /><Select label="Hospital category" options={['All Categories', ...categories]} value={category} onChange={value => { setCategory(value); setPage(1) }} /><Select label="Hospital status" options={['All Status', 'Active', 'Paused', 'Pending']} value={status} onChange={value => { setStatus(value); setTab('All'); setPage(1) }} />
      </div>
      <Table headers={['Hospital Name', 'Assigned AI Number', 'Calls This Month', 'Status', 'Actions']} min="min-w-[890px]">
        {loading ? <tr><td colSpan={5} className="text-center text-muted">Loading hospitals...</td></tr> : filtered.slice((current - 1) * 6, current * 6).map(item => <tr key={item.id}><td><Stack title={item.name} sub={item.plan ? `${item.category} · ${item.plan}` : item.category} /></td><td>{item.ai_number}</td><td><div className="flex items-center gap-4"><b className="w-11">{(item.calls ?? 0).toLocaleString('en-IN')}</b><div className="h-1.5 w-32 rounded-full bg-soft"><div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.min(100, (item.calls ?? 0) / 14)}%` }} /></div></div></td><td><Badge dot>{item.status}</Badge></td><td><div className="flex items-center justify-end gap-0.5">
          <button type="button" onClick={() => onOpenWorkspace(item)} className={`${center} mr-1 min-h-8 gap-1 rounded-lg border border-teal-200 bg-mint px-2.5 text-xs font-semibold whitespace-nowrap text-deep transition-colors hover:border-brand hover:bg-brand hover:text-white`}>Open Workspace</button>
          <Switch checked={item.status === 'Active'} label={`Activate ${item.name}`} onChange={enabled => { void onToggleStatus(item, enabled ? 'Active' : 'Paused') }} />
          <IconButton icon="eye" label={`View ${item.name}`} onClick={() => setModal({ title: item.name, content: <div className="space-y-4"><Stack title={item.category} sub={item.ai_number} /><Stack title={`Plan: ${item.plan || '—'}`} sub={item.admin_email ? `Admin login: ${item.admin_email}` : `${(item.calls ?? 0).toLocaleString()} calls this month`} /><Badge dot>{item.status}</Badge><div className="flex justify-end"><Button primary icon="right" onClick={() => onOpenWorkspace(item)}>Open Workspace</Button></div></div> })} />
          <IconButton icon="edit" label={`Edit ${item.name}`} onClick={() => edit(item)} />
          <IconButton icon="trash" label={`Remove ${item.name}`} onClick={() => setModal({ title: 'Remove Hospital?', content: <DeleteHospitalConfirm item={item} onDelete={onDelete} close={close} /> })} />
        </div></td></tr>)}
        {!loading && !filtered.length && <Empty cols={5} />}
      </Table>
      <Pagination count={filtered.length} page={current} size={6} onChange={setPage} label="hospitals" />
    </section>
  </>
}

type OnboardData = typeof defaultHospital
const formatDoctorDays = (days: DoctorRow['days']): string => {
  if (!days) return 'Mon – Sat'
  if (Array.isArray(days)) return days.filter(Boolean).join(', ') || 'Mon – Sat'
  return days
}
const doctorDayList = (days: DoctorRow['days']): string[] => {
  if (!days) return []
  if (Array.isArray(days)) return days.map(d => d.trim()).filter(Boolean)
  return days.split(/[,|]+/).map(d => d.trim()).filter(Boolean)
}
const getLanguageTemplates = (lang: string, hospitalName: string): { greeting: string; fallback: string } => {
  const templates: Record<string, { greeting: string; fallback: string }> = {
    English: {
      greeting: `Good morning, ${hospitalName}. How can I help you today?`,
      fallback: 'Please leave your name, phone number, and preferred time. Our front desk will call you back when the clinic reopens.',
    },
    Hindi: {
      greeting: `नमस्ते, ${hospitalName} में आपका स्वागत है। आज मैं आपकी क्या सहायता कर सकता हूँ?`,
      fallback: 'कृपया अपना नाम, फ़ोन नंबर और पसंदीदा समय छोड़ दें। क्लिनिक खुलने पर हमारी टीम आपको वापस कॉल करेगी।',
    },
    Tamil: {
      greeting: `வணக்கம், ${hospitalName}-க்கு உங்களை வரவேற்கிறோம். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?`,
      fallback: 'தயவுசெய்து உங்கள் பெயர், தொலைபேசி எண் மற்றும் விருப்பமான நேரத்தைக் குறிப்பிடவும். கிளினிக் மீண்டும் திறந்தவுடன் எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்.',
    },
    Telugu: {
      greeting: `నమస్కారం, ${hospitalName} కి స్వాగతం. ఈ రోజు నేను మీకు ఎలా సహాయపడగలను?`,
      fallback: 'దయచేసి మీ పేరు, ఫోన్ నంబర్ మరియు మీకు అనుకూలమైన సమయాన్ని తెలియజేయండి. క్లినిక్ తిరిగి తెరిచిన తర్వాత మా బృందం మీకు తిరిగి కాల్ చేస్తుంది.',
    },
    Kannada: {
      greeting: `ನಮಸ್ಕಾರ, ${hospitalName} ಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?`,
      fallback: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು, ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ನಿಮಗೆ ಅನುಕೂಲಕರವಾದ ಸಮಯವನ್ನು ತಿಳಿಸಿ. ಕ್ಲಿನಿಕ್ ಮತ್ತೆ ತೆರೆದ ನಂತರ ನಮ್ಮ ತಂಡವು ನಿಮಗೆ ಮರಳಿ ಕರೆ ಮಾಡುತ್ತದೆ.',
    },
    Marathi: {
      greeting: `नमस्कार, ${hospitalName} मध्ये आपले स्वागत आहे. आज मी तुम्हाला कशी मदत करू शकतो?`,
      fallback: 'कृपया तुमचे नाव, फोन नंबर आणि सोयीची वेळ सांगा. क्लिनिक पुन्हा उघडल्यावर आमची टीम तुम्हाला परत कॉल करेल.',
    },
  }
  return templates[lang] ?? templates.English
}
const defaultAISettingsFor = (hospitalName: string, aiNumber: string): AISettingsRow => {
  const { greeting, fallback } = getLanguageTemplates('English', hospitalName)
  return {
    ai_number: aiNumber,
    greeting_message: greeting,
    language: 'English',
    voice_type: 'Aria · Warm & professional',
    after_hours_fallback: fallback,
  }
}
const defaultHospital = {
  name: '', category: 'Multi-Specialty', registration: '', phone: '',
  city: '', state: '', address: '',
  contact: '', designation: 'Hospital Administrator', email: '', adminEmail: '', tempPassword: '', mobile: '',
  aiNumber: '', agent: '', emergency: '', language: 'English',
  languages: ['English', 'Hindi', 'Tamil'], departments: specialties.slice(0, 4), plan: 'Professional', cycle: 'Monthly',
}
function PlanCards({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="grid gap-3 sm:grid-cols-3">{plans.map(([title, price, label]) => <button key={title} type="button" aria-pressed={value === title} onClick={() => onChange(title)} className={`relative min-w-0 rounded-xl border p-4 text-left ${value === title ? 'border-brand bg-[#f4fbfa] ring-1 ring-brand' : 'border-line hover:bg-canvas'}`}><span className="block font-semibold">{title}</span>{value === title && <span className={`${center} absolute top-3 right-3 size-5 rounded-full bg-brand text-white`}><Icon name="check" size={13} /></span>}<span className="mt-2 block text-lg font-bold">{price}{price !== 'Custom' && <small className="ml-1 text-xs font-medium text-muted">/ mo</small>}</span><span className="mt-0.5 block text-xs text-muted">{label}</span></button>)}</div>
}
function Onboard({ draft, onDraft, cancel, onCreate, notify }: { draft: OnboardData | null; onDraft: (item: OnboardData) => void; cancel: () => void; onCreate: (item: OnboardData) => Promise<boolean>; notify: (text: string) => void }) {
  const [value, setValue] = useState<OnboardData>(() => ({
    ...(draft ?? defaultHospital),
    tempPassword: draft?.tempPassword?.trim() ? draft.tempPassword : generateTempPassword(),
  }))
  const [step, setStep] = useState(2)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const sections = useRef<Array<HTMLElement | null>>([])
  const update = <K extends keyof OnboardData,>(key: K, next: OnboardData[K]) => { setValue(old => ({ ...old, [key]: next })); setError('') }
  const inputPlaceholders: Partial<Record<Exclude<keyof OnboardData, 'languages' | 'departments'>, string>> = {
    name: 'e.g., City Care Hospital',
    registration: 'e.g., MH-HOSP-2026-0148 (Optional)',
    phone: 'e.g., +91 20 4567 1200',
    city: 'e.g., Pune',
    state: 'e.g., Maharashtra',
    contact: 'e.g., Sunita Rao',
    email: 'e.g., name@hospital.com',
    mobile: '+91 98765 43210',
    aiNumber: '+91 98765 43210',
    agent: 'e.g., Aria',
    emergency: '+91 98765 43210',
  }
  const input = (key: Exclude<keyof OnboardData, 'languages' | 'departments'>, label: string, type = 'text') => {
    const required = key === 'name' || key === 'contact' || key === 'aiNumber'
    return <Field label={required ? <>{label} <span className="text-red-600">*</span></> : label}><input type={type} required={required} placeholder={inputPlaceholders[key]} className={`${field} w-full`} value={value[key]} onChange={e => update(key, key === 'aiNumber' ? sanitizeIndianPhoneInput(e.target.value) : e.target.value)} /></Field>
  }
  const select = (key: 'category' | 'designation' | 'language' | 'cycle', label: string, options: string[]) => <Field label={label}><Select value={value[key]} onChange={next => { update(key, next); if (key === 'language' && !value.languages.includes(next)) update('languages', [...value.languages, next]) }} label={label} options={options} /></Field>
  const tags = (key: 'languages' | 'departments', label: string, options: string[]) => <div className="sm:col-span-2"><p className="mb-2 font-medium text-muted">{label}</p><div className="flex flex-wrap gap-2">{options.map(option => <button type="button" key={option} aria-pressed={value[key].includes(option)} onClick={() => { if (key === 'languages' && option === value.language) return; update(key, value[key].includes(option) ? value[key].filter(item => item !== option) : [...value[key], option]) }} className={`${center} min-h-9 rounded-full border px-3 font-medium ${value[key].includes(option) ? 'border-teal-200 bg-mint text-deep' : 'border-line text-slate-700 hover:bg-canvas'}`}><Icon name={value[key].includes(option) ? 'check' : 'plus'} size={13} />{option}</button>)}</div></div>
  const jump = (index: number) => { setStep(index); sections.current[index]?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); sections.current[index]?.focus({ preventScroll: true }) }
  const validAI = isValidIndianPhone(value.aiNumber)
  const validAdminEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.adminEmail.trim())
  const validTempPassword = value.tempPassword.trim().length >= 6
  const checks: [string, boolean][] = [
    ['Hospital Name', !!value.name.trim()],
    ['Full Name', !!value.contact.trim()],
    ['Admin Login Email', validAdminEmail],
    ['Temporary Password', validTempPassword],
    ['Assigned AI Number', validAI],
  ]
  const canSubmit = checks.every(([, valid]) => valid)
  const copyTempPassword = async () => {
    if (!value.tempPassword.trim()) { notify('Generate or enter a temporary password first.'); return }
    try { await navigator.clipboard.writeText(value.tempPassword); notify('Temporary password copied') } catch { notify('Could not copy password.') }
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validAI) { setError('Enter a valid 10-digit Indian AI number.'); return }
    if (!value.adminEmail.trim()) { setError('Admin Login Email is required to create the hospital login account.'); return }
    if (!validAdminEmail) { setError('Enter a valid Admin Login Email address.'); return }
    if (!value.tempPassword.trim()) { setError('Temporary Password is required.'); return }
    if (!validTempPassword) { setError('Temporary Password must be at least 6 characters.'); return }
    if (!checks.every(([, valid]) => valid)) { setError('Complete all required fields before creating the hospital.'); return }
    setSubmitting(true)
    try { await onCreate(value) } finally { setSubmitting(false) }
  }
  const stepNames = ['Hospital Details', 'Admin Contact', 'AI Setup', 'Plan & Billing']
  const blocks: [string, string, ReactNode][] = [
    ['Hospital Information', 'Legal and contact details of the healthcare client', <>{input('name', 'Hospital Name')}{select('category', 'Category', categories)}{input('registration', 'Registration Number (Optional)')}{input('phone', 'Main Phone', 'tel')}{input('city', 'City')}{input('state', 'State')}<div className="sm:col-span-2"><Field label="Full Address"><textarea placeholder="e.g., 14 Residency Road, Shivajinagar, Pune 411005" className={`${field} min-h-16 w-full py-2`} value={value.address} onChange={e => update('address', e.target.value)} /></Field></div></>],
    ['Primary Admin Contact', 'The person who manages this hospital on the portal', <>{input('contact', 'Full Name')}{select('designation', 'Designation', ['Hospital Administrator', 'Medical Director', 'Operations Manager'])}{input('email', 'Work Email', 'email')}{input('mobile', 'Mobile Number', 'tel')}<Field label={<>Admin Login Email <span className="text-red-600">*</span></>}><input type="email" required placeholder="admin@hospital.com" className={`${field} w-full`} value={value.adminEmail} onChange={e => update('adminEmail', e.target.value)} /></Field><Field label={<>Temporary Password <span className="text-red-600">*</span></>}><div className="flex items-center gap-2"><input type="text" required minLength={6} placeholder="Med@1234" className={`${field} min-w-0 flex-1 font-mono`} value={value.tempPassword} onChange={e => update('tempPassword', e.target.value)} /><Button onClick={() => update('tempPassword', generateTempPassword())}>Generate</Button><IconButton icon="copy" boxed label="Copy temporary password" onClick={() => { void copyTempPassword() }} /></div></Field><p className="text-xs text-muted sm:col-span-2">Required to automatically create the hospital’s Supabase Auth login without signing you out.</p></>],
    ['AI Receptionist Setup', 'Number, voice identity, languages and departments the AI will handle', <><div className="flex items-end gap-2"><div className="flex-1">{input('aiNumber', 'Assigned AI Number', 'tel')}</div><div className="flex h-10 items-center">{value.aiNumber.trim() && <Badge dot tone={validAI ? 'green' : 'amber'}>{validAI ? 'Format valid' : 'Enter 10-digit number'}</Badge>}</div></div>{input('agent', 'AI Agent Name')}{input('emergency', 'Emergency Escalation Number', 'tel')}{select('language', 'Primary Language', languages)}{tags('languages', 'Languages', languages)}{tags('departments', 'Departments', specialties)}</>],
    ['Plan & Billing', 'Choose the subscription this hospital starts on', <><div className="sm:col-span-2"><PlanCards value={value.plan} onChange={plan => update('plan', plan)} /></div>{select('cycle', 'Billing Cycle', ['Monthly', 'Annually'])}</>],
  ]
  return <form onSubmit={e => { void submit(e) }}>
    <Heading title="Onboard New Hospital" subtitle="Set up a new healthcare client and assign its AI receptionist number"><Button onClick={() => onDraft(value)}>Save as Draft</Button><Button icon="check" primary type="submit" disabled={submitting || !canSubmit}>{submitting ? 'Creating...' : 'Create Hospital'}</Button></Heading>
    <div className={`${panel} mb-6 grid grid-cols-2 gap-3 p-5 xl:grid-cols-4`}>{stepNames.map((name, i) => <button type="button" key={name} aria-current={i === step ? 'step' : undefined} onClick={() => jump(i)} className="flex min-h-11 items-center gap-3 rounded-lg text-left hover:bg-canvas"><span className={`${center} size-9 rounded-full border font-bold ${i < step ? 'border-brand bg-brand text-white' : i === step ? 'border-2 border-brand text-deep' : 'border-line bg-soft text-muted'}`}>{i < step ? <Icon name="check" /> : i + 1}</span><span><span className={`block text-xs font-bold ${i <= step ? 'text-deep' : 'text-muted'}`}>{i === step ? 'CURRENT' : `STEP ${i + 1}`}</span><span className="font-semibold">{name}</span></span></button>)}</div>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)]"><div className="space-y-6">{blocks.map(([title, subtitle, content], i) => <section key={title} tabIndex={-1} ref={element => { sections.current[i] = element }} className={`${panel} scroll-mt-20 overflow-hidden ${step === i ? 'border-teal-300' : ''}`}><div className="flex items-start gap-3 border-b border-line px-6 py-5"><span className={`${center} size-7 rounded-full text-xs font-bold ${i <= step ? 'bg-brand text-white' : 'bg-soft text-muted'}`}>{i + 1}</span><div><h2 className="text-base font-semibold">{title}</h2><p className="text-xs text-muted">{subtitle}</p></div></div><div className="grid gap-5 p-6 sm:grid-cols-2">{content}</div></section>)}</div>
      <aside className={`${panel} xl:sticky xl:top-22`}><div className="border-b border-line p-6"><h2 className="text-base font-semibold">Onboarding Summary</h2><p className="mt-1 text-xs text-muted">{checks.filter(([, done]) => done).length} of {checks.length} steps complete</p><progress max={checks.length} value={checks.filter(([, done]) => done).length} aria-label="Onboarding progress" className="mt-3 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-soft [&::-webkit-progress-value]:bg-brand" /></div>
        <div className="space-y-4 p-6">{[...checks, ['Activation review', false] as [string, boolean]].map(([label, done]) => <div key={label} className="flex items-center gap-3"><span className={`${center} size-6 rounded-full border ${done ? 'border-emerald-200 bg-emerald-50 text-deep' : 'border-line bg-soft text-muted'}`}><Icon name={done ? 'check' : 'disc'} size={12} /></span><span className={done ? '' : 'text-muted'}>{label}</span></div>)}<p className="rounded-lg border border-teal-100 bg-mint p-3 text-muted">The hospital goes live after its AI number is verified and the plan is activated.</p><Button primary icon="check" type="submit" disabled={submitting || !canSubmit} className="w-full">{submitting ? 'Creating...' : 'Create Hospital'}</Button><button type="button" onClick={cancel} className="min-h-10 w-full rounded-lg font-medium text-muted hover:bg-canvas">Cancel</button></div>
      </aside>
    </div>
  </form>
}

function AccountSecurity({ authUser, isHospitalAdmin, currentAiNumber, notify }: { authUser: { id: string; email: string }; isHospitalAdmin: boolean; currentAiNumber: string; notify: (text: string) => void }) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [newEmail, setNewEmail] = useState(authUser.email)
  const [passwordError, setPasswordError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [savingEmail, setSavingEmail] = useState(false)
  useEffect(() => { setNewEmail(authUser.email) }, [authUser.email])
  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError('')
    if (newPassword.length < 8) { setPasswordError('Use a password with at least 8 characters.'); return }
    if (newPassword !== confirmPassword) { setPasswordError('The passwords do not match.'); return }
    setSavingPassword(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) { setPasswordError(error.message); return }
      setNewPassword('')
      setConfirmPassword('')
      notify('Password updated successfully')
    } catch {
      setPasswordError('Unable to update your password right now. Please try again.')
    } finally {
      setSavingPassword(false)
    }
  }
  const changeEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEmailError('')
    const email = newEmail.trim().toLowerCase()
    if (email === authUser.email.toLowerCase()) { setEmailError('Enter an email address different from your current one.'); return }
    if (!currentAiNumber) { setEmailError('Your hospital assignment could not be verified. Please contact an administrator.'); return }
    setSavingEmail(true)
    try {
      const { data: hospital, error: hospitalError } = await supabase
        .from('hospitals')
        .update({ admin_email: email })
        .eq('ai_number', currentAiNumber)
        .select('id')
        .maybeSingle()
      if (hospitalError) { setEmailError(`Could not update the hospital login link: ${hospitalError.message}`); return }
      if (!hospital) { setEmailError('Could not find the hospital record linked to this account.'); return }
      const { error: authError } = await supabase.auth.updateUser({ email })
      if (authError) {
        const { error: rollbackError } = await supabase
          .from('hospitals')
          .update({ admin_email: authUser.email })
          .eq('ai_number', currentAiNumber)
          .eq('admin_email', email)
        setEmailError(rollbackError
          ? `Could not update your login email: ${authError.message}. The hospital email rollback also failed: ${rollbackError.message}`
          : `Could not update your login email: ${authError.message}`)
        return
      }
      notify('Login email update requested. Check your email to confirm the change.')
    } catch {
      setEmailError('Unable to update your login email right now. Please try again.')
    } finally {
      setSavingEmail(false)
    }
  }
  return <>
    <Heading title="Account & Security" subtitle="Manage your login credentials and account security" />
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <section className={panel}>
        <div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">Update Password</h2><p className="mt-1 text-sm text-muted">Choose a strong password with at least 8 characters.</p></div>
        <form className="space-y-4 p-6" onSubmit={e => { void changePassword(e) }}>
          {passwordError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{passwordError}</div>}
          <Field label="New Password"><input type="password" autoComplete="new-password" minLength={8} required className={`${field} w-full`} value={newPassword} onChange={e => { setNewPassword(e.target.value); setPasswordError('') }} /></Field>
          <Field label="Confirm Password"><input type="password" autoComplete="new-password" minLength={8} required className={`${field} w-full`} value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setPasswordError('') }} /></Field>
          <Button primary type="submit" disabled={savingPassword}>{savingPassword ? 'Updating...' : 'Update Password'}</Button>
        </form>
      </section>
      {isHospitalAdmin && <section className={panel}>
        <div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">Update Login Email</h2><p className="mt-1 text-sm text-muted">Your hospital login email is linked to your assigned AI number.</p></div>
        <form className="space-y-4 p-6" onSubmit={e => { void changeEmail(e) }}>
          {emailError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{emailError}</div>}
          <Field label="Current Email"><input type="email" readOnly className={`${field} w-full bg-canvas`} value={authUser.email} /></Field>
          <Field label="New Email"><input type="email" autoComplete="email" required className={`${field} w-full`} value={newEmail} onChange={e => { setNewEmail(e.target.value); setEmailError('') }} /></Field>
          <p className="text-xs text-muted">If email confirmation is enabled, verify the message sent to your new address to complete the change.</p>
          <Button primary type="submit" disabled={savingEmail}>{savingEmail ? 'Updating...' : 'Update Login Email'}</Button>
        </form>
      </section>}
    </div>
  </>
}

function AISettings({ value, loading, error, onRetry, currentAiNumber, hospitalName, hospitalLabel, onSave, notify }: { value: AISettingsRow; loading: boolean; error: string; onRetry: () => void; currentAiNumber: string; hospitalName: string; hospitalLabel?: string; onSave: (value: AISettingsRow) => Promise<boolean>; notify: (text: string) => void }) {
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  useEffect(() => { setDraft(value) }, [value])
  const set = <K extends keyof AISettingsRow,>(key: K, next: AISettingsRow[K]) => setDraft(old => ({ ...old, [key]: next }))
  const handleLanguageChange = (nextLang: string) => {
    const { greeting, fallback } = getLanguageTemplates(nextLang, hospitalName)
    setDraft(old => ({
      ...old,
      language: nextLang,
      greeting_message: greeting,
      after_hours_fallback: fallback,
    }))
  }
  const voicePresets = ['Aria · Warm & professional', 'Mira · Calm & clear', 'Dev · Friendly & direct']
  const voiceOptions = Array.from(new Set([...voicePresets, ...(draft.voice_type ? [draft.voice_type] : [])]))
  const languageOptions = Array.from(new Set([...languages, ...(draft.language ? [draft.language] : [])]))
  const save = async () => {
    if (!draft.greeting_message.trim()) { notify('Enter a greeting message'); return }
    setSaving(true)
    try { await onSave(draft) } finally { setSaving(false) }
  }
  const preview = () => {
    if (!('speechSynthesis' in window)) { notify('Voice preview is not available in this browser'); return }
    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(draft.greeting_message)
    speech.lang = ({ English: 'en-IN', Hindi: 'hi-IN', Tamil: 'ta-IN', Telugu: 'te-IN', Kannada: 'kn-IN', Marathi: 'mr-IN' })[draft.language] ?? 'en-IN'
    speech.rate = draft.voice_type.startsWith('Mira') ? 0.87 : draft.voice_type.startsWith('Dev') ? 1.08 : 0.96
    window.speechSynthesis.speak(speech)
  }
  useEffect(() => () => { window.speechSynthesis?.cancel() }, [])
  return <>
    <Heading title="AI Settings" subtitle={hospitalLabel ? `Configure voice and behavior for ${hospitalLabel}` : 'Configure the voice and behavior of your AI receptionist'}>
      <Button disabled={saving} onClick={() => { setDraft(value); notify('Unsaved settings discarded') }}>Discard</Button>
      <Button primary icon="check" disabled={saving || loading || !currentAiNumber} onClick={() => { void save() }}>{saving ? 'Saving...' : 'Save Settings'}</Button>
    </Heading>
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load AI settings from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    {!currentAiNumber && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Select a hospital workspace from the Super Admin portal to load and save its AI settings.</div>}
    {loading ? (
      <section className={`${panel} p-8 text-center text-muted`}>Loading AI settings...</section>
    ) : (
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={panel}>
          <div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">AI Receptionist</h2><p className="mt-1 text-muted">Manage how your assistant greets callers on {currentAiNumber || 'your AI line'}.</p></div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <Field label="Primary Language"><Select label="Primary Language" options={languageOptions} value={draft.language} onChange={handleLanguageChange} /></Field>
            <Field label="Voice Type"><Select label="Voice Type" options={voiceOptions} value={draft.voice_type} onChange={next => set('voice_type', next)} /></Field>
            <div className="flex items-end sm:col-span-2"><Button icon="play" onClick={preview}>Preview Voice</Button></div>
            <div className="sm:col-span-2"><Field label="Greeting Message"><textarea className={`${field} min-h-24 w-full py-3`} value={draft.greeting_message} onChange={e => set('greeting_message', e.target.value)} /></Field></div>
          </div>
        </section>
        <section className={panel}>
          <div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">After-Hours Fallback</h2><p className="mt-1 text-muted">Instructions the AI follows when callers reach out outside clinic hours.</p></div>
          <div className="p-6">
            <Field label="Fallback Behavior / Message"><textarea className={`${field} min-h-36 w-full py-3`} value={draft.after_hours_fallback} onChange={e => set('after_hours_fallback', e.target.value)} placeholder="Describe how the AI should respond after hours..." /></Field>
          </div>
        </section>
      </div>
    )}
  </>
}
function Billing({ plan, setPlan, setModal, notify }: { plan: string; setPlan: (plan: string) => void; setModal: (modal: Modal) => void; notify: (text: string) => void }) {
  const [choice, setChoice] = useState(plan)
  const active = plans.find(item => item[0] === plan) ?? plans[1]
  const invoices = [0, -30, -60].map((offset, i) => ({ id: `INV-${1034 - i}`, date: day(offset), amount: '₹24,999' }))
  return <>
    <Heading title="Billing & Usage" subtitle="View your subscription, call usage, and invoice history"><Button icon="download" onClick={() => { download('medivoice-invoices.csv', csv([['Invoice', 'Date', 'Amount', 'Status'], ...invoices.map(item => [item.id, item.date, item.amount, 'Paid'])]), 'text/csv'); notify('Invoice history downloaded') }}>Export Invoices</Button></Heading>
    <Metrics items={[[ 'Current Plan', plan, 'card', 'Monthly billing cycle'], ['AI Calls This Month', '1,284', 'phone', active[2]], ['Recording Storage', '12.4 GB', 'disc', 'Demo recording usage'], ['Monthly Subscription', active[1], 'rupee', 'No live billing is connected']]} />
    <section className={`${panel} mb-6`}><div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">Subscription Plans</h2></div><div className="space-y-4 p-6"><PlanCards value={choice} onChange={setChoice} /><div className="flex justify-end"><Button primary disabled={choice === plan} onClick={() => setModal({ title: 'Change Demo Plan', content: <div className="space-y-4"><p className="text-muted">Switch this workspace to {choice}? No payment will be taken.</p><div className="flex justify-end"><Button primary onClick={() => setPlan(choice)}>Confirm Plan</Button></div></div> })}>Update Plan</Button></div></div></section>
    <section className={`${panel} overflow-hidden`}><h2 className="px-6 py-5 text-base font-semibold">Invoice History</h2><Table headers={['Invoice', 'Date', 'Amount', 'Status', 'Actions']} min="min-w-[570px]">{invoices.map(item => <tr key={item.id} className="last:border-0"><td className="font-semibold">{item.id}</td><td>{formatDate(item.date)}</td><td>{item.amount}</td><td><Badge tone="green">Paid</Badge></td><td className="text-right"><Button icon="download" onClick={() => download(`${item.id}.txt`, `MediVoice AI · Demo invoice\n${item.id}\n${formatDate(item.date)}\n${item.amount} · Paid\nSample only. No payment was processed.`)}>Download</Button></td></tr>)}</Table></section>
  </>
}
