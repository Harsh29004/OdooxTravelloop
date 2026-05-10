import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { EmptyState, Spinner, ConfirmModal } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { getTrips, deleteTrip, toggleShare } from '../services/tripService';
import { formatDateRange, getTripStatus, formatCurrency, tripDuration } from '../utils/formatters';
import { Link as LinkIcon, Calendar, MapPin, Search, Plane } from 'lucide-react';

const STATUS_LABELS = { upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed' };
const STATUS_CLASSES = { upcoming: 'badge-warning', ongoing: 'badge-success', completed: 'badge-primary' };

const TripCard = ({ trip, onDelete, onShare }) => {
  const navigate = useNavigate();
  const status = getTripStatus(trip.startDate, trip.endDate);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}>
      {/* Cover */}
      <div style={{
        height: 120,
        background: trip.coverPhoto
          ? `url(${trip.coverPhoto}) center/cover no-repeat`
          : [
              'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              'linear-gradient(135deg, #6d28d9 0%, #4f46e5 100%)',
              'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
              'linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)',
            ][trip.id % 4],
        position: 'relative',
      }}>
        <span className={`badge ${STATUS_CLASSES[status]}`} style={{ position: 'absolute', top: 10, left: 10 }}>
          {STATUS_LABELS[status]}
        </span>
        {trip.isPublic && (
          <span className="badge badge-accent" style={{ position: 'absolute', top: 10, right: 10, fontSize: 11, display: 'flex', gap: 4 }}>
            <LinkIcon size={12} /> Shared
          </span>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '16px' }}>
        <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {trip.name}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-muted)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Calendar size={12} /> {formatDateRange(trip.startDate, trip.endDate)} · {tripDuration(trip.startDate, trip.endDate)} days
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: 12, color: 'var(--color-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={12} /> {trip._count?.stops || 0} {trip._count?.stops === 1 ? 'city' : 'cities'}
          </span>
          {trip.totalBudget && (
            <span style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: 14 }}>
              {formatCurrency(trip.totalBudget)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={() => navigate(`/trips/${trip.id}/view`)}>
            View
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/trips/${trip.id}/builder`)}>
            Edit
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => onShare(trip)} style={{ display: 'flex', gap: 6 }}>
            <LinkIcon size={14} /> {trip.isPublic ? 'Unshare' : 'Share'}
          </button>
          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => onDelete(trip)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const ShareModal = ({ trip, shareUrl, onClose }) => {
  if (!trip) return null;
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 style={{ fontWeight: 600, marginBottom: 6 }}>Share Trip</h3>
        <p style={{ color: 'var(--color-muted)', fontSize: 14, marginBottom: 16 }}>
          Anyone with this link can view your trip itinerary.
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="input"
            value={shareUrl}
            readOnly
            style={{ flex: 1, fontSize: 13 }}
          />
          <button className="btn btn-primary" onClick={copy}>
            {copied ? '✓ Copied!' : 'Copy'}
          </button>
        </div>
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const MyTripsPage = () => {
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [shareModal, setShareModal] = useState(null);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    getTrips().then(res => {
      setTrips(res.data.trips || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = trips.filter(t => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || getTripStatus(t.startDate, t.endDate) === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async () => {
    try {
      await deleteTrip(deleteTarget.id);
      setTrips(prev => prev.filter(t => t.id !== deleteTarget.id));
      toast.success('Trip deleted');
    } catch {
      toast.error('Failed to delete trip');
    }
    setDeleteTarget(null);
  };

  const handleShare = async (trip) => {
    try {
      const res = await toggleShare(trip.id);
      const updated = res.data.trip;
      setTrips(prev => prev.map(t => t.id === trip.id ? { ...t, isPublic: updated.isPublic, shareToken: updated.shareToken } : t));
      if (updated.isPublic) {
        setShareModal(updated);
        setShareUrl(res.data.shareUrl || `${window.location.origin}/share/${updated.shareToken}`);
      } else {
        toast.success('Sharing disabled');
      }
    } catch {
      toast.error('Failed to toggle sharing');
    }
  };

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Trip"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete Trip"
      />

      <ShareModal trip={shareModal} shareUrl={shareUrl} onClose={() => setShareModal(null)} />

      <div id="my-trips-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1 className="page-title">My Trips</h1>
            <p className="page-subtitle">{trips.length} trip{trips.length !== 1 ? 's' : ''} total</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/trips/create')} id="btn-create-trip-nav">
            + New Trip
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="input"
            placeholder="Search trips..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 280 }}
          />
          {['all', 'upcoming', 'ongoing', 'completed'].map(s => (
            <button
              key={s}
              className={`btn ${statusFilter === s ? 'btn-primary' : 'btn-ghost'} btn-sm`}
              onClick={() => setStatusFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><Spinner size={36} dark /></div>
        ) : filtered.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {filtered.map(trip => (
              <TripCard
                key={trip.id}
                trip={trip}
                onDelete={setDeleteTarget}
                onShare={handleShare}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={search ? <Search size={40} strokeWidth={1} /> : <Plane size={40} strokeWidth={1} />}
            title={search ? 'No trips found' : 'No trips yet'}
            description={search ? `No trips match "${search}"` : 'Create your first trip to get started!'}
            action={!search && (
              <button className="btn btn-primary" onClick={() => navigate('/trips/create')}>
                Create Your First Trip
              </button>
            )}
          />
        )}
      </div>
    </PageWrapper>
  );
};

export default MyTripsPage;
