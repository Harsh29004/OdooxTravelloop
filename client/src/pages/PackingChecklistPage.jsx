import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { FormGroup, Spinner, ProgressBar, EmptyState, ConfirmModal } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import {
  getChecklist, addChecklistItem, updateChecklistItem,
  deleteChecklistItem, resetChecklist, markAllPacked,
} from '../services/tripService';
import { checklistCategoryLabel } from '../utils/formatters';

const CATEGORIES = ['all', 'clothing', 'documents', 'electronics', 'toiletries', 'other'];
const CAT_ICONS = { clothing: '👕', documents: '📄', electronics: '💻', toiletries: '🧴', other: '📦' };

const PackingChecklistPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [form, setForm] = useState({ itemName: '', category: 'clothing' });
  const [adding, setAdding] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchItems = () => {
    getChecklist(id).then(res => {
      setItems(res.data.items || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, [id]);

  const filtered = activeTab === 'all' ? items : items.filter(i => i.category === activeTab);
  const packed = items.filter(i => i.isPacked).length;

  const handleToggle = async (item) => {
    const updated = { ...item, isPacked: !item.isPacked };
    setItems(prev => prev.map(i => i.id === item.id ? updated : i));
    try {
      await updateChecklistItem(id, item.id, { isPacked: !item.isPacked });
    } catch {
      setItems(prev => prev.map(i => i.id === item.id ? item : i));
      toast.error('Failed to update item');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.itemName.trim()) { setErrors({ itemName: 'Item name is required' }); return; }
    setAdding(true);
    try {
      const res = await addChecklistItem(id, form);
      setItems(prev => [...prev, res.data.item]);
      setForm(prev => ({ ...prev, itemName: '' }));
      setErrors({});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add item');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (item) => {
    setItems(prev => prev.filter(i => i.id !== item.id));
    try {
      await deleteChecklistItem(id, item.id);
    } catch {
      fetchItems();
      toast.error('Failed to delete item');
    }
  };

  const handleReset = async () => {
    try {
      await resetChecklist(id);
      setItems(prev => prev.map(i => ({ ...i, isPacked: false })));
      toast.success('All items unchecked');
    } catch {
      toast.error('Failed to reset checklist');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllPacked(id);
      setItems(prev => prev.map(i => ({ ...i, isPacked: true })));
      toast.success('All items marked as packed!');
    } catch {
      toast.error('Failed to mark all');
    }
  };

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />

      <div id="checklist-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">☑ Packing Checklist</h1>
            <p className="page-subtitle">{packed} of {items.length} items packed</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={handleReset}>Reset All</button>
            <button className="btn btn-secondary btn-sm" onClick={handleMarkAll}>Mark All Packed</button>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${id}/view`)}>← Back</button>
          </div>
        </div>

        {/* Progress */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
            <span>Packing progress</span>
            <span style={{ color: 'var(--color-primary)' }}>
              {items.length > 0 ? `${Math.round((packed / items.length) * 100)}%` : '0%'}
            </span>
          </div>
          <ProgressBar value={packed} max={items.length} />
          {packed === items.length && items.length > 0 && (
            <p style={{ textAlign: 'center', marginTop: 10, color: 'var(--color-primary)', fontWeight: 600 }}>
              🎉 All packed! You're ready to go!
            </p>
          )}
        </div>

        {/* Add item */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 14 }}>+ Add Item</h3>
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <FormGroup error={errors.itemName} style={{ flex: 2, minWidth: 180 }}>
              <input
                type="text"
                className={`input ${errors.itemName ? 'error' : ''}`}
                placeholder="Item name (e.g. Passport)"
                value={form.itemName}
                onChange={e => { setForm(p => ({ ...p, itemName: e.target.value })); setErrors({}); }}
              />
            </FormGroup>
            <div style={{ flex: 1, minWidth: 140 }}>
              <select
                className="input"
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.slice(1).map(c => (
                  <option key={c} value={c}>{CAT_ICONS[c]} {checklistCategoryLabel(c)}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={adding} style={{ alignSelf: 'flex-start' }}>
              {adding ? <Spinner /> : '+ Add'}
            </button>
          </form>
        </div>

        {/* Category tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {CATEGORIES.map(cat => {
            const count = cat === 'all' ? items.length : items.filter(i => i.category === cat).length;
            return (
              <button
                key={cat}
                className={`btn btn-sm ${activeTab === cat ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setActiveTab(cat)}
              >
                {cat !== 'all' && CAT_ICONS[cat]} {checklistCategoryLabel(cat)} ({count})
              </button>
            );
          })}
        </div>

        {/* Item list */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner size={32} dark /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="📦" title="No items" description="Add items to your packing list above" />
        ) : (
          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {filtered.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 0',
                    borderBottom: idx < filtered.length - 1 ? '1px solid var(--color-border)' : 'none',
                    opacity: item.isPacked ? 0.6 : 1,
                    transition: 'opacity 0.15s',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.isPacked}
                    onChange={() => handleToggle(item)}
                    style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                    id={`item-${item.id}`}
                  />
                  <label htmlFor={`item-${item.id}`} style={{
                    flex: 1, fontSize: 14,
                    textDecoration: item.isPacked ? 'line-through' : 'none',
                    cursor: 'pointer',
                    color: item.isPacked ? 'var(--color-muted)' : 'var(--color-text)',
                  }}>
                    {item.itemName}
                  </label>
                  <span className="badge badge-muted" style={{ fontSize: 11 }}>
                    {CAT_ICONS[item.category]} {checklistCategoryLabel(item.category)}
                  </span>
                  <button
                    onClick={() => handleDelete(item)}
                    style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: 16, opacity: 0.6 }}
                    aria-label={`Delete ${item.itemName}`}
                  >×</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default PackingChecklistPage;
