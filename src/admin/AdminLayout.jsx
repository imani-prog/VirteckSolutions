
import { Outlet, Navigate } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'
import { isAdminAuthed } from './adminAuth'

export default function AdminLayout() {
  if (!isAdminAuthed()) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen">
      {/* Fixed sidebar */}
      <AdminSidebar />

      {/* Main content area */}
      <div className="lg:ml-56">
        {/* Sticky navbar */}
        <AdminTopbar />

        {/* Dashboard/content */}
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
