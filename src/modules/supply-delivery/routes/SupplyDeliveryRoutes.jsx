import { Routes, Route, Navigate } from 'react-router-dom'
import SupplyDashboard from '../pages/SupplyDashboard'

export default function SupplyDeliveryRoutes() {
  return (
    <Routes>
      <Route index element={<SupplyDashboard />} />
      <Route path="*" element={<Navigate to="/supply-delivery" replace />} />
    </Routes>
  )
}
