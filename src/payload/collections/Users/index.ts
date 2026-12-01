import { APIError, type CollectionConfig } from 'payload'

import { isSuperAdmin, ROLES, superAdminField } from '../../access/roles'
import { auditLogin, auditLogout } from '../../hooks/audit'
import { switchedOff } from '../../switched-off'

/**
 * People who use the admin (BLUEPRINT §7). Roles decide what they can do; editors can be limited
 * to their divisions. Five failed logins lock an account for 15 minutes; a super admin can
 * deactivate an account without deleting it.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req: { user } }) => Boolean(user && (user as { roles?: string[] }).roles?.length),
    create: ({ req: { user } }) => isSuperAdmin(user),
    delete: ({ req: { user } }) => isSuperAdmin(user),
    // Colleagues' names appear as assignees and authors, so signed-in users can read users.
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user }, id }) => isSuperAdmin(user) || user?.id === id,
  },
  admin: {
    group: 'System',
    defaultColumns: ['name', 'email', 'roles', 'active'],
    useAsTitle: 'name',
  },
  auth: {
    // BLUEPRINT §6.2: lock the account after 5 failed logins.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // The sign-in cookie travels only over HTTPS in production (browsers allow it on localhost).
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: [
        { label: 'Super admin', value: 'superAdmin' },
        { label: 'Publisher', value: 'publisher' },
        { label: 'Editor', value: 'editor' },
        { label: 'HR', value: 'hr' },
        { label: 'Sales', value: 'sales' },
      ] satisfies { label: string; value: (typeof ROLES)[number] }[],
      access: { create: superAdminField, update: superAdminField },
      saveToJWT: true,
    },
    {
      name: 'divisions',
      type: 'relationship',
      relationTo: 'divisions',
      hasMany: true,
      access: { create: superAdminField, update: superAdminField },
      admin: {
        description: 'Limits an editor to content tagged with these divisions. Empty: no limit.',
        hidden: switchedOff('divisions'),
      },
      saveToJWT: true,
    },
    {
      // The guided tours this person has seen, so each shows once on any computer (ADR-0023).
      // They update it themselves as a tour ends; the Help panel shows a tour again on request.
      name: 'toursSeen',
      type: 'json',
      admin: { hidden: true },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      access: { create: superAdminField, update: superAdminField },
      admin: { position: 'sidebar', description: 'Inactive users can’t sign in.' },
    },
    {
      // The Google sign-in plugin's field for a provider's user id (ADR-0031). Accounts are
      // matched by email, so it stays empty. It's declared here, always, so the table is the same
      // with Google sign-in on or off, and so the plugin doesn't add it readable by everyone.
      name: 'sub',
      type: 'text',
      index: true,
      access: { read: superAdminField, create: () => false, update: () => false },
      admin: { hidden: true },
    },
  ],
  hooks: {
    beforeChange: [
      // Deactivating an account signs it out everywhere at once: its sessions go, so the
      // tokens it holds stop working (they'd otherwise last, refreshed, while its tabs stay open).
      ({ data, operation, originalDoc }) =>
        operation === 'update' && data.active === false && originalDoc?.active !== false
          ? { ...data, sessions: [] }
          : data,
      // The very first account (create-first-user) is the super admin. Seeds and tests that
      // set roles on purpose pass `keepRoles` in the context.
      async ({ data, operation, req }) => {
        if (operation !== 'create' || req.context?.keepRoles) return data
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          overrideAccess: true,
          req,
        })
        return totalDocs === 0 ? { ...data, roles: ['superAdmin'], active: true } : data
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (user.active === false) throw new APIError('This account is deactivated.', 403)
        return user
      },
    ],
    afterLogin: [auditLogin],
    afterLogout: [auditLogout],
  },
  timestamps: true,
}
