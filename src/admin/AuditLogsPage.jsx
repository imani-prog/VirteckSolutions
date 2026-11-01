import { useMemo, useState } from 'react'
import { Clipboard, Search, Trash2 } from 'lucide-react'
import { clearAuditLog, getAuditLog } from './adminAccess'

export default function AuditLogsPage() {
  const [logs, setLogs] = useState(() => getAuditLog())
  const [query, setQuery] = useState('')
  const filteredLogs = useMemo(() => {
    const value = query.trim().toLowerCase()
    if (!value) return logs
    return logs.filter((log) => [
      log.eventType, log.status, log.actorId, log.actor, log.actorEmail, log.role,
      log.action, log.entityType, log.entity, log.entityId, log.details, log.source,
    ].join(' ').toLowerCase().includes(value))
  }, [logs, query])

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
        <button type="button" onClick={clearLogs} disabled={!logs.length} className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"><Trash2 className="h-3.5 w-3.5" /> Clear logs</button>
      </div>

      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search activity..." aria-label="Search audit logs" className="h-8 w-full rounded-md border border-gray-200 pl-8 pr-2 text-xs outline-none accent-focus" />
          </div>
          <span className="text-[11px] text-gray-400">{filteredLogs.length} entr{filteredLogs.length === 1 ? 'y' : 'ies'}</span>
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
                    <td className="break-all px-4 py-3 font-mono text-[10px] text-gray-500">{log.actorId || '—'}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{log.actor || '—'}</td>
                    <td className="break-all px-4 py-3 text-gray-500">{log.actorEmail || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{log.role || '—'}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{log.action}</td>
                    <td className="px-4 py-3 text-gray-500">{log.entityType || 'Record'}</td>
                    <td className="px-4 py-3 text-gray-600">{log.entity || '—'}</td>
                    <td className="break-all px-4 py-3 font-mono text-[10px] text-gray-500">{log.entityId || log.entity || '—'}</td>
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
