const TEAM_KEY = 'Virteck-admin-team'
const AUDIT_KEY = 'Virteck-admin-audit-log'
const CURRENT_ADMIN_KEY = 'Virteck-admin-current-user'

export const ROLE_PERMISSIONS = {
  Owner: ['*'],
  Manager: ['dashboard.view', 'products.manage', 'inventory.manage', 'orders.manage', 'customers.view', 'marketing.manage', 'finance.view', 'audit.view'],
  Fulfillment: ['dashboard.view', 'inventory.manage', 'orders.manage', 'customers.view'],
  Viewer: ['dashboard.view', 'products.view', 'inventory.view', 'orders.view', 'customers.view', 'finance.view'],
}

export const ROLE_DESCRIPTIONS = {
  Owner: 'Full access, including team and security settings.',
  Manager: 'Manage the store, catalog, orders and marketing.',
  Fulfillment: 'Process orders and manage inventory operations.',
  Viewer: 'Read-only access to dashboards and reports.',
}

const DEFAULT_TEAM = [
  { id: 'admin-owner', name: 'Administrator', email: 'admin@virteck.com', role: 'Owner', status: 'Active' },
  { id: 'team-sarah', name: 'Sarah Mwangi', email: 'sarah@virteck.com', role: 'Manager', status: 'Active' },
  { id: 'team-daniel', name: 'Daniel Otieno', email: 'daniel@virteck.com', role: 'Fulfillment', status: 'Active' },
  { id: 'team-amina', name: 'Amina Hassan', email: 'amina@virteck.com', role: 'Viewer', status: 'Active' },
]

const DEFAULT_AUDIT_LOG = [
  {
    id: 'audit-demo-1',
    eventType: 'UPDATE',
    status: 'Success',
    actorId: 'admin-owner',
    actor: 'Administrator',
    actorEmail: 'admin@virteck.com',
    role: 'Owner',
    action: 'Updated order status',
    entityType: 'Order',
    entity: 'Order',
    entityId: 'VT-1048',
    details: 'Moved from Packed to Shipped',
    source: 'Admin panel',
    createdAt: '2026-11-01T00:42:00.000Z',
  },
  {
    id: 'audit-demo-2',
    eventType: 'UPDATE',
    status: 'Success',
    actorId: 'team-sarah',
    actor: 'Sarah Mwangi',
    actorEmail: 'sarah@virteck.com',
    role: 'Manager',
    action: 'Adjusted inventory',
    entityType: 'Product',
    entity: 'Classic Leather Tote',
    entityId: 'prod-1042',
    details: 'Added 24 units',
    source: 'Admin panel',
    createdAt: '2026-10-31T14:18:00.000Z',
  },
  {
    id: 'audit-demo-3',
    eventType: 'UPDATE',
    status: 'Success',
    actorId: 'team-daniel',
    actor: 'Daniel Otieno',
    actorEmail: 'daniel@virteck.com',
    role: 'Fulfillment',
    action: 'Updated payment status',
    entityType: 'Order',
    entity: 'Order',
    entityId: 'VT-1046',
    details: 'Marked as Paid',
    source: 'Admin panel',
    createdAt: '2026-10-31T11:05:00.000Z',
  },
  {
    id: 'audit-demo-4',
    eventType: 'CREATE',
    status: 'Success',
    actorId: 'admin-owner',
    actor: 'Administrator',
    actorEmail: 'admin@virteck.com',
    role: 'Owner',
    action: 'Added team member',
    entityType: 'Team member',
    entity: 'Team member',
    entityId: 'team-amina',
    details: 'Viewer role',
    source: 'Admin panel',
    createdAt: '2026-10-30T09:30:00.000Z',
  },
  {
    id: 'audit-demo-5',
    eventType: 'CREATE',
    status: 'Success',
    actorId: 'team-sarah',
    actor: 'Sarah Mwangi',
    actorEmail: 'sarah@virteck.com',
    role: 'Manager',
    action: 'Created promotion',
    entityType: 'Promotion',
    entity: 'Promotion',
    entityId: 'promo-welcome10',
    details: '10% off first order',
    source: 'Admin panel',
    createdAt: '2026-10-29T16:45:00.000Z',
  },
  {
    id: 'audit-demo-6',
    eventType: 'DELETE',
    status: 'Success',
    actorId: 'admin-owner',
    actor: 'Administrator',
    actorEmail: 'admin@virteck.com',
    role: 'Owner',
    action: 'Deleted product',
    entityType: 'Product',
    entity: 'Product',
    entityId: 'prod-0981',
    details: 'Removed discontinued wireless charger',
    source: 'Admin panel',
    createdAt: '2026-10-28T13:22:00.000Z',
  },
  {
    id: 'audit-demo-7',
    eventType: 'UPDATE',
    status: 'Failed',
    actorId: 'team-daniel',
    actor: 'Daniel Otieno',
    actorEmail: 'daniel@virteck.com',
    role: 'Fulfillment',
    action: 'Updated shipment tracking',
    entityType: 'Order',
    entity: 'Order',
    entityId: 'VT-1041',
    details: 'Carrier API rejected tracking number',
    source: 'Admin panel',
    createdAt: '2026-10-28T10:14:00.000Z',
  },
  {
    id: 'audit-demo-8',
    eventType: 'LOGIN',
    status: 'Success',
    actorId: 'team-amina',
    actor: 'Amina Hassan',
    actorEmail: 'amina@virteck.com',
    role: 'Viewer',
    action: 'Signed in',
    entityType: 'Admin session',
    entity: 'Admin session',
    entityId: 'session-7f29',
    details: 'Password authentication',
    source: 'Admin panel',
    createdAt: '2026-10-27T07:51:00.000Z',
  },
  {
    id: 'audit-demo-9',
    eventType: 'UPDATE',
    status: 'Success',
    actorId: 'admin-owner',
    actor: 'Administrator',
    actorEmail: 'admin@virteck.com',
    role: 'Owner',
    action: 'Updated store settings',
    entityType: 'Settings',
    entity: 'Store settings',
    entityId: 'store-default',
    details: 'Changed default currency to KES',
    source: 'Admin panel',
    createdAt: '2026-10-26T15:40:00.000Z',
  },
  {
    id: 'audit-demo-10',
    eventType: 'DELETE',
    status: 'Failed',
    actorId: 'team-sarah',
    actor: 'Sarah Mwangi',
    actorEmail: 'sarah@virteck.com',
    role: 'Manager',
    action: 'Deleted promotion',
    entityType: 'Promotion',
    entity: 'Promotion',
    entityId: 'promo-flashsale',
    details: 'Permission denied: owner approval required',
    source: 'Admin panel',
    createdAt: '2026-10-29T16:45:00.000Z',
  },
]

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The in-memory UI remains usable if browser storage is unavailable.
  }
}

export function getTeamMembers() {
  return read(TEAM_KEY, null) || DEFAULT_TEAM
}

export function saveTeamMembers(members) {
  write(TEAM_KEY, members)
}

export function getCurrentAdmin() {
  return read(CURRENT_ADMIN_KEY, DEFAULT_TEAM[0])
}

export function setCurrentAdmin(member) {
  write(CURRENT_ADMIN_KEY, member)
}

export function can(permission, member = getCurrentAdmin()) {
  const permissions = ROLE_PERMISSIONS[member?.role] || []
  const [resource, action] = permission.split('.')
  return permissions.includes('*')
    || permissions.includes(permission)
    || (action === 'view' && permissions.includes(`${resource}.manage`))
}

export function getAuditLog() {
  const storedLogs = read(AUDIT_KEY, null)
  if (!storedLogs) return DEFAULT_AUDIT_LOG
  if (storedLogs.length && storedLogs.every((log) => log.id?.startsWith('audit-demo-') && !log.actorId)) {
    return DEFAULT_AUDIT_LOG
  }
  return storedLogs.map((log) => ({
    ...log,
    eventType: log.eventType || log.action?.split(' ')[0]?.toUpperCase() || 'UPDATE',
    status: log.status || 'Success',
    actorId: log.actorId || 'unknown-actor',
    actorEmail: log.actorEmail || '—',
    entityType: log.entityType || 'Record',
    entityId: log.entityId || log.entity || 'unknown-record',
    source: log.source || 'Admin panel',
  }))
}

export function recordAudit(action, entity, details = '', metadata = {}) {
  const actor = getCurrentAdmin()
  const entry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    eventType: metadata.eventType || action.split(' ')[0].toUpperCase(),
    status: metadata.status || 'Success',
    actorId: actor.id,
    actor: actor.name,
    actorEmail: actor.email,
    role: actor.role,
    action,
    entityType: metadata.entityType || 'Record',
    entity,
    entityId: metadata.entityId || entity,
    details,
    source: metadata.source || 'Admin panel',
    createdAt: new Date().toISOString(),
  }
  write(AUDIT_KEY, [entry, ...getAuditLog()].slice(0, 250))
  return entry
}

export function clearAuditLog() {
  write(AUDIT_KEY, [])
}
