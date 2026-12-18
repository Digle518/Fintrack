import { useState } from 'react'
import { api, setToken } from '../api'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [token, setTok] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(''); setLoading(true)
    try {
      localStorage.setItem('fintrack_token', token)
      await api.post('/auth')
      onLogin()
    } catch (e: any) {
      localStorage.removeItem('fintrack_token')
      setErr('Неверный токен')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 16 }}>
      <form className="card" onSubmit={submit} style={{ width: '100%', maxWidth: 400 }}>
        <h1>FinTrack</h1>
        <p className="muted">Введи токен доступа</p>
        <input type="password" value={token} onChange={e => setTok(e.target.value)} autoFocus placeholder="Токен" />
        {err && <p style={{ color: 'var(--red)', fontSize: 13 }}>{err}</p>}
        <button type="submit" disabled={loading || !token} style={{ marginTop: 12, width: '100%' }}>
          {loading ? 'Проверка...' : 'Войти'}
        </button>
      </form>
    </div>
  )
}