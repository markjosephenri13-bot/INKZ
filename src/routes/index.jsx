import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { publicRoutes } from './publicRoutes'
import { clientRoutes } from './clientRoutes'
import { adminRoutes } from './adminRoutes'
import NotFoundPage from '@pages/public/NotFoundPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      {publicRoutes.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}

      {/* Client routes (protected — role: client) */}
      {clientRoutes.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}

      {/* Admin routes (protected — role: manager) */}
      {adminRoutes.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
