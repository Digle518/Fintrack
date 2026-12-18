import { NavLink, useLocation } from 'react-router-dom'
import { ReactNode, useState } from 'react'
import QuickAdd from './QuickAdd'

const NAV = [
  { to: '/', label: 'Дашборд', icon: '📊' },
  { to: '/transactions', label: 'Транзакции', icon: '💸' },
  { to: '/recurring', label: 'Платежи', icon: '🔁' },
  { to: '/installments', label: 'Рассрочки', icon: '📅' },
  { to: '/wishes', label: 'Хотелки', icon: '⭐' },
  { to: '/analytics', label: 'Аналитика', icon: '📈' },
  { to: '/settings', label: 'Настройки', icon: '⚙️' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const [showQuick, setShowQuick] = useState(false)
  const loc = useLocation()
  return (
    <div className="layout">
      <aside className="sidebar">
        <h2 style={{ marginBottom: 16 }}>FinTrack</h2>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({isActive}) => isActive ? 'active' : ''}>
            {n.icon} {n.label}
          </NavLink>
        ))}
      </aside>
      <main className="content">
        {children}
      </main>
      <button className="fab" onClick={() => setShowQuick(true)} title="Быстрый ввод">+</button>
      {showQuick && <QuickAdd onClose={() => setShowQuick(false)} />}
      <nav className="mobile-nav">
        {NAV.slice(0, 5).map(n => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({isActive}) => isActive ? 'active' : ''}>
            <span>{n.icon}</span><span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}