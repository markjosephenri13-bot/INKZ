import React from 'react'
import RoleRoute from '@components/auth/RoleRoute'
import AdminLayout from '@components/layout/AdminLayout'
import AdminDashboard from '@pages/admin/AdminDashboard'
import ManageArtistsPage from '@pages/admin/ManageArtistsPage'
import ArtistFormPage from '@pages/admin/ArtistFormPage'
import InquiriesPage from '@pages/admin/InquiriesPage'
import InquiryDetailPage from '@pages/admin/InquiryDetailPage'
import QuoteManagementPage from '@pages/admin/QuoteManagementPage'
import AppointmentsPage from '@pages/admin/AppointmentsPage'
import AppointmentDetailPage from '@pages/admin/AppointmentDetailPage'
import TransactionsPage from '@pages/admin/TransactionsPage'
import ReportsPage from '@pages/admin/ReportsPage'

const withAdminLayout = (Component) => (
  <RoleRoute role="manager">
    <AdminLayout>
      <Component />
    </AdminLayout>
  </RoleRoute>
)

export const adminRoutes = [
  { path: '/admin',                        element: withAdminLayout(AdminDashboard) },
  { path: '/admin/artists',                element: withAdminLayout(ManageArtistsPage) },
  { path: '/admin/artists/new',            element: withAdminLayout(ArtistFormPage) },
  { path: '/admin/artists/:id/edit',       element: withAdminLayout(ArtistFormPage) },
  { path: '/admin/inquiries',              element: withAdminLayout(InquiriesPage) },
  { path: '/admin/inquiries/:id',          element: withAdminLayout(InquiryDetailPage) },
  { path: '/admin/quotes',                 element: withAdminLayout(QuoteManagementPage) },
  { path: '/admin/appointments',           element: withAdminLayout(AppointmentsPage) },
  { path: '/admin/appointments/:id',       element: withAdminLayout(AppointmentDetailPage) },
  { path: '/admin/transactions',           element: withAdminLayout(TransactionsPage) },
  { path: '/admin/reports',               element: withAdminLayout(ReportsPage) },
]
