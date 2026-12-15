import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppShell from './components/AppShell'
import MenuPage from './pages/MenuPage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import KitchenPage from './pages/KitchenPage'
import BillingPage from './pages/BillingPage'
import AdminMenuPage from './pages/AdminMenuPage'
import AdminTablesPage from './pages/AdminTablesPage'
import AdminReportsPage from './pages/AdminReportsPage'
import LoginPage from './pages/LoginPage'

function Protected({ roles, children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (!roles.includes(user.role)) return <Navigate to={user.role === 'kitchen' ? '/kitchen' : user.role === 'cashier' ? '/billing' : '/admin/menu'} replace />
  return children
}

function StaffPage({ roles, children }) {
  return <Protected roles={roles}><AppShell staff>{children}</AppShell></Protected>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/menu?table=5" replace />} />
    <Route path="/menu" element={<AppShell><MenuPage /></AppShell>} />
    <Route path="/cart" element={<AppShell><CartPage /></AppShell>} />
    <Route path="/orders" element={<AppShell><OrdersPage /></AppShell>} />
    <Route path="/kitchen" element={<StaffPage roles={['kitchen', 'admin']}><KitchenPage /></StaffPage>} />
    <Route path="/billing" element={<StaffPage roles={['cashier', 'admin']}><BillingPage /></StaffPage>} />
    <Route path="/admin/menu" element={<StaffPage roles={['admin']}><AdminMenuPage /></StaffPage>} />
    <Route path="/admin/tables" element={<StaffPage roles={['admin']}><AdminTablesPage /></StaffPage>} />
    <Route path="/admin/reports" element={<StaffPage roles={['admin']}><AdminReportsPage /></StaffPage>} />
    <Route path="/login" element={<AppShell><LoginPage /></AppShell>} />
    <Route path="*" element={<Navigate to="/menu?table=5" replace />} />
  </Routes>
}
