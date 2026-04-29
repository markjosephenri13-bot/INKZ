import React from 'react'
import { useParams } from 'react-router-dom'

export default function AppointmentDetailPage() {
  const { id } = useParams()
  return (
    <div>
      <h1 className="text-2xl font-bold">Appointment</h1>
      <p className="text-gray-400 mt-2">Id: {id}</p>
    </div>
  )
}
