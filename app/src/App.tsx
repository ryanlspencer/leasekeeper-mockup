import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ManagerLayout } from './components/layout/ManagerLayout'
import { TenantLayout } from './components/layout/TenantLayout'
import { CommandPalette } from './components/ui/CommandPalette'
import { ToastHost } from './components/ui/Toast'
import { GuidedDemo } from './components/GuidedDemo'

import LandingPage from './pages/landing/LandingPage'
import DemoRolePicker from './pages/DemoRolePicker'

import Today from './pages/manager/Today'
import Obligations from './pages/manager/Obligations'
import LeasesList from './pages/manager/LeasesList'
import LeaseDetail from './pages/manager/LeaseDetail'
import UploadLease from './pages/manager/UploadLease'
import Requests from './pages/manager/Requests'
import RequestDetail from './pages/manager/RequestDetail'
import Charges from './pages/manager/Charges'
import Tenants from './pages/manager/Tenants'

import TenantHome from './pages/tenant/Home'
import TenantNewRequest from './pages/tenant/NewRequest'
import TenantInsurance from './pages/tenant/Insurance'
import TenantAskLease from './pages/tenant/AskLease'
import TenantMessages from './pages/tenant/Messages'

export default function App() {
  return (
    <HashRouter>
      <CommandPalette />
      <ToastHost />
      <GuidedDemo />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoRolePicker />} />

        <Route path="/app" element={<ManagerLayout />}>
          <Route index element={<Navigate to="today" replace />} />
          <Route path="today" element={<Today />} />
          <Route path="obligations" element={<Obligations />} />
          <Route path="leases" element={<LeasesList />} />
          <Route path="leases/:id" element={<LeaseDetail />} />
          <Route path="upload" element={<UploadLease />} />
          <Route path="requests" element={<Requests />} />
          <Route path="requests/:id" element={<RequestDetail />} />
          <Route path="charges" element={<Charges />} />
          <Route path="tenants" element={<Tenants />} />
        </Route>

        <Route path="/tenant" element={<TenantLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<TenantHome />} />
          <Route path="request" element={<TenantNewRequest />} />
          <Route path="insurance" element={<TenantInsurance />} />
          <Route path="lease" element={<TenantAskLease />} />
          <Route path="messages" element={<TenantMessages />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
