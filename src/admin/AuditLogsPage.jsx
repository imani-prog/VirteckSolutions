import { useMemo, useState } from 'react'
import { Clipboard, Download, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { clearAuditLog, getAuditLog } from './adminAccess'

const INITIAL_FILTERS = { eventType: 'All events', status: 'All results', role: 'All roles', date: 'All time' }

function toCsvValue(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState(() => getAuditLog())
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => value !== INITIAL_FILTERS[key])
  const filteredLogs = useMemo(() => {
    const value = query.trim().toLowerCase()
    const now = Date.now()
    const dateThreshold = filters.date === 'Today' ? now - 86400000
      : filters.date === 'Last 7 days' ? now - 7 * 86400000
        : filters.date === 'Last 30 days' ? now - 30 * 86400000
          : 0
    return logs.filter((log) => {
      const matchesQuery = !value || [
      log.eventType, log.status, log.actorId, log.actor, log.actorEmail, log.role,
      log.action, log.entityType, log.entity, log.entityId, log.details, log.source,
      ].join(' ').toLowerCase().includes(value)
      const matchesEvent = filters.eventType === 'All events' || log.eventType === filters.eventType
      const matchesStatus = filters.status === 'All results' || log.status === filters.status
      const matchesRole = filters.role === 'All roles' || log.role === filters.role
      const matchesDate = !dateThreshold || new Date(log.createdAt).getTime() >= dateThreshold
      return matchesQuery && matchesEvent && matchesStatus && matchesRole && matchesDate
    })
  }, [logs, query, filters])

  const refreshLogs = () => setLogs(getAuditLog())

  const exportLogs = () => {
    const headers = ['Date & time', 'Event', 'Result', 'Actor ID', 'Actor', 'Actor email', 'Role', 'Action', 'Entity type', 'Entity', 'Entity ID', 'Details', 'Source']
    const rows = filteredLogs.map((log) => [
      log.createdAt, log.eventType, log.status, log.actorId, log.actor, log.actorEmail, log.role,
      log.action, log.entityType, log.entity, log.entityId, log.details, log.source,
    ])
    const csv = [headers, ...rows].map((row) => row.map(toCsvValue).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `virteck-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const copyId = async (value) => {
    if (!value || value === '—') return
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // Copy is a convenience action; the ID remains visible when clipboard access is unavailable.
    }
  }

  const clearLogs = () => {
    if (!window.confirm('Clear all audit log entries? This cannot be undone.')) return
    clearAuditLog()
    setLogs([])
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">Audit logs</h1>
          <p className="mt-1 text-xs text-gray-500">Review administrative changes and security activity.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={refreshLogs} className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
          <button type="button" onClick={exportLogs} disabled={!filteredLogs.length} className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"><Download className="h-3.5 w-3.5" /> Export CSV</button>
          <button type="button" onClick={clearLogs} disabled={!logs.length} className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" /> Clear logs</button>
        </div>
      </div>

      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search activity..." aria-label="Search audit logs" className="h-8 w-full rounded-md border border-gray-200 pl-8 pr-2 text-xs outline-none accent-focus" />
          </div>
          <select value={filters.eventType} onChange={(event) => setFilters({ ...filters, eventType: event.target.value })} className="h-8 rounded-md border border-gray-200 px-2 text-xs outline-none accent-focus" aria-label="Filter by event type">
            {['All events', 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'].map((option) => <option key={option}>{option}</option>)}
          </select>
          <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="h-8 rounded-md border border-gray-200 px-2 text-xs outline-none accent-focus" aria-label="Filter by result">
            {['All results', 'Success', 'Failed'].map((option) => <option key={option}>{option}</option>)}
          </select>
          <select value={filters.role} onChange={(event) => setFilters({ ...filters, role: event.target.value })} className="h-8 rounded-md border border-gray-200 px-2 text-xs outline-none accent-focus" aria-label="Filter by role">
            {['All roles', 'Owner', 'Manager', 'Fulfillment', 'Viewer'].map((option) => <option key={option}>{option}</option>)}
          </select>
          <select value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} className="h-8 rounded-md border border-gray-200 px-2 text-xs outline-none accent-focus" aria-label="Filter by date">
            {['All time', 'Today', 'Last 7 days', 'Last 30 days'].map((option) => <option key={option}>{option}</option>)}
          </select>
          {(query || hasActiveFilters) && <button type="button" onClick={() => { setQuery(''); setFilters(INITIAL_FILTERS) }} className="inline-flex h-8 items-center gap-1 px-2 text-xs text-gray-500 hover:text-gray-800"><X className="h-3.5 w-3.5" /> Reset</button>}
          <span className="ml-auto self-center text-[11px] text-gray-400">{filteredLogs.length} entr{filteredLogs.length === 1 ? 'y' : 'ies'}</span>
        </div>
        {filteredLogs.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1700px] table-fixed text-left text-xs">
              <thead className="border-b border-gray-200 bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="w-40 px-4 py-3 font-semibold">Date & time</th>
                  <th className="w-24 px-4 py-3 font-semibold">Event</th>
                  <th className="w-24 px-4 py-3 font-semibold">Result</th>
                  <th className="w-32 px-4 py-3 font-semibold">Actor ID</th>
                  <th className="w-36 px-4 py-3 font-semibold">Actor</th>
                  <th className="w-48 px-4 py-3 font-semibold">Actor email</th>
                  <th className="w-28 px-4 py-3 font-semibold">Role</th>
                  <th className="w-44 px-4 py-3 font-semibold">Action</th>
                  <th className="w-28 px-4 py-3 font-semibold">Entity type</th>
                  <th className="w-40 px-4 py-3 font-semibold">Entity</th>
                  <th className="w-36 px-4 py-3 font-semibold">Entity ID</th>
                  <th className="w-64 px-4 py-3 font-semibold">Details</th>
                  <th className="w-32 px-4 py-3 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="align-top hover:bg-gray-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-gray-500">
                      {new Date(log.createdAt).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-600">{log.eventType || 'UPDATE'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${log.status === 'Failed' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                        {log.status || 'Success'}
                      </span>
                    </td>
                    <td className="break-all px-4 py-3 font-mono text-[10px] text-gray-500">{log.actorId || '—'}{log.actorId && <button type="button" title="Copy actor ID" onClick={() => copyId(log.actorId)} className="ml-1 text-gray-400 hover:text-gray-800">⧉</button>}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{log.actor || '—'}</td>
                    <td className="break-all px-4 py-3 text-gray-500">{log.actorEmail || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{log.role || '—'}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{log.action}</td>
                    <td className="px-4 py-3 text-gray-500">{log.entityType || 'Record'}</td>
                    <td className="px-4 py-3 text-gray-600">{log.entity || '—'}</td>
                    <td className="break-all px-4 py-3 font-mono text-[10px] text-gray-500">{log.entityId || log.entity || '—'}{(log.entityId || log.entity) && <button type="button" title="Copy entity ID" onClick={() => copyId(log.entityId || log.entity)} className="ml-1 text-gray-400 hover:text-gray-800">⧉</button>}</td>
                    <td className="px-4 py-3 text-gray-500">{log.details || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{log.source || 'Admin panel'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center"><Clipboard className="mx-auto h-6 w-6 text-gray-300" /><p className="mt-2 text-xs font-medium text-gray-600">{logs.length ? 'No matching activity' : 'No audit activity yet'}</p><p className="mt-1 text-[11px] text-gray-400">Changes made by administrators will appear here.</p></div>
        )}
      </section>
    </div>
  )
}
