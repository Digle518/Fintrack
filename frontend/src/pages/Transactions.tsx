import { useEffect, useState } from 'react'
import { api } from '../api'

const fmt = (n: number, cur: string) =>
  (n / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + cur

export default function Transactions() {
  const [txs, setTxs] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [cats, setCats] = useState<any[]>([])
  const [filters, setFilters] = useState({ date_from: '', date_to: '', kind: '', account_id: '', category_id: '' })

  const load = () => {
    const p = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v) p.set(k, v) })
    api.get('/transactions?' + p.toString()).then(setTxs).catch(console.error)
  }

  useEffect(() => {
    api.get('/accounts').then(setAccounts)
    api.get('/categories').then(setCats)
    load()
  }, [])

  const accName = (id: number) => accounts.find(a => a.id === id)?.name || `#${id}`
  const catName = (id: number | null) => id ? (cats.find(c => c.id === id)?.name || `#${id}`) : '—'

  const del = async (id: number) => {
    if (!confirm('Удалить?')) return
    await api.del(`/transactions/${id}`)
    load()
  }

  return (
    <div>
      <h1>Транзакции</h1>
      <div className="card">
        <div className="row">
          <div><label>С даты</label><input type="date" value={filters.date_from} onChange={e => setFilters({...filters, date_from: e.target.value})} /></div>
          <div><label>По дату</label><input type="date" value={filters.date_to} onChange={e => setFilters({...filters, date_to: e.target.value})} /></div>
          <div><label>Тип</label>
            <select value={filters.kind} onChange={e => setFilters({...filters, kind: e.target.value})}>
              <option value="">Все</option><option value="income">Доход</option><option value="expense">Расход</option>
            </select>
          </div>
          <div><label>Счёт</label>
            <select value={filters.account_id} onChange={e => setFilters({...filters, account_id: e.target.value})}>
              <option value="">Все</option>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div><label>Категория</label>
            <select value={filters.category_id} onChange={e => setFilters({...filters, category_id: e.target.value})}>
              <option value="">Все</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <button style={{ marginTop: 8 }} onClick={load}>Применить</button>
      </div>

      <div className="card">
        {txs.length === 0 && <p className="muted">Нет транзакций.</p>}
        {txs.map(t => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #334155' }}>
            <div>
              <div>{t.date} — {catName(t.category_id)}</div>
              {t.comment && <div className="muted">{t.comment}</div>}
              <div className="muted">{accName(t.account_id)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className={t.kind === 'income' ? 'stat income' : 'stat expense'} style={{ fontSize: 16 }}>
                {t.kind === 'income' ? '+' : '−'}{fmt(t.amount, t.currency)}
              </div>
              <button className="danger" style={{ marginTop: 4, padding: '4px 8px', fontSize: 12 }} onClick={() => del(t.id)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}