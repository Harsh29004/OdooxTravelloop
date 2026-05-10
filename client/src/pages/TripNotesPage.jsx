import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { FormGroup, Spinner, EmptyState } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { getNotes, addNote, updateNote, deleteNote } from '../services/tripService';
import { getTrip } from '../services/tripService';
import { formatRelative, formatDate } from '../utils/formatters';

const TripNotesPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [notes, setNotes] = useState([]);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ content: '', stopId: '' });
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    Promise.all([
      getNotes(id),
      getTrip(id),
    ]).then(([notesRes, tripRes]) => {
      setNotes(notesRes.data.notes || []);
      setStops(tripRes.data.trip?.stops || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;
    setAdding(true);
    try {
      const res = await addNote(id, { content: form.content, stopId: form.stopId || undefined });
      setNotes(prev => [res.data.note, ...prev]);
      setForm({ content: '', stopId: '' });
    } catch {
      toast.error('Failed to add note');
    } finally {
      setAdding(false);
    }
  };

  const handleEdit = async (note) => {
    if (!editContent.trim()) return;
    try {
      const res = await updateNote(id, note.id, { content: editContent });
      setNotes(prev => prev.map(n => n.id === note.id ? res.data.note : n));
      setEditingId(null);
    } catch {
      toast.error('Failed to update note');
    }
  };

  const handleDelete = async (note) => {
    setNotes(prev => prev.filter(n => n.id !== note.id));
    try {
      await deleteNote(id, note.id);
    } catch {
      toast.error('Failed to delete note');
      getNotes(id).then(res => setNotes(res.data.notes || []));
    }
  };

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />
      <div id="notes-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">📝 Trip Notes</h1>
            <p className="page-subtitle">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${id}/view`)}>← Back</button>
        </div>

        {/* Add note form */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 14 }}>+ New Note</h3>
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <FormGroup label="Note Content" required>
              <textarea
                className="input"
                placeholder="Write your note, tip, or reminder..."
                value={form.content}
                onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                rows={3}
              />
            </FormGroup>
            {stops.length > 0 && (
              <FormGroup label="Link to City Stop (optional)">
                <select
                  className="input"
                  value={form.stopId}
                  onChange={e => setForm(p => ({ ...p, stopId: e.target.value }))}
                >
                  <option value="">— General note (not linked to a stop) —</option>
                  {stops.map(s => (
                    <option key={s.id} value={s.id}>{s.city?.name}</option>
                  ))}
                </select>
              </FormGroup>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={adding || !form.content.trim()}>
                {adding ? <Spinner /> : '💾 Save Note'}
              </button>
            </div>
          </form>
        </div>

        {/* Notes list */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner size={32} dark /></div>
        ) : notes.length === 0 ? (
          <EmptyState
            icon="📝"
            title="No notes yet"
            description="Add notes, tips, or reminders for your trip"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {notes.map(note => (
              <div key={note.id} className="card">
                {editingId === note.id ? (
                  <div>
                    <textarea
                      className="input"
                      value={editContent}
                      onChange={e => setEditContent(e.target.value)}
                      rows={4}
                      style={{ marginBottom: 10 }}
                      autoFocus
                    />
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                      <button className="btn btn-primary btn-sm" onClick={() => handleEdit(note)}>Save</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 10, whiteSpace: 'pre-wrap' }}>
                      {note.content}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: 'var(--color-muted)' }}>
                        <span>🕐 {formatRelative(note.createdAt)}</span>
                        {note.stopId && stops.find(s => s.id === note.stopId) && (
                          <span className="badge badge-primary" style={{ fontSize: 11 }}>
                            📍 {stops.find(s => s.id === note.stopId)?.city?.name}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setEditingId(note.id); setEditContent(note.content); }}
                        >✏️ Edit</button>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--color-danger)' }}
                          onClick={() => handleDelete(note)}
                        >🗑 Delete</button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default TripNotesPage;
