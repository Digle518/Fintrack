import { useEffect, useState } from 'react'
import { api } from '../api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const fmt = (n: number, cur = 'BYN') =>
  (n / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + cur

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  useEffect(() => { api.get('/dashboard').then(setData).catch(console.error) }, [])
  if (!data) return <p>Загрузка...</p>

  const cur = data.base_currency
  return (
    <div>
      <h1>Дашборд</h1>
      <div className="grid">
        <div className="card">
          <p className="muted">Общий баланс</p>
          <p className="stat">{fmt(data.total_balance, cur)}</p>
        </div>
        <div className="card">
          <p className="muted">Доходы за месяц</p>
          <p className="stat income">{fmt(data.month.income, cur)}</p>
        </div>
        <div className="card">
          <p className="muted">Расходы за месяц</p>
          <p className="stat expense">{fmt(data.month.expense, cur)}</p>
        </div>
        <div className="card">
          <p className="muted">Остаток по рассрочкам</p>
          <p className="stat">{fmt(data.installments.total_remaining, cur)}</p>
        </div>
      </div>

      <div className="grid" style={{ marginTop: 12 }}>
        <div className="card">
          <h3>Счета</h3>
          {data.balances.length === 0 && <p className="muted">Нет счетов. Добавь в Настройках.</p>}
          {data.balances.map((b: any) => (
            <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>{b.name}</span>
              <span>{fmt(b.balance, b.currency)}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Ближайшие платежи</h3>
          {data.upcoming_payments.length === 0 && <p className="muted">Нет предстоящих платежей.</p>}
          {data.upcoming_payments.map((p: any) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>{p.due_date} — {p.name}</span>
              <span>{fmt(p.amount, p.currency)}</span>
            </div>
          ))}
        </div>
      </div>

      {data.installments.items.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3>Рассрочки</h3>
          {data.installments.items.map((i: any) => (
            <div key={i.id} style={{ padding: '6px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{i.name}</span>
                <span>{fmt(i.remaining, i.currency)}</span>
              </div>
              <p className="muted">
                {i.plan.monthly ? `≈ ${fmt(i.plan.monthly, i.currency)} × ${i.plan.months_left} мес.` : 'Закрыта'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}