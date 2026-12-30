import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { day, formatDate, specialties, languages, categories, plans, week, seedDoctors, makeDoctor, seedAppointments, displayTime, duration, type Appointment, type CallLog, type Doctor, type Hospital, type Schedule } from './demo'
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
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 font-medium text-muted"><span className="mb-1.5 block">{label}</span>{children}</label>
}
const matches = (query: string, values: (string | number | null | undefined)[]) => {
  const needle = query.toLowerCase().trim()
  return !needle || values.some(value => String(value ?? '').toLowerCase().includes(needle)) || (/^\+?[\d\s-]+$/.test(needle) && values.some(value => String(value ?? '').replace(/\D/g, '').includes(needle.replace(/\D/g, ''))))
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

const clinicNav = [['Overview', 'grid'], ['Appointments', 'calendar'], ['Call Logs & Recordings', 'phone'], ['Doctors & Timings', 'user'], ['AI Settings', 'bot'], ['Billing & Usage', 'card'], ['Super Admin', 'building']]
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
  return <main className="grid min-h-screen place-items-center bg-canvas p-5">
    <div className={`${panel} w-full max-w-[420px] overflow-hidden`}>
      <div className="border-b border-line bg-white px-8 pt-8 pb-6 text-center">
        <div className={`${center} mx-auto mb-4 size-12 rounded-xl bg-brand text-white shadow-sm`}><Icon name="mic" size={22} /></div>
        <h1 className="text-2xl font-bold tracking-[-0.035em] text-ink">MediVoice AI</h1>
        <p className="mt-1.5 text-sm text-muted">Sign in to manage your AI receptionist portal</p>
      </div>
      <form className="space-y-4 p-8" onSubmit={e => { void handleSubmit(e) }}>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</div>}
        <Field label="Email address">
          <input
            type="email"
            autoComplete="email"
            required
            placeholder="name@hospital.com"
            className={`${field} w-full`}
            value={email}
            onChange={e => { setEmail(e.target.value); setError('') }}
          />
        </Field>
        <Field label="Password">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className={`${field} w-full pr-10`}
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(value => !value)}
              className={`${center} absolute top-1/2 right-1.5 size-8 -translate-y-1/2 rounded-md text-muted hover:bg-soft`}
            >
              <Icon name="eye" size={16} />
            </button>
          </div>
        </Field>
        <Button primary type="submit" disabled={submitting} className="mt-2 w-full">
          {submitting ? 'Signing in...' : 'Sign In'}
        </Button>
        <p className="pt-2 text-center text-xs text-muted">Access is granted to Super Admins and assigned hospital administrators.</p>
      </form>
    </div>
  </main>
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)
  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const [modal, setModal] = useState<Modal | null>(null)
  const [toast, setToast] = useState('')
  const [menu, setMenu] = useState('')
  const [appointments, setAppointments] = useState(seedAppointments)
  const [doctors, setDoctors] = useState(seedDoctors)
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [hospitalsLoading, setHospitalsLoading] = useState(false)
  const [hospitalsError, setHospitalsError] = useState('')
  const [callLogs, setCallLogs] = useState<CallLog[]>([])
  const [callLogsLoading, setCallLogsLoading] = useState(false)
  const [callLogsError, setCallLogsError] = useState('')
  const [selectedCallId, setSelectedCallId] = useState<CallLog['id'] | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const [settings, setSettings] = useState({ agent: 'Aria', voice: 'Aria · Warm & professional', language: 'English', online: true, booking: true, transfer: true, transcripts: true, greeting: 'Good morning, City Care Hospital. How can I help you today?' })
  const [plan, setPlan] = useState('Professional')
  const [draft, setDraft] = useState<OnboardData | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authUser, setAuthUser] = useState<{ id: string; email: string } | null>(null)
  const [userRole, setUserRole] = useState<'super_admin' | 'hospital_admin' | 'unauthorized' | null>(null)
  const [assignedHospital, setAssignedHospital] = useState<Hospital | null>(null)
  const [authError, setAuthError] = useState('')
  const resolvedUserRef = useRef<string | null>(null)
  const isSuperAdmin = userRole === 'super_admin'
  const isHospitalAdmin = userRole === 'hospital_admin'
  const admin = isSuperAdmin ? route.admin : false
  const page = admin || route.admin === admin ? route.page : 'Overview'
  const activeHospitalName = isHospitalAdmin && assignedHospital ? assignedHospital.name : 'City Care Hospital'
  const activeAiNumber = isHospitalAdmin && assignedHospital ? assignedHospital.ai_number : null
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
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      if (!user?.email) {
        resolvedUserRef.current = null
        setAuthUser(null)
        setUserRole(null)
        setAssignedHospital(null)
        setAuthError('')
        setHospitals([])
        setCallLogs([])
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
    if (!isSuperAdmin && !activeAiNumber) return
    if (!silent) {
      setCallLogsLoading(true)
      setCallLogsError('')
    }
    let request = supabase
      .from('call_logs')
      .select('id, created_at, ai_number, patient_name, patient_phone, doctor_name, appointment_time, status, duration_seconds, transcript, audio_url')
      .order('created_at', { ascending: false })
    if (activeAiNumber) {
      request = request.eq('ai_number', activeAiNumber)
    }
    const { data, error } = await request
    if (error) {
      if (!silent) {
        setCallLogsError(error.message)
        setCallLogsLoading(false)
      }
      return
    }
    setCallLogsError('')
    setCallLogs((data ?? []) as CallLog[])
    if (!silent) setCallLogsLoading(false)
  }, [isSuperAdmin, activeAiNumber])
  useEffect(() => {
    if (!isSuperAdmin && !activeAiNumber) return
    void fetchCallLogs()
    const upsertCallLog = (row: CallLog) => {
      if (activeAiNumber && row.ai_number !== activeAiNumber) return
      setCallLogs(current => {
        const exists = current.some(item => item.id === row.id)
        const next = exists
          ? current.map(item => item.id === row.id ? row : item)
          : [row, ...current]
        return next.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      })
    }
    const channel = supabase
      .channel(`call-logs-realtime-${activeAiNumber ?? 'all'}`)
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
  }, [isSuperAdmin, activeAiNumber, fetchCallLogs])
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
    const hospitalName = value.name.trim()
    const aiNumber = value.aiNumber.trim()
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
    const previous = hospitals.find(entry => entry.id === updated.id)
    setHospitals(items => items.map(entry => entry.id === updated.id ? updated : entry))
    const { error } = await supabase
      .from('hospitals')
      .update({
        name: updated.name,
        category: updated.category,
        ai_number: updated.ai_number,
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
  const doctorFor = (id: number) => doctors.find(doctor => doctor.id === id) ?? doctors[0]
  const appointmentForm = (item?: Appointment) => setModal({
    title: item ? 'Edit Appointment' : 'New Appointment',
    content: <form className="grid gap-4 sm:grid-cols-2" onSubmit={event => {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      const get = (key: string) => String(form.get(key) ?? '').trim()
      const updated: Appointment = { id: item?.id ?? Date.now(), name: get('name'), phone: get('phone'), profile: get('profile'), doctor: Number(get('doctor')), date: get('date'), time: get('time'), via: get('via'), status: get('status') }
      if (!updated.name || !updated.phone) return
      setAppointments(all => item ? all.map(entry => entry.id === item.id ? updated : entry) : [updated, ...all]); close(); notify(item ? 'Appointment updated' : 'Appointment created')
    }}>
      {([['name', 'Patient name', 'text', item?.name], ['phone', 'Phone number', 'tel', item?.phone], ['profile', 'Patient details', 'text', item?.profile], ['date', 'Date', 'date', item?.date ?? day()], ['time', 'Time', 'time', item?.time ?? '10:30']] as const).map(([key, label, type, value]) => <Field key={key} label={label}><input className={`${field} w-full`} name={key} type={type} required={key !== 'profile'} defaultValue={value} /></Field>)}
      <Field label="Doctor"><select className={`${field} w-full`} name="doctor" defaultValue={item?.doctor}>{doctors.map(doctor => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}</select></Field>
      <Field label="Booked via"><select className={`${field} w-full`} name="via" defaultValue={item?.via ?? 'Front Desk'}>{['AI Call', 'Front Desk', 'Web Booking'].map(value => <option key={value}>{value}</option>)}</select></Field>
      <Field label="Status"><select className={`${field} w-full`} name="status" defaultValue={item?.status ?? 'Confirmed'}>{['Confirmed', 'Pending', 'Cancelled'].map(value => <option key={value}>{value}</option>)}</select></Field>
      <div className="flex justify-end gap-2 sm:col-span-2"><Button onClick={close}>Cancel</Button><Button primary type="submit">{item ? 'Save Changes' : 'Create Appointment'}</Button></div>
    </form>,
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
      <div className="mt-auto space-y-1 pt-5">
        {admin ? <><button className="flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-left text-slate-700 hover:bg-canvas" onClick={() => go('Overview', false)}><Icon name="left" /> Hospital Workspace</button><div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas p-2.5"><span className={`${center} size-9 rounded-full bg-brand font-semibold text-white`}>AC</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">Admin Console</p><p className="truncate text-xs text-muted">{authUser.email}</p></div><IconButton icon="exit" label="Logout" onClick={signOut} /></div></> : <div className="space-y-1 border-t border-line pt-3">
          {clinicNav.slice(5).filter(([label]) => label !== 'Super Admin' || isSuperAdmin).map(([label, icon]) => <a key={label} href={label === 'Super Admin' ? '#admin/Overview' : '#Billing%20%26%20Usage'} onClick={e => { e.preventDefault(); label === 'Super Admin' ? go('Overview', true) : go(label) }} aria-current={page === label ? 'page' : undefined} className={`flex min-h-10 items-center gap-3.5 rounded-lg px-3.5 font-medium ${page === label ? 'bg-mint text-deep' : 'text-slate-700 hover:bg-canvas'}`}><Icon name={icon} />{label}</a>)}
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
        {!admin && <button onClick={() => go('AI Settings')} className="hidden sm:block"><Badge dot tone={settings.online ? 'green' : 'gray'}>{settings.online ? 'AI Agent: Online • Live' : 'AI Agent: Offline'}</Badge></button>}
        <div className="relative"><IconButton icon="bell" label="Notifications" boxed onClick={() => setMenu(menu === 'alerts' ? '' : 'alerts')}><span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-red-500" /></IconButton>
          {menu === 'alerts' && <div className={`${panel} absolute top-12 right-0 w-64 p-4`}><p className="mb-2 font-semibold">Notifications</p><p className="text-muted">You’re viewing the demo workspace. There are no new alerts.</p></div>}</div>
        {admin ? <><IconButton icon="help" label="Help" boxed onClick={() => setModal({ title: 'Super Admin Help', content: <p className="text-muted">Use the directory to manage hospitals or start onboarding.</p> })} /><div className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-slate-700 xl:flex"><Icon name="calendar" size={15} />{formatDate(day(), true)}</div></> : <div className="relative border-l border-line pl-2.5 sm:pl-4"><button className="flex min-h-11 items-center gap-2.5 font-semibold" aria-expanded={menu === 'account'} onClick={() => setMenu(menu === 'account' ? '' : 'account')}><span className={`${center} size-9 rounded-full bg-[#c7f8ee] text-deep`}>{initials(activeHospitalName)}</span><span className="hidden xl:inline">{activeHospitalName}{isHospitalAdmin ? '' : ' - Admin'}</span><Icon name="down" size={14} className="text-muted" /></button>
          {menu === 'account' && <div className={`${panel} absolute top-12 right-0 w-56 p-2`}><p className="truncate border-b border-line px-2 pt-1 pb-2 text-xs text-muted">{authUser.email}</p>{isSuperAdmin && <button className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-canvas" onClick={() => go('Overview', true)}>Switch to Super Admin</button>}<button className="mt-1 block w-full rounded-lg p-2 text-left hover:bg-canvas" onClick={signOut}>Log out</button></div>}</div>}
      </div>
    </header>
    <main className="p-4 sm:p-8">
      {!admin && page === 'Overview' && <Overview hospitalName={activeHospitalName} callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} onNew={() => appointmentForm()} exportLogs={items => exportCallLogs(items, 'medivoice-appointments.csv')} onViewDetails={showCallDetails} notify={notify} />}
      {!admin && page === 'Appointments' && <Appointments callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} onNew={() => appointmentForm()} exportLogs={items => exportCallLogs(items, 'medivoice-appointments.csv')} onView={showCallDetails} />}
      {(!admin && page === 'Call Logs & Recordings' || admin && page === 'Call Analytics') && <Calls callLogs={callLogs} loading={callLogsLoading} error={callLogsError} onRetry={() => void fetchCallLogs()} query={query} selectedId={selectedCallId} selectCall={item => { setSelectedCallId(item.id); setAutoPlay(false) }} autoPlay={autoPlay} notify={notify} exportLogs={exportCallLogs} />}
      {!admin && page === 'Doctors & Timings' && <Doctors doctors={doctors} query={query} saveDoctor={doctor => setDoctors(items => items.map(item => item.id === doctor.id ? doctor : item))} addDoctor={doctor => setDoctors(items => [...items, doctor])} setModal={setModal} close={close} notify={notify} />}
      {(!admin && page === 'AI Settings' || admin && ['AI Voice Configuration', 'Settings'].includes(page)) && <AISettings key={page} value={settings} onSave={next => { setSettings(next); notify('AI settings saved for this session') }} notify={notify} />}
      {(!admin && page === 'Billing & Usage' || admin && page === 'Billing & Subscriptions') && <Billing plan={plan} setPlan={next => { setPlan(next); close(); notify('Demo subscription updated') }} setModal={setModal} notify={notify} />}
      {admin && ['Overview', 'Hospitals Directory'].includes(page) && <Hospitals key={page} hospitals={hospitals} loading={hospitalsLoading} error={hospitalsError} onRetry={() => void fetchHospitals()} query={query} onOnboard={() => go('Onboard New Hospital')} onToggleStatus={toggleHospitalStatus} onUpdate={updateHospital} onDelete={deleteHospital} close={close} setModal={setModal} />}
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

function Doctors({ doctors, query, saveDoctor, addDoctor, setModal, close, notify }: { doctors: Doctor[]; query: string; saveDoctor: (item: Doctor) => void; addDoctor: (item: Doctor) => void; setModal: (modal: Modal) => void; close: () => void; notify: (text: string) => void }) {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [selected, setSelected] = useState(doctors[0].id)
  const [changes, setChanges] = useState<Record<number, Schedule>>({})
  const [editing, setEditing] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const filtered = doctors.filter(doctor => (department === 'All' || doctor.dept === department) && matches(search, [doctor.name, doctor.role, doctor.dept]) && matches(query, [doctor.name, doctor.role, doctor.dept, ...doctor.schedule.days.map(slot => slot.first)]))
  const active = filtered.find(item => item.id === selected) ?? filtered[0]
  const timing = active ? changes[active.id] ?? active.schedule : undefined
  const update = (next: Schedule) => { if (active) setChanges(items => ({ ...items, [active.id]: next })) }
  const reset = () => { if (active) setChanges(items => { const next = { ...items }; delete next[active.id]; return next }); setEditing(false) }
  const slots = (value: Schedule) => {
    const length = (range: string) => {
      const times = [...range.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)]
      const minutes = (time: RegExpMatchArray) => (Number(time[1]) % 12 + (time[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(time[2])
      return times.length === 2 ? Math.max(0, minutes(times[1]) - minutes(times[0])) : 0
    }
    return value.days.reduce((total, slot) => total + (slot.enabled ? Math.min(Number(value.max), Math.floor((length(slot.first) + length(slot.second)) / (parseInt(value.duration) || 20))) : 0), 0)
  }
  const add = () => setModal({ title: 'Add Doctor', content: <form className="space-y-4" onSubmit={e => {
    e.preventDefault(); const data = new FormData(e.currentTarget); const doctor = makeDoctor(Date.now(), String(data.get('name')).trim(), String(data.get('role')).trim(), String(data.get('department')), 0, String(data.get('status')))
    if (!doctor.name || !doctor.role) return
    addDoctor(doctor); setDepartment('All'); setSearch(''); setSelected(doctor.id); close(); notify('Doctor added')
  }}><Field label="Doctor name"><input name="name" className={`${field} w-full`} placeholder="Dr. Full Name" required /></Field><Field label="Specialty or role"><input name="role" className={`${field} w-full`} required /></Field><Field label="Department"><select name="department" className={`${field} w-full`}>{[...new Set(doctors.map(item => item.dept))].map(dept => <option key={dept}>{dept}</option>)}</select></Field><Field label="Status"><select name="status" className={`${field} w-full`}>{['On Duty', 'On Leave', 'Off Duty'].map(status => <option key={status}>{status}</option>)}</select></Field><div className="flex justify-end"><Button primary type="submit">Add Doctor</Button></div></form> })
  const importTiming = async (selectedFile: File) => {
    if (!active || !timing) return
    const lines = (await selectedFile.text()).trim().split(/\r?\n/).map(line => line.split(',').map(cell => cell.trim().replace(/^"|"$/g, '')))
    const imported = timing.days.map((slot, i) => {
      const line = lines.find(row => row[0].toLowerCase() === week[i].toLowerCase())
      return line ? { enabled: /^(true|yes|1)$/i.test(line[1] ?? ''), first: line[2] || slot.first, second: line[3] || '' } : slot
    })
    if (!lines.some(row => week.some(name => name.toLowerCase() === row[0].toLowerCase()))) { notify('No matching weekdays found. Use the CSV template.'); return }
    update({ ...timing, days: imported }); notify('Timings imported. Review and save the changes.')
  }
  return <>
    <Heading title="Doctors & Timings" subtitle="Set consultation hours that the AI receptionist uses when booking patients">
      <Button icon="file" disabled={!active} onClick={() => setModal({ title: 'Import Timings', content: <div><p className="mb-4 text-muted">Upload a CSV for {active?.name}. Use the template for weekday, enabled status, and consultation hours.</p><div className="flex flex-wrap gap-2"><Button icon="download" onClick={() => download('doctor-timings-template.csv', csv([['Weekday', 'Enabled', 'Morning', 'Afternoon'], ...week.map((value, i) => [value, String(timing?.days[i].enabled), timing?.days[i].first ?? '', timing?.days[i].second ?? ''])]), 'text/csv')}>Download Template</Button><Button primary icon="export" onClick={() => { close(); file.current?.click() }}>Choose CSV</Button></div></div> })}>Import Timings</Button>
      <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={e => { if (e.target.files?.[0]) void importTiming(e.target.files[0]).catch(() => notify('Could not read the CSV')); e.target.value = '' }} />
      <Button primary icon="plus" onClick={add}>Add Doctor</Button>
    </Heading>
    <Metrics items={[[ 'Total Doctors', doctors.length, 'user', `${new Set(doctors.map(item => item.dept)).size} departments`, 'shield'], ['On Duty Today', doctors.filter(item => item.status === 'On Duty').length, 'user', 'Available for consultations', 'check', true], ['On Leave', doctors.filter(item => item.status === 'On Leave').length, 'calendar', doctors.filter(item => item.status === 'On Leave').map(item => item.name).join(', '), 'calendar'], ['Slots Available This Week', doctors.reduce((total, item) => total + (item.status === 'On Duty' ? item.slots * item.schedule.days.filter(slot => slot.enabled).length : 0), 0), 'clock', 'Open for AI booking', 'bolt']]} />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.655fr)_minmax(0,1fr)]">
      <section className={`${panel} overflow-hidden`}><div className="space-y-3 border-b border-line px-6 py-5"><div className="flex justify-between"><h2 className="text-base font-semibold">Doctors</h2><span className="text-xs text-muted">{filtered.length} total</span></div>
        <Search placeholder="Search doctor or specialty..." value={search} onChange={setSearch} />
        <div className="flex flex-wrap gap-2">{['All', ...specialties, ...(!specialties.includes(department) && department !== 'All' ? [department] : [])].map(dept => <button key={dept} type="button" aria-pressed={department === dept} onClick={() => { setDepartment(dept); setEditing(false) }} className={`min-h-7 rounded-full border px-3 text-xs font-medium ${department === dept ? 'border-brand bg-brand text-white' : 'border-line text-slate-700 hover:bg-canvas'}`}>{dept}</button>)}</div></div>
        <div className="max-h-[370px] overflow-auto">{filtered.map(doctor => <button type="button" key={doctor.id} aria-pressed={active?.id === doctor.id} onClick={() => { setSelected(doctor.id); setEditing(false) }} className={`flex min-h-[73px] w-full items-center gap-3 border-b border-l-4 border-b-line py-3 pr-6 pl-5 text-left last:border-b-0 ${doctor.id === active?.id ? 'border-l-brand bg-[#f4fbfa]' : 'border-l-transparent hover:bg-canvas'}`}><span className={`${center} size-10 rounded-full font-semibold ${active?.id === doctor.id ? 'bg-[#c7f8ee] text-deep' : 'bg-soft text-slate-700'}`}>{initials(doctor.name)}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{doctor.name}</span><span className="block text-xs text-muted">{doctor.dept} · {doctor.status === 'On Leave' ? `Returns ${formatDate(day(5)).split(' ').slice(0, 2).join(' ')}` : `${doctor.slots} slots today`}</span></span><Badge dot>{doctor.status}</Badge></button>)}
        {!filtered.length && <p className="p-6 text-muted">No doctors match your search.</p>}</div>
      </section>
      {active && timing && <section className={`${panel} overflow-hidden`}><div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-5"><div><h2 className="text-base font-semibold">Weekly Timings · {active.name}</h2><p className="mt-1 text-xs text-muted">{active.role} · {active.dept}</p></div><Button icon="edit" onClick={() => setEditing(!editing)}>{editing ? 'Done Editing' : 'Edit Timings'}</Button></div>
        <div className="grid gap-3 border-b border-line bg-canvas px-6 py-5 sm:grid-cols-3">
          <Field label="Slot Duration"><Select label="Slot Duration" options={['10 min', '15 min', '20 min', '30 min', '45 min', '60 min']} value={timing.duration} onChange={value => update({ ...timing, duration: value })} /></Field>
          <Field label="Max Patients per Day"><input className={`${field} w-full`} type="number" min="1" max="200" value={timing.max} onChange={e => update({ ...timing, max: e.target.value })} /></Field>
          <Field label="Lunch Break"><input className={`${field} w-full`} value={timing.lunch} onChange={e => update({ ...timing, lunch: e.target.value })} /></Field>
        </div>
        {timing.days.map((slot, i) => {
          const changeSlot = (next: Partial<typeof slot>) => update({ ...timing, days: timing.days.map((item, index) => index === i ? { ...item, ...next } : item) })
          return <div key={week[i]} className="flex min-h-[59px] flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-6 py-1.5"><span className="w-[100px] font-semibold">{week[i]}</span><div className="flex min-w-28 flex-1 flex-wrap items-center gap-2">
            {slot.enabled ? editing ? <>{(['first', 'second'] as const).map((key, index) => <input key={key} aria-label={`${week[i]} ${index ? 'afternoon' : 'morning'} hours`} className={`${field} w-full max-w-44`} placeholder={index ? 'Afternoon hours' : 'Morning hours'} value={slot[key]} onChange={e => changeSlot({ [key]: e.target.value })} />)}</> : [slot.first, slot.second].filter(Boolean).map((time, index) => <span key={index} className={`${center} rounded-lg border border-teal-200 bg-mint px-2 py-1 text-xs font-semibold whitespace-nowrap text-deep`}><Icon name="clock" size={12} />{time}</span>) : <Badge>Closed</Badge>}
          </div><Switch label={`${week[i]} availability`} checked={slot.enabled} onChange={enabled => changeSlot({ enabled })} /></div>
        })}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas px-6 py-4"><p className="text-muted">Approx. <b className="text-ink">{slots(timing)} slots</b> per week for AI booking</p><div className="flex gap-3"><Button onClick={() => { reset(); notify('Unsaved timing changes discarded') }}>Discard</Button><Button primary onClick={() => { if (!Number(timing.max) || Number(timing.max) < 1 || Number(timing.max) > 200) { notify('Enter a maximum between 1 and 200'); return } saveDoctor({ ...active, schedule: timing }); reset(); notify('Weekly timings saved') }}>Save Timings</Button></div></div>
      </section>}
    </div>
  </>
}

function EditHospitalForm({ item, onUpdate, close }: { item: Hospital; onUpdate: (item: Hospital) => Promise<boolean>; close: () => void }) {
  const [submitting, setSubmitting] = useState(false)
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim()
    const ai_number = String(data.get('number')).trim()
    if (!name || !ai_number) return
    setSubmitting(true)
    try {
      const ok = await onUpdate({ ...item, name, ai_number, category: String(data.get('category')), plan: String(data.get('plan')), status: String(data.get('status')), admin_email: String(data.get('admin_email') ?? '').trim().toLowerCase() || null })
      if (ok) close()
    } finally {
      setSubmitting(false)
    }
  }}>
    <Field label="Hospital Name"><input className={`${field} w-full`} name="name" defaultValue={item.name} required /></Field>
    <Field label="Assigned AI Number"><input className={`${field} w-full`} name="number" type="tel" defaultValue={item.ai_number} required /></Field>
    <Field label="Admin Login Email (optional)"><input className={`${field} w-full`} name="admin_email" type="email" placeholder="admin@hospital.com" defaultValue={item.admin_email ?? ''} /></Field>
    <Field label="Category"><select className={`${field} w-full`} name="category" defaultValue={item.category}>{categories.map(value => <option key={value}>{value}</option>)}</select></Field>
    <Field label="Plan"><select className={`${field} w-full`} name="plan" defaultValue={item.plan}>{plans.map(([title]) => <option key={title}>{title}</option>)}</select></Field>
    <Field label="Status"><select className={`${field} w-full`} name="status" defaultValue={item.status}>{['Active', 'Paused', 'Pending'].map(value => <option key={value}>{value}</option>)}</select></Field>
    <div className="flex justify-end gap-2"><Button onClick={close} disabled={submitting}>Cancel</Button><Button primary type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Changes'}</Button></div>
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
function Hospitals({ hospitals, loading, error, onRetry, query, onOnboard, onToggleStatus, onUpdate, onDelete, close, setModal }: { hospitals: Hospital[]; loading: boolean; error: string; onRetry: () => void; query: string; onOnboard: () => void; onToggleStatus: (item: Hospital, nextStatus: 'Active' | 'Paused') => Promise<void>; onUpdate: (item: Hospital) => Promise<boolean>; onDelete: (item: Hospital) => Promise<boolean>; close: () => void; setModal: (modal: Modal) => void }) {
  const [tab, setTab] = useState('All')
  const [status, setStatus] = useState('All Status')
  const [category, setCategory] = useState('All Categories')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const matching = hospitals.filter(item => (category === 'All Categories' || item.category === category) && matches(search, [item.name, item.ai_number, item.category, item.plan, item.admin_email]) && matches(query, [item.name, item.ai_number, item.category, item.plan, item.admin_email, item.status]))
  const filtered = matching.filter(item => (status === 'All Status' || item.status === status) && (tab === 'All' || item.status === tab))
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 6)))
  const active = hospitals.filter(item => item.status === 'Active').length
  const edit = (item: Hospital) => setModal({ title: 'Edit Hospital', content: <EditHospitalForm item={item} onUpdate={onUpdate} close={close} /> })
  return <>
    <Heading title="Hospitals Management" subtitle="Monitor, manage, and onboard healthcare clients across the platform"><Button icon="plus" primary onClick={onOnboard}>Onboard New Hospital</Button></Heading>
    <Metrics items={[[ 'Total Active Hospitals', active, 'building', `${hospitals.length} registered`, 'trend', true], ['Total AI Calls Handled', hospitals.reduce((sum, item) => sum + (item.calls ?? 0), 0).toLocaleString('en-IN'), 'phone', '+18% vs last month', 'trend', true], ['Total Appointments Booked', '1,942', 'calendar', '+22% conversion', 'trend', true], ['Monthly Recurring Revenue', `₹${(active * 7000).toLocaleString('en-IN')}`, 'rupee', 'Target: ₹100k', 'chart']]} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700"><span>Could not load hospitals from Supabase: {error}</span><Button onClick={onRetry}>Retry</Button></div>}
    <section className={`${panel} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-3 px-6 py-5"><h2 className="mr-auto text-base font-semibold whitespace-nowrap">Registered Hospitals</h2><Tabs items={['All', 'Active', 'Pending'].map(entry => [entry, `${entry === 'All' ? 'All Hospitals' : entry} (${entry === 'All' ? matching.length : matching.filter(item => item.status === entry).length})`])} value={tab} onChange={value => { setTab(value); setStatus('All Status'); setPage(1) }} />
        <Search value={search} onChange={value => { setSearch(value); setPage(1) }} placeholder="Search hospital..." className="w-48" /><Select label="Hospital category" options={['All Categories', ...categories]} value={category} onChange={value => { setCategory(value); setPage(1) }} /><Select label="Hospital status" options={['All Status', 'Active', 'Paused', 'Pending']} value={status} onChange={value => { setStatus(value); setTab('All'); setPage(1) }} />
      </div>
      <Table headers={['Hospital Name', 'Assigned AI Number', 'Calls This Month', 'Status', 'Actions']} min="min-w-[755px]">
        {loading ? <tr><td colSpan={5} className="text-center text-muted">Loading hospitals...</td></tr> : filtered.slice((current - 1) * 6, current * 6).map(item => <tr key={item.id}><td><Stack title={item.name} sub={item.plan ? `${item.category} · ${item.plan}` : item.category} /></td><td>{item.ai_number}</td><td><div className="flex items-center gap-4"><b className="w-11">{(item.calls ?? 0).toLocaleString('en-IN')}</b><div className="h-1.5 w-32 rounded-full bg-soft"><div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.min(100, (item.calls ?? 0) / 14)}%` }} /></div></div></td><td><Badge dot>{item.status}</Badge></td><td><div className="flex justify-end">
          <Switch checked={item.status === 'Active'} label={`Activate ${item.name}`} onChange={enabled => { void onToggleStatus(item, enabled ? 'Active' : 'Paused') }} />
          <IconButton icon="eye" label={`View ${item.name}`} onClick={() => setModal({ title: item.name, content: <div className="space-y-4"><Stack title={item.category} sub={item.ai_number} /><Stack title={`Plan: ${item.plan || '—'}`} sub={item.admin_email ? `Admin login: ${item.admin_email}` : `${(item.calls ?? 0).toLocaleString()} calls this month`} /><Badge dot>{item.status}</Badge></div> })} />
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
const defaultHospital = {
  name: 'City Care Hospital', category: 'Multi-Specialty', registration: 'MH-HOSP-2026-0148', phone: '+91 20 4567 1200',
  city: 'Pune', state: 'Maharashtra', address: '14 Residency Road, Shivajinagar, Pune 411005',
  contact: 'Sunita Rao', designation: 'Hospital Administrator', email: 'admin@citycarehospital.in', adminEmail: '', tempPassword: '', mobile: '+91 98450 12374',
  aiNumber: '+91 80 4567 1201', agent: 'Aria', emergency: '+91 80 4567 1299', language: 'English',
  languages: ['English', 'Hindi', 'Tamil'], departments: specialties.slice(0, 4), plan: 'Professional', cycle: 'Monthly',
}
function PlanCards({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <div className="grid gap-3 sm:grid-cols-3">{plans.map(([title, price, label]) => <button key={title} type="button" aria-pressed={value === title} onClick={() => onChange(title)} className={`relative min-w-0 rounded-xl border p-4 text-left ${value === title ? 'border-brand bg-[#f4fbfa] ring-1 ring-brand' : 'border-line hover:bg-canvas'}`}><span className="block font-semibold">{title}</span>{value === title && <span className={`${center} absolute top-3 right-3 size-5 rounded-full bg-brand text-white`}><Icon name="check" size={13} /></span>}<span className="mt-2 block text-lg font-bold">{price}{price !== 'Custom' && <small className="ml-1 text-xs font-medium text-muted">/ mo</small>}</span><span className="mt-0.5 block text-xs text-muted">{label}</span></button>)}</div>
}
function Onboard({ draft, onDraft, cancel, onCreate, notify }: { draft: OnboardData | null; onDraft: (item: OnboardData) => void; cancel: () => void; onCreate: (item: OnboardData) => Promise<boolean>; notify: (text: string) => void }) {
  const [value, setValue] = useState(draft ?? defaultHospital)
  const [step, setStep] = useState(2)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const sections = useRef<Array<HTMLElement | null>>([])
  const update = <K extends keyof OnboardData,>(key: K, next: OnboardData[K]) => { setValue(old => ({ ...old, [key]: next })); setError('') }
  const input = (key: Exclude<keyof OnboardData, 'languages' | 'departments'>, label: string, type = 'text') => <Field label={label}><input type={type} required className={`${field} w-full`} value={value[key]} onChange={e => update(key, e.target.value)} /></Field>
  const select = (key: 'category' | 'designation' | 'language' | 'cycle', label: string, options: string[]) => <Field label={label}><Select value={value[key]} onChange={next => { update(key, next); if (key === 'language' && !value.languages.includes(next)) update('languages', [...value.languages, next]) }} label={label} options={options} /></Field>
  const tags = (key: 'languages' | 'departments', label: string, options: string[]) => <div className="sm:col-span-2"><p className="mb-2 font-medium text-muted">{label}</p><div className="flex flex-wrap gap-2">{options.map(option => <button type="button" key={option} aria-pressed={value[key].includes(option)} onClick={() => { if (key === 'languages' && option === value.language) return; update(key, value[key].includes(option) ? value[key].filter(item => item !== option) : [...value[key], option]) }} className={`${center} min-h-9 rounded-full border px-3 font-medium ${value[key].includes(option) ? 'border-teal-200 bg-mint text-deep' : 'border-line text-slate-700 hover:bg-canvas'}`}><Icon name={value[key].includes(option) ? 'check' : 'plus'} size={13} />{option}</button>)}</div></div>
  const jump = (index: number) => { setStep(index); sections.current[index]?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); sections.current[index]?.focus({ preventScroll: true }) }
  const validAI = /^\+?[\d\s()-]{8,}$/.test(value.aiNumber)
  const checks: [string, boolean][] = [['Hospital details', [value.name, value.registration, value.phone, value.city, value.state, value.address].every(item => !!item.trim())], ['Admin contact', !!(value.contact.trim() && value.email.includes('@') && value.mobile.trim())], ['AI number assigned', validAI], ['Departments & languages', !!(value.departments.length && value.languages.length)], ['Plan selected', !!value.plan]]
  const copyTempPassword = async () => {
    if (!value.tempPassword.trim()) { notify('Generate or enter a temporary password first.'); return }
    try { await navigator.clipboard.writeText(value.tempPassword); notify('Temporary password copied') } catch { notify('Could not copy password.') }
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!checks.every(([, valid]) => valid)) { setError('Complete the hospital details, assigned number, and department selections.'); return }
    if (value.tempPassword.trim() && !value.adminEmail.trim()) { setError('Enter an Admin Login Email to create a login account with this temporary password.'); return }
    if (value.tempPassword.trim() && value.tempPassword.trim().length < 6) { setError('Temporary password must be at least 6 characters.'); return }
    setSubmitting(true)
    try { await onCreate(value) } finally { setSubmitting(false) }
  }
  const stepNames = ['Hospital Details', 'Admin Contact', 'AI Setup', 'Plan & Billing']
  const blocks: [string, string, ReactNode][] = [
    ['Hospital Information', 'Legal and contact details of the healthcare client', <>{input('name', 'Hospital Name')}{select('category', 'Category', categories)}{input('registration', 'Registration Number')}{input('phone', 'Main Phone', 'tel')}{input('city', 'City')}{input('state', 'State')}<div className="sm:col-span-2"><Field label="Full Address"><textarea required className={`${field} min-h-16 w-full py-2`} value={value.address} onChange={e => update('address', e.target.value)} /></Field></div></>],
    ['Primary Admin Contact', 'The person who manages this hospital on the portal', <>{input('contact', 'Full Name')}{select('designation', 'Designation', ['Hospital Administrator', 'Medical Director', 'Operations Manager'])}{input('email', 'Work Email', 'email')}{input('mobile', 'Mobile Number', 'tel')}<Field label="Admin Login Email (optional)"><input type="email" placeholder="login@hospital.com" className={`${field} w-full`} value={value.adminEmail} onChange={e => update('adminEmail', e.target.value)} /></Field><Field label="Temporary Password (optional)"><div className="flex items-center gap-2"><input type="text" placeholder="Med@1234" className={`${field} min-w-0 flex-1 font-mono`} value={value.tempPassword} onChange={e => update('tempPassword', e.target.value)} /><Button onClick={() => update('tempPassword', generateTempPassword())}>Generate</Button><IconButton icon="copy" boxed label="Copy temporary password" onClick={() => { void copyTempPassword() }} /></div></Field><p className="text-xs text-muted sm:col-span-2">Enter both fields to automatically create the hospital’s Supabase Auth login without signing you out.</p></>],
    ['AI Receptionist Setup', 'Number, voice identity, languages and departments the AI will handle', <><div className="flex items-end gap-2"><div className="flex-1">{input('aiNumber', 'Assigned AI Number', 'tel')}</div><div className="flex h-10 items-center"><Badge dot tone={validAI ? 'green' : 'amber'}>{validAI ? 'Format valid' : 'Check number'}</Badge></div></div>{input('agent', 'AI Agent Name')}{input('emergency', 'Emergency Escalation Number', 'tel')}{select('language', 'Primary Language', languages)}{tags('languages', 'Languages', languages)}{tags('departments', 'Departments', specialties)}</>],
    ['Plan & Billing', 'Choose the subscription this hospital starts on', <><div className="sm:col-span-2"><PlanCards value={value.plan} onChange={plan => update('plan', plan)} /></div>{select('cycle', 'Billing Cycle', ['Monthly', 'Annually'])}</>],
  ]
  return <form onSubmit={e => { void submit(e) }}>
    <Heading title="Onboard New Hospital" subtitle="Set up a new healthcare client and assign its AI receptionist number"><Button onClick={() => onDraft(value)}>Save as Draft</Button><Button icon="check" primary type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create Hospital'}</Button></Heading>
    <div className={`${panel} mb-6 grid grid-cols-2 gap-3 p-5 xl:grid-cols-4`}>{stepNames.map((name, i) => <button type="button" key={name} aria-current={i === step ? 'step' : undefined} onClick={() => jump(i)} className="flex min-h-11 items-center gap-3 rounded-lg text-left hover:bg-canvas"><span className={`${center} size-9 rounded-full border font-bold ${i < step ? 'border-brand bg-brand text-white' : i === step ? 'border-2 border-brand text-deep' : 'border-line bg-soft text-muted'}`}>{i < step ? <Icon name="check" /> : i + 1}</span><span><span className={`block text-xs font-bold ${i <= step ? 'text-deep' : 'text-muted'}`}>{i === step ? 'CURRENT' : `STEP ${i + 1}`}</span><span className="font-semibold">{name}</span></span></button>)}</div>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>}
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)]"><div className="space-y-6">{blocks.map(([title, subtitle, content], i) => <section key={title} tabIndex={-1} ref={element => { sections.current[i] = element }} className={`${panel} scroll-mt-20 overflow-hidden ${step === i ? 'border-teal-300' : ''}`}><div className="flex items-start gap-3 border-b border-line px-6 py-5"><span className={`${center} size-7 rounded-full text-xs font-bold ${i <= step ? 'bg-brand text-white' : 'bg-soft text-muted'}`}>{i + 1}</span><div><h2 className="text-base font-semibold">{title}</h2><p className="text-xs text-muted">{subtitle}</p></div></div><div className="grid gap-5 p-6 sm:grid-cols-2">{content}</div></section>)}</div>
      <aside className={`${panel} xl:sticky xl:top-22`}><div className="border-b border-line p-6"><h2 className="text-base font-semibold">Onboarding Summary</h2><p className="mt-1 text-xs text-muted">{checks.filter(([, done]) => done).length} of 5 steps complete</p><progress max={5} value={checks.filter(([, done]) => done).length} aria-label="Onboarding progress" className="mt-3 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-soft [&::-webkit-progress-value]:bg-brand" /></div>
        <div className="space-y-4 p-6">{[...checks, ['Activation review', false] as [string, boolean]].map(([label, done]) => <div key={label} className="flex items-center gap-3"><span className={`${center} size-6 rounded-full border ${done ? 'border-emerald-200 bg-emerald-50 text-deep' : 'border-line bg-soft text-muted'}`}><Icon name={done ? 'check' : 'disc'} size={12} /></span><span className={done ? '' : 'text-muted'}>{label}</span></div>)}<p className="rounded-lg border border-teal-100 bg-mint p-3 text-muted">The hospital goes live after its AI number is verified and the plan is activated.</p><Button primary icon="check" type="submit" disabled={submitting} className="w-full">{submitting ? 'Creating...' : 'Create Hospital'}</Button><button type="button" onClick={cancel} className="min-h-10 w-full rounded-lg font-medium text-muted hover:bg-canvas">Cancel</button></div>
      </aside>
    </div>
  </form>
}

type Settings = { agent: string; voice: string; language: string; online: boolean; booking: boolean; transfer: boolean; transcripts: boolean; greeting: string }
function AISettings({ value, onSave, notify }: { value: Settings; onSave: (value: Settings) => void; notify: (text: string) => void }) {
  const [draft, setDraft] = useState(value)
  const set = <K extends keyof Settings,>(key: K, next: Settings[K]) => setDraft(old => ({ ...old, [key]: next }))
  const save = () => { if (!draft.agent.trim() || !draft.greeting.trim()) { notify('Enter an agent name and greeting'); return } onSave(draft) }
  const preview = () => {
    if (!('speechSynthesis' in window)) { notify('Voice preview is not available in this browser'); return }
    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(draft.greeting)
    speech.lang = ({ English: 'en-IN', Hindi: 'hi-IN', Tamil: 'ta-IN', Telugu: 'te-IN', Kannada: 'kn-IN', Marathi: 'mr-IN' })[draft.language] ?? 'en-IN'
    speech.rate = draft.voice.startsWith('Mira') ? 0.87 : draft.voice.startsWith('Dev') ? 1.08 : 0.96
    window.speechSynthesis.speak(speech)
  }
  useEffect(() => () => { window.speechSynthesis?.cancel() }, [])
  return <>
    <Heading title="AI Settings" subtitle="Configure the voice and behavior of your AI receptionist"><Button onClick={() => { setDraft(value); notify('Unsaved settings discarded') }}>Discard</Button><Button primary icon="check" onClick={save}>Save Settings</Button></Heading>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className={panel}><div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">AI Receptionist</h2><p className="mt-1 text-muted">Manage how your assistant greets callers.</p></div><div className="grid gap-4 p-6 sm:grid-cols-2"><Field label="AI Agent Name"><input className={`${field} w-full`} value={draft.agent} onChange={e => set('agent', e.target.value)} /></Field><Field label="Primary Language"><Select label="Primary Language" options={languages} value={draft.language} onChange={next => set('language', next)} /></Field><Field label="Voice"><Select label="Voice" options={['Aria · Warm & professional', 'Mira · Calm & clear', 'Dev · Friendly & direct']} value={draft.voice} onChange={next => set('voice', next)} /></Field><div className="flex items-end"><Button icon="play" onClick={preview}>Preview Voice</Button></div><div className="sm:col-span-2"><Field label="Welcome Greeting"><textarea className={`${field} min-h-24 w-full py-3`} value={draft.greeting} onChange={e => set('greeting', e.target.value)} /></Field></div></div></section>
      <section className={panel}><div className="border-b border-line px-6 py-5"><h2 className="text-base font-semibold">Call Handling</h2><p className="mt-1 text-muted">These settings apply to the demo workspace only.</p></div>{([['online', 'AI Agent Online', 'Show the receptionist as available.'], ['booking', 'Appointment Booking', 'Allow the assistant to offer available slots.'], ['transfer', 'Front Desk Transfer', 'Show transfer as an available call outcome.'], ['transcripts', 'Call Transcripts', 'Enable transcript capture in the demo configuration.']] as const).map(([key, label, desc]) => <div key={key} className="flex items-center justify-between gap-3 border-b border-line px-6 py-3 last:border-b-0"><div><h3 className="font-semibold">{label}</h3><p className="text-muted">{desc}</p></div><Switch label={label} checked={draft[key]} onChange={next => set(key, next)} /></div>)}</section>
    </div>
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
