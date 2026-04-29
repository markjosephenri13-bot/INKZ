import React from 'react'
import RoleRoute from '@components/auth/RoleRoute'
import ClientLayout from '@components/layout/ClientLayout'
import ClientDashboard from '@pages/client/ClientDashboard'
import BrowseArtistsPage from '@pages/client/BrowseArtistsPage'
import ArtistDetailPage from '@pages/client/ArtistDetailPage'
import TattooPreviewPage from '@pages/client/TattooPreviewPage'
import SubmitInquiryPage from '@pages/client/SubmitInquiryPage'
import QuotesPage from '@pages/client/QuotesPage'
import QuoteDetailPage from '@pages/client/QuoteDetailPage'
import PaymentPage from '@pages/client/PaymentPage'
import PaymentSuccessPage from '@pages/client/PaymentSuccessPage'
import BookingHistoryPage from '@pages/client/BookingHistoryPage'
import ClientProfilePage from '@pages/client/ClientProfilePage'

const withClientLayout = (Component) => (
  <RoleRoute role="client">
    <ClientLayout>
      <Component />
    </ClientLayout>
  </RoleRoute>
)

export const clientRoutes = [
  { path: '/dashboard',          element: withClientLayout(ClientDashboard) },
  { path: '/browse',             element: withClientLayout(BrowseArtistsPage) },
  { path: '/browse/:id',         element: withClientLayout(ArtistDetailPage) },
  { path: '/preview',            element: withClientLayout(TattooPreviewPage) },
  { path: '/inquiry',            element: withClientLayout(SubmitInquiryPage) },
  { path: '/inquiry/:artistId',  element: withClientLayout(SubmitInquiryPage) },
  { path: '/quotes',             element: withClientLayout(QuotesPage) },
  { path: '/quotes/:id',         element: withClientLayout(QuoteDetailPage) },
  { path: '/payment/:quoteId',   element: withClientLayout(PaymentPage) },
  { path: '/payment/success',    element: withClientLayout(PaymentSuccessPage) },
  { path: '/history',            element: withClientLayout(BookingHistoryPage) },
  { path: '/profile',            element: withClientLayout(ClientProfilePage) },
]
