import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Settings() {
  const [accounts, setAccounts] = useState<any[]>([])
  const [cats, setCats] = useState<any[]>([])
  const [settings, setSettings] = useState<any>({ base_currency: 'BYN', rates: [] })
  const [newAcc, setNewAcc] = useState<any>({ name: '', type: 'card', currency: 'BYN', initial_balance: '0' })
  const [newCat, setNewCat] = useState<any>({ name: '', kind: 'expense' })
  const [fx, setFx] = useState<Record<string, string>>({})

  const load = () => {
    api.get('/accounts').then(setAccounts)
    api.get('/categories').then(setCats)
    api.get('/settings').then(s => {
      setSettings(s)
      const m: Record<string, string> = {}
      s.rates.forEach((r: any) => { m[r.currency] = String(r.rate) })
      setFx(m)
    })
  }
  useEffect(() => { load() }, [])

  const addAcc = async () => {
    if (!newAcc.name) return
    await api.post('/accounts', { ...newAcc, initial_balance: Math.round(parseFloat(newAcc.initial_balance || '0') * 100) })
    setNewAcc({ name: '', type: 'card', currency: 'BYN', initial_balance: '0' }); load()
  }
  const delAcc = async (id: number) => { if (confirm('Удалить счёт?')) { await api.del(`/accounts/${id}`); load() } }

  const addCat = async () => {
    if (!newCat.name) return
    await api.post('/categories', newCat)
    setNewCat({ name: '', kind: 'expense' }); load()
  }
  const delCat = async (id: number) => { if (confirm('Удалить категорию?')) { await api.del(`/categories/${id}`); load() } }

  const saveFx = async (cur: string) => {
    const rate = parseFloat(fx[cur] || '0')
    if (!rate || rate <= 0) return
    await api.put('/settings/fx', { currency: cur, rate })
    load()
  }

  const saveBase = async () => {
    await api.put('/settings', { base_currency: settings.base_currency })
    load()
  }

  return (
    <div>
      <h1>Настройки</h1>

      <div className="card">
        <h3>Базовая валюта</h3>
        <div className="row">
          <select value={settings.base_currency} onChange={e => setSettings({...settings, base_currency: e.target.value})}>
            <option>BYN</option><option>RUB</option><option>USD</option>
          </select>
          <button onClick={saveBase}>Сохранить</button>
        </div>
      </div>

      <div className="card">
        <h3>Курсы валют (1 единица валюты → X базовой)</h3>
        {['RUB', 'USD'].filter(c => c !== settings.base_currency).map(c => (
          <div key={c} className="row" style={{ alignItems: 'end', marginBottom: 8 }}>
            <div><label>{c}</label>
              <input type="number" step="0.0001" value={fx[c] || ''} onChange={e => setFx({...fx, [c]: e.target.value})} />
            </div>
            <button onClick={() => saveFx(c)}>Сохранить курс</button>
          </div>
        ))}
        <p className="muted">Курсы нужны только для агрегации в аналитике и на дашборде.</p>
      </div>

      <div className="card">
        <h3>Счета</h3>
        {accounts.map(a => (
          <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #334155' }}>
            <span>{a.name} · {a.type} · {a.currency}</span>
            <button className="danger" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => delAcc(a.id)}>Удалить</button>
          </div>
        ))}
        <div className="row" style={{ marginTop: 8, alignItems: 'end' }}>
          <div><label>Название</label><input value={newAcc.name} onChange={e => setNewAcc({...newAcc, name: e.target.value})} /></div>
          <div><label>Тип</label>
            <select value={newAcc.type} onChange={e => setNewAcc({...newAcc, type: e.target.value})}>
              <option value="cash">Наличные</option><option value="card">Карта</option>
              <option value="deposit">Вклад</option><option value="credit">Кредитка</option>
            </select>
          </div>
          <div><label>Валюта</label>
            <select value={newAcc.currency} onChange={e => setNewAcc({...newAcc, currency: e.target.value})}>
              <option>BYN</option><option>RUB</option><option>USD</option>
            </select>
          </div>
          <div><label>Начальный баланс</label><input type="number" step="0.01" value={newAcc.initial_balance} onChange={e => setNewAcc({...newAcc, initial_balance: e.target.value})} /></div>
          <button onClick={addAcc}>+ Добавить</button>
        </div>
      </div>

      <div className="card">
        <h3>Категории</h3>
        {cats.map(c => (
          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #334155' }}>
            <span>{c.name} · {c.kind === 'income' ? 'доход' : 'расход'}</span>
            <button className="danger" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => delCat(c.id)}>Удалить</button>
          </div>
        ))}
        <div className="row" style={{ marginTop: 8, alignItems: 'end' }}>
          <div><label>Название</label><input value={newCat.name} onChange={e => setNewCat({...newCat, name: e.target.value})} /></div>
          <div><label>Тип</label>
            <select value={newCat.kind} onChange={e => setNewCat({...newCat, kind: e.target.value})}>
              <option value="expense">Расход</option><option value="income">Доход</option>
            </select>
          </div>
          <button onClick={addCat}>+ Добавить</button>
        </div>
      </div>
    </div>
  )
}