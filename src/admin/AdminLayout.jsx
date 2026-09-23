import { Outlet, Navigate } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'
import { isAdminAuthed } from './adminAuth'

export default function AdminLayout() {
  if (!isAdminAuthed()) return <Navigate to="/admin/login" replace />

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-paper)' }}>
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <AdminTopbar />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}