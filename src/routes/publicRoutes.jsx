import React from 'react'
import PublicLayout from '@components/layout/PublicLayout'
import LandingPage from '@pages/public/LandingPage'
import ArtistsPage from '@pages/public/ArtistsPage'
import ArtistProfilePage from '@pages/public/ArtistProfilePage'
import LoginPage from '@pages/auth/LoginPage'
import SignupPage from '@pages/auth/SignupPage'

export const publicRoutes = [
  {
    path: '/',
    element: (
      <PublicLayout>
        <LandingPage />
      </PublicLayout>
    ),
  },
  {
    path: '/artists',
    element: (
      <PublicLayout>
        <ArtistsPage />
      </PublicLayout>
    ),
  },
  {
    path: '/artists/:id',
    element: (
      <PublicLayout>
        <ArtistProfilePage />
      </PublicLayout>
    ),
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
  },
]
