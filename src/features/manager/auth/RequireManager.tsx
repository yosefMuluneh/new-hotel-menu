import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useManagerAuth } from './ManagerAuthProvider'

export function RequireManager() {
  const { loading, isManager } = useManagerAuth()
  const location = useLocation()
  if (loading) return <div className="grid min-h-screen place-items-center bg-[#f5f3ec] text-sm text-[#627064]">Checking manager session…</div>
  if (!isManager) return <Navigate to="/manager/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
