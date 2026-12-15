const steps = [
  ['new', 'Sent'],
  ['preparing', 'Preparing'],
  ['ready', 'Ready'],
  ['served', 'Served'],
]

export default function StatusTracker({ status }) {
  const current = status === 'accepted' ? 1 : steps.findIndex(([key]) => key === status)
  if (status === 'rejected') return <span className="status-badge rejected">Rejected</span>
  return <div className="status-tracker">{steps.map(([key, label], index) => <div key={key} className={`status-step ${index <= current ? 'complete' : ''}`}><span className="status-dot">{index < current ? '✓' : ''}</span><span>{label}</span></div>)}</div>
}
