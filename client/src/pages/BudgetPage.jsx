import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { FormGroup, Spinner, ConfirmModal, EmptyState } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { getBudget, addExpense, deleteExpense } from '../services/tripService';
import { formatCurrency, formatDate, expenseCategoryLabel } from '../utils/formatters';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts';

const CATEGORIES = ['transport', 'stay', 'food', 'activity', 'other'];
const COLORS = { transport: '#185FA5', stay: '#1D9E75', food: '#EF9F27', activity: '#7C3AED', other: '#6B7280' };

const BudgetPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ category: 'food', label: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [adding, setAdding] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchBudget = () => {
    getBudget(id).then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchBudget(); }, [id]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.label.trim()) errs.label = 'Label is required';
    if (!form.amount || parseFloat(form.amount) <= 0) errs.amount = 'Valid amount required';
    if (!form.date) errs.date = 'Date is required';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setAdding(true);
    try {
      await addExpense(id, form);
      toast.success('Expense added');
      fetchBudget();
      setForm(prev => ({ ...prev, label: '', amount: '' }));
      setErrors({});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add expense');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteExpense(id, deleteTarget.id);
      toast.success('Expense deleted');
      fetchBudget();
    } catch {
      toast.error('Failed to delete expense');
    }
    setDeleteTarget(null);
  };

  if (loading) return <PageWrapper><div style={{ textAlign: 'center', padding: 80 }}><Spinner size={40} dark /></div></PageWrapper>;

  const pieData = Object.entries(data?.byCategory || {}).map(([cat, val]) => ({
    name: expenseCategoryLabel(cat), value: val, color: COLORS[cat] || '#6B7280',
  }));

  const budgetPct = data?.totalBudget ? Math.min((data.totalExpenses / data.totalBudget) * 100, 100) : 0;

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Expense"
        message={`Remove "${deleteTarget?.label}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete"
      />

      <div id="budget-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">💰 Budget Tracker</h1>
            <p className="page-subtitle">Track and manage trip expenses</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${id}/view`)}>← Back to Itinerary</button>
        </div>

        {/* Over budget alert */}
        {data?.isOverBudget && (
          <div style={{
            background: '#FEF2F2',
            border: '1px solid var(--color-danger)',
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 20,
            color: 'var(--color-danger)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            ⚠️ You are over budget! Spent {formatCurrency(data.totalExpenses)} of {formatCurrency(data.totalBudget)} budget.
          </div>
        )}

        {/* Budget overview */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
          {data?.totalBudget && (
            <div className="stat-card">
              <div style={{ fontSize: 20 }}>🎯</div>
              <div className="stat-value">{formatCurrency(data.totalBudget)}</div>
              <div className="stat-label">Total Budget</div>
            </div>
          )}
          <div className="stat-card">
            <div style={{ fontSize: 20 }}>💳</div>
            <div className="stat-value" style={{ color: data?.isOverBudget ? 'var(--color-danger)' : undefined }}>
              {formatCurrency(data?.totalExpenses || 0)}
            </div>
            <div className="stat-label">Spent</div>
          </div>
          {data?.totalBudget && (
            <div className="stat-card">
              <div style={{ fontSize: 20 }}>💚</div>
              <div className="stat-value" style={{ color: data.totalBudget - data.totalExpenses < 0 ? 'var(--color-danger)' : 'var(--color-primary)' }}>
                {formatCurrency(Math.abs(data.totalBudget - data.totalExpenses))}
              </div>
              <div className="stat-label">{data.totalBudget - data.totalExpenses >= 0 ? 'Remaining' : 'Over by'}</div>
            </div>
          )}
          <div className="stat-card">
            <div style={{ fontSize: 20 }}>📅</div>
            <div className="stat-value">{formatCurrency(data?.avgDailyCost || 0)}</div>
            <div className="stat-label">Avg / Day</div>
          </div>
        </div>

        {/* Budget progress bar */}
        {data?.totalBudget && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span style={{ fontWeight: 600 }}>Budget Used</span>
              <span style={{ color: data.isOverBudget ? 'var(--color-danger)' : 'var(--color-primary)', fontWeight: 600 }}>
                {Math.round(budgetPct)}%
              </span>
            </div>
            <div className="progress-bar" style={{ height: 12 }}>
              <div className="progress-bar-fill" style={{
                width: `${budgetPct}%`,
                background: data.isOverBudget ? 'var(--color-danger)' : undefined,
              }} />
            </div>
          </div>
        )}

        {/* Charts row */}
        {pieData.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginBottom: 24 }}>
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Spending by Category</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={v => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Category Breakdown</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Object.entries(data?.byCategory || {}).map(([cat, val]) => (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS[cat] || '#6B7280', flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 14 }}>{expenseCategoryLabel(cat)}</span>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{formatCurrency(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Add expense form */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>+ Add Expense</h3>
          <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <FormGroup label="Category" required>
              <select
                className="input"
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{expenseCategoryLabel(c)}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Label" error={errors.label} required>
              <input
                type="text"
                className={`input ${errors.label ? 'error' : ''}`}
                placeholder="e.g. Hotel booking"
                value={form.label}
                onChange={e => { setForm(p => ({ ...p, label: e.target.value })); setErrors(p => ({ ...p, label: '' })); }}
              />
            </FormGroup>
            <FormGroup label="Amount (USD)" error={errors.amount} required>
              <input
                type="number"
                className={`input ${errors.amount ? 'error' : ''}`}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={e => { setForm(p => ({ ...p, amount: e.target.value })); setErrors(p => ({ ...p, amount: '' })); }}
              />
            </FormGroup>
            <FormGroup label="Date" error={errors.date} required>
              <input
                type="date"
                className={`input ${errors.date ? 'error' : ''}`}
                value={form.date}
                onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
              />
            </FormGroup>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={adding}>
                {adding ? <Spinner /> : '+ Add'}
              </button>
            </div>
          </form>
        </div>

        {/* Expense table */}
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>All Expenses ({data?.expenses?.length || 0})</h3>
          {data?.expenses?.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                    {['Date', 'Category', 'Label', 'Amount', ''].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.expenses.map(exp => (
                    <tr key={exp.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--color-muted)' }}>{formatDate(exp.date)}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className="badge" style={{ background: COLORS[exp.category] + '22', color: COLORS[exp.category] }}>
                          {expenseCategoryLabel(exp.category)}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', fontSize: 14 }}>{exp.label}</td>
                      <td style={{ padding: '10px 12px', fontWeight: 600, fontSize: 14 }}>{formatCurrency(exp.amount)}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <button onClick={() => setDeleteTarget(exp)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: 16 }}>×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="💸" title="No expenses yet" description="Add your first expense above" />
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default BudgetPage;
