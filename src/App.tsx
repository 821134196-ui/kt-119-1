import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import DashboardPage from '@/pages/DashboardPage'
import RoutesPage from '@/pages/RoutesPage'
import MapPage from '@/pages/MapPage'
import ComparePage from '@/pages/ComparePage'
import AlertsPage from '@/pages/AlertsPage'
import ReportPage from '@/pages/ReportPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="alerts" element={<AlertsPage />} />
        <Route path="report" element={<ReportPage />} />
      </Route>
    </Routes>
  )
}
