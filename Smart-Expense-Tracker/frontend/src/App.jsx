import React, { useEffect, useState } from 'react'

const API = 'http://localhost:8081/api'
const today = new Date().toISOString().slice(0, 10)
const monthNow = today.slice(0, 7)

export default function App() {
  const [month, setMonth] = useState(monthNow)
  const [items, setItems] = useState([])
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0 })
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '', amount: '', type: 'EXPENSE', category: 'Food',
    transactionDate: today, note: ''
  })

  async function loadData() {
    try {
      setError('')
      const [txRes, sumRes] = await Promise.all([
        fetch(`${API}/transactions?month=${month}`),
        fetch(`${API}/summary?month=${month}`)
      ])
      if (!txRes.ok || !sumRes.ok) throw new Error('Could not load data. Check that the backend and MySQL are running.')
      setItems(await txRes.json())
      setSummary(await sumRes.json())
    } catch (e) { setError(e.message) }
  }

  useEffect(() => { loadData() }, [month])

  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function addTransaction(e) {
    e.preventDefault()
    try {
      const response = await fetch(`${API}/transactions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(form.amount) })
      })
      if (!response.ok) throw new Error('Please check the entered details.')
      setForm({ title: '', amount: '', type: 'EXPENSE', category: 'Food', transactionDate: today, note: '' })
      loadData()
    } catch (e) { setError(e.message) }
  }

  async function deleteTransaction(id) {
    if (!window.confirm('Delete this transaction?')) return
    try {
      const response = await fetch(`${API}/transactions/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Unable to delete transaction.')
      loadData()
    } catch (e) { setError(e.message) }
  }

  const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value || 0)

  return <main className="shell">
    <header className="top">
      <div><div className="eyebrow">PERSONAL FINANCE</div><h1>Smart Expense Tracker</h1>
        <p>Understand your money. Make better decisions.</p></div>
      <label className="month">Month <input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label>
    </header>

    {error && <div className="alert">{error}</div>}

    <section className="cards">
      <article className="card"><span>Total Income</span><strong>{money(summary.income)}</strong></article>
      <article className="card"><span>Total Expenses</span><strong>{money(summary.expenses)}</strong></article>
      <article className="card"><span>Available Balance</span><strong>{money(summary.balance)}</strong></article>
    </section>

    <section className="layout">
      <form className="panel" onSubmit={addTransaction}>
        <h2>Add transaction</h2>
        <label>Transaction name<input name="title" value={form.title} onChange={updateField} placeholder="e.g. Grocery shopping" required /></label>
        <div className="two">
          <label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={updateField} required /></label>
          <label>Type<select name="type" value={form.type} onChange={updateField}><option value="EXPENSE">Expense</option><option value="INCOME">Income</option></select></label>
        </div>
        <div className="two">
          <label>Category<select name="category" value={form.category} onChange={updateField}>
            {['Food','Travel','Shopping','Bills','Education','Health','Salary','Other'].map(c => <option key={c}>{c}</option>)}
          </select></label>
          <label>Date<input name="transactionDate" type="date" value={form.transactionDate} onChange={updateField} required /></label>
        </div>
        <label>Note (optional)<input name="note" value={form.note} onChange={updateField} placeholder="Add a short note" /></label>
        <button className="primary">Save transaction</button>
      </form>

      <section className="panel history">
        <div className="history-head"><div><h2>Transactions</h2><p>Your activity for the selected month</p></div><span className="count">{items.length} records</span></div>
        {items.length === 0 ? <div className="empty">No transactions for this month yet.</div> :
          <div className="table-wrap"><table><thead><tr><th>Details</th><th>Date</th><th>Amount</th><th></th></tr></thead>
            <tbody>{items.map(item => <tr key={item.id}>
              <td><b>{item.title}</b><small>{item.category} · {item.type}</small></td>
              <td>{item.transactionDate}</td>
              <td className={item.type === 'INCOME' ? 'positive' : 'negative'}>{item.type === 'INCOME' ? '+' : '−'}{money(item.amount)}</td>
              <td><button className="delete" onClick={() => deleteTransaction(item.id)} aria-label="Delete">×</button></td>
            </tr>)}</tbody></table></div>}
      </section>
    </section>
    <footer>Smart Expense Tracker · Track thoughtfully, spend wisely.</footer>
  </main>
}
