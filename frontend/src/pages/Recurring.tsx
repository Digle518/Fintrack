import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Recurring() {
  const [recs, setRecs] = useState<any[]>([])
  const [occ, setOcc] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [accounts, setAccounts] = useState<any[]>([])
  const [cats, setCats] = useState<any[]>([])
  const [form, setForm] = useState<any>({ name: '', amount: '', account_id: '', category_id: '', day_of_month: 1, start_date: new Date().toISOString().slice(0,10), period: 'month', active: true })

  const load = () => {
    api.get('/recurring').then(setRecs)
    api.get('/recurring/occurrences').then(setOcc)
  }
  useEffect(() => {
    load()
    api.get('/accounts').then(setAccounts)
    api.get('/categories').then(setCats)
  }, [])

  const generate = async () => { await api.post('/recurring/generate'); load() }
  const confirm = async (id: number) => { await api.post(`/recurring/occurrences/${id}/confirm`); load() }
  const skip = async (id: number) => { await api.post(`/recurring/occurrences/${id}/skip`); load() }
  const del = async (id: number) => { if (confirm('Удалить шаблон?')) { await api.del(`/recurring/${id}`); load() } }

  const save = async () => {
    const acc = accounts.find(a => a.id === Number(form.account_id))
    if (!acc) return alert('Выбери счёт')
    await api.post('/recurring', {
      ...form,
      amount: Math.round(parseFloat(String(form.amount)) * 100),
      account_id: acc.id,
      currency: acc.currency,
      category_id: form.category_id ? Number(form.category_id) : null,
      day_of_month: Number(form.day_of_month),
      start_date: form.start_date,
    })
    setShowForm(false); setForm({ ...form, name: '', amount: '' }); load()
  }

  const pending = occ.filter(o => o.status === 'pending')

  return (
    <div>
      <h1>Обязательные платежи</h1>
      <div className="row" style={{ marginBottom: 12 }}>
        <button onClick={() => setShowForm(true)}>+ Новый шаблон</button>
        <button className="secondary" onClick={generate}>Сгенерировать платежи</button>
      </div>

      {pending.length > 0 && (
        <div className="card">
          <h3>К подтверждению</h3>
          {pending.map(o => {
            const r = recs.find(x => x.id === o.recurring_id)
            return (
              <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #334155' }}>
                <div>
                  <div>{o.due_date} — {r?.name}</div>
                  <div className="muted">{(r?.amount / 100).toFixed(2)} {r?.currency}</div>
                </div>
                <div className="row" style={{ flex: 'none' }}>
                  <button onClick={() => confirm(o.id)} style={{ padding: '4px 10px' }}>Подтвердить</button>
                  <button className="secondary" onClick={() => skip(o.id)} style={{ padding: '4px 10px' }}>Пропустить</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="card">
        <h3>Шаблоны</h3>
        {recs.length === 0 && <p className="muted">Нет шаблонов.</p>}
        {recs.map(r => (
          <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #334155' }}>
            <div>
              <div>{r.name} {!r.active && <span className="badge">неактивен</span>}</div>
              <div className="muted">{(r.amount / 100).toFixed(2)} {r.currency} · {r.period} · день {r.day_of_month}</div>
            </div>
            <button className="danger" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => del(r.id)}>Удалить</button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Новый обязательный платёж</h2>
            <label>Название</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <label>Сумма</label><input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
            <label>Счёт</label>
            <select value={form.account_id} onChange={e => setForm({...form, account_id: e.target.value})}>
              <option value="">— выбери —</option>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
            </select>
            <label>Категория</label>
            <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
              <option value="">— без категории —</option>
              {cats.filter(c => c.kind === 'expense').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label>Период</label>
            <select value={form.period} onChange={e => setForm({...form, period: e.target.value})}>
              <option value="month">Месяц</option><option value="week">Неделя</option><option value="year">Год</option>
            </select>
            <label>День месяца</label><input type="number" min="1" max="31" value={form.day_of_month} onChange={e => setForm({...form, day_of_month: e.target.value})} />
            <label>Дата старта</label><input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} />
            <div className="row" style={{ marginTop: 12 }}>
              <button className="secondary" onClick={() => setShowForm(false)}>Отмена</button>
              <button onClick={save}>Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}