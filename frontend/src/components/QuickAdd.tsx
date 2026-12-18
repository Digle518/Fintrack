import { useEffect, useState } from 'react'
import { api } from '../api'

export default function QuickAdd({ onClose }: { onClose: () => void }) {
  const [accounts, setAccounts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [form, setForm] = useState({
    kind: 'expense', amount: '', account_id: '', category_id: '',
    comment: '', date: new Date().toISOString().slice(0, 10),
  })

  useEffect(() => {
    api.get('/accounts').then(setAccounts).catch(()=>{})
    api.get('/categories').then(setCategories).catch(()=>{})
  }, [])

  const save = async () => {
    const acc = accounts.find(a => a.id === Number(form.account_id))
    if (!acc) return alert('Выбери счёт')
    const amountMinor = Math.round(parseFloat(form.amount) * 100)
    if (!amountMinor || amountMinor <= 0) return alert('Введи сумму')
    await api.post('/transactions', {
      date: form.date, amount: amountMinor, currency: acc.currency,
      kind: form.kind, account_id: acc.id,
      category_id: form.category_id ? Number(form.category_id) : null,
      comment: form.comment || null,
    })
    onClose()
    window.location.reload()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Быстрый ввод</h2>
        <label>Тип</label>
        <select value={form.kind} onChange={e => setForm({...form, kind: e.target.value})}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
        <label>Сумма</label>
        <input type="number" step="0.01" value={form.amount}
               onChange={e => setForm({...form, amount: e.target.value})} autoFocus />
        <label>Счёт</label>
        <select value={form.account_id} onChange={e => setForm({...form, account_id: e.target.value})}>
          <option value="">— выбери —</option>
          {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
        </select>
        <label>Категория</label>
        <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
          <option value="">— без категории —</option>
          {categories.filter(c => c.kind === form.kind).map(c =>
            <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label>Дата</label>
        <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
        <label>Комментарий</label>
        <input value={form.comment} onChange={e => setForm({...form, comment: e.target.value})} />
        <div className="row" style={{ marginTop: 12 }}>
          <button className="secondary" onClick={onClose}>Отмена</button>
          <button onClick={save}>Сохранить</button>
        </div>
      </div>
    </div>
  )
}