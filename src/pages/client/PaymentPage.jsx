import React from 'react'
import { useParams } from 'react-router-dom'

export default function PaymentPage() {
  const { quoteId } = useParams()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Payment</h1>
      <p className="text-gray-400">Quote: {quoteId}</p>
      <p className="text-gray-500 mt-4 text-sm">Deposit flow (Dragonpay / GCash) integrates here.</p>
    </div>
  )
}
