import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppShell({ children, staff = false }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const links = staff
    ? [['/kitchen', 'Kitchen'], ['/billing', 'Billing'], ['/admin/menu', 'Menu'], ['/admin/tables', 'Tables'], ['/admin/reports', 'Reports']]
    : [['/menu?table=5', 'Menu'], ['/orders', 'Orders']]

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/menu?table=5"><span className="brand-mark">T</span><span>table<span className="brand-light"> & thyme</span></span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          {links.map(([to, label]) => <NavLink key={label} to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>{label}</NavLink>)}
        </nav>
        <div className="topbar-actions">
          {user ? <><span className="user-chip">{user.name.split(' ')[0]} · {user.role}</span><button className="text-button" onClick={() => { signOut(); navigate('/login') }}>Sign out</button></> : <Link className="text-button" to="/login">Staff sign in</Link>}
        </div>
      </header>
      <main className="page-content">{children}</main>
      <footer className="site-footer"><span>Made for good food and good company.</span><span>Table & Thyme · Chennai</span></footer>
    </div>
  )
}
