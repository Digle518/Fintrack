import { useEffect, useState } from 'react'
import { api } from '../api'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#38bdf8', '#22c55e', '#ef4444', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316']

export default function Analytics() {
  const [data, setData] = useState<any>(null)
  const [range, setRange] = useState({ from: '', to: '' })

  const load = () => {
    const p = new URLSearchParams()
    if (range.from) p.set('date_from', range.from)
    if (range.to) p.set('date_to', range.to)
    api.get('/analytics?' + p.toString()).then(setData).catch(console.error)
  }
  useEffect(() => { load() }, [])

  if (!data) return <p>Загрузка...</p>

  const expenses = data.categories.filter((c: any) => c.kind === 'expense')
  const incomes = data.categories.filter((c: any) => c.kind === 'income')
  const fmt = (n: number) => (n / 100).toLocaleString('ru-RU', { maximumFractionDigits: 0 })

  return (
    <div>
      <h1>Аналитика</h1>
      <div className="card">
        <div className="row">
          <div><label>С даты</label><input type="date" value={range.from} onChange={e => setRange({...range, from: e.target.value})} /></div>
          <div><label>По дату</label><input type="date" value={range.to} onChange={e => setRange({...range, to: e.target.value})} /></div>
        </div>
        <button style={{ marginTop: 8 }} onClick={load}>Применить</button>
      </div>

      <div className="grid">
        <div className="card">
          <h3>Расходы по категориям</h3>
          {expenses.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={expenses} dataKey="amount" nameKey="name" outerRadius={90} label={(e: any) => e.name}>
                  {expenses.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="muted">Нет данных.</p>}
        </div>

        <div className="card">
          <h3>Доходы по категориям</h3>
          {incomes.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={incomes} dataKey="amount" nameKey="name" outerRadius={90} label={(e: any) => e.name}>
                  {incomes.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="muted">Нет данных.</p>}
        </div>
      </div>

      <div className="card">
        <h3>Динамика по месяцам</h3>
        {data.months.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.months}>
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" tickFormatter={fmt} />
              <Tooltip formatter={(v: any) => fmt(v)} />
              <Legend />
              <Bar dataKey="income" name="Доходы" fill="#22c55e" />
              <Bar dataKey="expense" name="Расходы" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="muted">Нет данных.</p>}
      </div>
    </div>
  )
}