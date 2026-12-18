import { useEffect, useState } from 'react'
import { api } from '../api'

const STATUSES = ['want', 'saving', 'bought', 'dropped']
const STATUS_LABEL: Record<string, string> = { want: 'Хочу', saving: 'Коплю', bought: 'Куплено', dropped: 'Передумал' }
const fmt = (n: number, cur: string) =>
  (n / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + cur

export default function Wishes() {
  const [items, setItems] = useState<any[]>([])
  const [show, setShow] = useState(false)
  const [form, setForm] = useState<any>({ name: '', price: '', currency: 'BYN', priority: 3, status: 'want', url: '', note: '' })

  const load = () => api.get('/wishes').then(setItems)
  useEffect(() => { load() }, [])

  const save = async () => {
    await api.post('/wishes', { ...form, price: Math.round(parseFloat(form.price) * 100), priority: Number(form.priority) })
    setShow(false); setForm({ name: '', price: '', currency: 'BYN', priority: 3, status: 'want', url: '', note: '' }); load()
  }

  const changeStatus = async (w: any, status: string) => {
    await api.put(`/wishes/${w.id}`, { ...w, status })
    load()
  }

  const del = async (id: number) => { if (confirm('Удалить?')) { await api.del(`/wishes/${id}`); load() } }

  return (
    <div>
      <h1>Хотелки</h1>
      <button onClick={() => setShow(true)} style={{ marginBottom: 12 }}>+ Добавить</button>
      <div className="grid">
        {items.map(w => (
          <div key={w.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <h3>{w.name}</h3>
              <span className={`badge ${w.status}`}>{STATUS_LABEL[w.status]}</span>
            </div>
            <p className="stat">{fmt(w.price, w.currency)}</p>
            <p className="muted">Приоритет: {w.priority}/5</p>
            {w.note && <p className="muted">{w.note}</p>}
            {w.url && <a href={w.url} target="_blank">ссылка</a>}
            <div className="row" style={{ marginTop: 10 }}>
              <select value={w.status} onChange={e => changeStatus(w, e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <button className="danger" onClick={() => del(w.id)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && <p className="muted">Пусто.</p>}

      {show && (
        <div className="modal-backdrop" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Новая хотелка</h2>
            <label>Название</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <label>Цена</label><input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            <label>Валюта</label>
            <select value={form.currency} onChange={e => setForm({...form, currency: e.target.value})}>
              <option>BYN</option><option>RUB</option><option>USD</option>
            </select>
            <label>Приоритет (1–5)</label>
            <input type="number" min="1" max="5" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} />
            <label>Ссылка</label><input value={form.url} onChange={e => setForm({...form, url: e.target.value})} />
            <label>Заметка</label><textarea value={form.note} onChange={e => setForm({...form, note: e.target.value})} />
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