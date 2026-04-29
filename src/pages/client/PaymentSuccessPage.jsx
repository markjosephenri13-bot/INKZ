import React from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@utils/constants'

export default function PaymentSuccessPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-green-500 mb-2">Payment successful</h1>
      <p className="text-gray-400 mb-6">Thank you. Your booking flow can continue.</p>
      <Link to={ROUTES.QUOTES} className="text-yellow-600 hover:text-yellow-500">
        Back to quotes →
      </Link>
    </div>
  )
}
