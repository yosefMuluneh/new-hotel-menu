import { Navigate, Route, Routes } from 'react-router-dom'
import MenuPage from './features/menu/pages/MenuPage'
import { ManagerLoginPage } from './features/manager/pages/ManagerLoginPage'
import { ManagerDashboardPage } from './features/manager/pages/ManagerDashboardPage'
import { MenuManagementPage } from './features/manager/pages/MenuManagementPage'
import { CategoriesPage } from './features/manager/pages/CategoriesPage'
import { WaiterRequestsPage } from './features/manager/pages/WaiterRequestsPage'
import { SettingsPage } from './features/manager/pages/SettingsPage'
import { ManagerLayout } from './features/manager/components/ManagerLayout'
import { RequireManager } from './features/manager/auth/RequireManager'

export default function App() {
  return <Routes>
    <Route path="/" element={<MenuPage />} />
    <Route path="/manager/login" element={<ManagerLoginPage />} />
    <Route element={<RequireManager />}>
      <Route path="/manager" element={<ManagerLayout />}>
        <Route index element={<ManagerDashboardPage />} />
        <Route path="menu" element={<MenuManagementPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="requests" element={<WaiterRequestsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
