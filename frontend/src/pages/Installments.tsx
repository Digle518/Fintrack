import { useEffect, useState } from 'react'
import { api } from '../api'

const fmt = (n: number, cur: string) =>
  (n / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + cur

export default function Installments() {
  const [items, setItems] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [cats, setCats] = useState<any[]>([])
  const [show, setShow] = useState(false)
  const [form, setForm] = useState<any>({
    name: '', total_amount: '', remaining_amount: '', account_id: '',
    category_id: '', last_payment_month: new Date().toISOString().slice(0, 7),
  })

  const load = () => api.get('/installments').then(setItems)
  useEffect(() => {
    load()
    api.get('/accounts').then(setAccounts)
    api.get('/categories').then(setCats)
  }, [])

  const save = async () => {
    const acc = accounts.find(a => a.id === Number(form.account_id))
    if (!acc) return alert('Выбери счёт')
    await api.post('/installments', {
      ...form,
      total_amount: Math.round(parseFloat(form.total_amount) * 100),
      remaining_amount: Math.round(parseFloat(form.remaining_amount) * 100),
      account_id: acc.id, currency: acc.currency,
      category_id: form.category_id ? Number(form.category_id) : null,
    })
    setShow(false); load()
  }

  const pay = async (id: number) => {
    if (!confirm('Записать платёж по рассрочке?')) return
    await api.post(`/installments/${id}/pay`)
    load()
  }

  const del = async (id: number) => {
    if (confirm('Удалить рассрочку?')) { await api.del(`/installments/${id}`); load() }
  }

  return (
    <div>
      <h1>Рассрочки</h1>
      <button onClick={() => setShow(true)} style={{ marginBottom: 12 }}>+ Новая рассрочка</button>
      <div className="grid">
        {items.map(i => (
          <div key={i.id} className="card">
            <h3>{i.name}</h3>
            <p className="muted">Остаток</p>
            <p className="stat">{fmt(i.remaining_amount, i.currency)}</p>
            <p className="muted">из {fmt(i.total_amount, i.currency)} · последний платёж {i.last_payment_month}</p>
            {i.monthly_plan && (
              <p style={{ marginTop: 8 }}>
                По <b>{fmt(i.monthly_plan.monthly, i.currency)}</b> × {i.monthly_plan.months_left} мес.
                (последний: {fmt(i.monthly_plan.last_payment, i.currency)})
              </p>
            )}
            <div className="row" style={{ marginTop: 10 }}>
              <button onClick={() => pay(i.id)}>Записать платёж</button>
              <button className="danger" onClick={() => del(i.id)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && <p className="muted">Нет рассрочек.</p>}

      {show && (
        <div className="modal-backdrop" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Новая рассрочка</h2>
            <label>Название</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <label>Общая сумма</label><input type="number" step="0.01" value={form.total_amount} onChange={e => setForm({...form, total_amount: e.target.value})} />
            <label>Остаток</label><input type="number" step="0.01" value={form.remaining_amount} onChange={e => setForm({...form, remaining_amount: e.target.value})} />
            <label>Последний месяц платежа (YYYY-MM)</label>
            <input type="month" value={form.last_payment_month} onChange={e => setForm({...form, last_payment_month: e.target.value})} />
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
            <div className="row" style={{ marginTop: 12 }}>
              <button className="secondary" onClick={() => setShow(false)}>Отмена</button>
              <button onClick={save}>Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}