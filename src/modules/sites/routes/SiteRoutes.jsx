import { Routes, Route } from 'react-router-dom'
import SiteDashboard from '../pages/SiteDashboard'
import SiteList from '../pages/SiteList'
import CreateSite from '../pages/CreateSite'
import SiteDetails from '../pages/SiteDetails'

export default function SiteRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SiteDashboard />} />
      <Route path="/list" element={<SiteList />} />
      <Route path="/new" element={<CreateSite />} />
      <Route path="/edit/:id" element={<CreateSite />} />
      <Route path="/:id" element={<SiteDetails />} />
    </Routes>
  )
}
