import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/api/v1/appointments/my', { token });
        if (active) {
          setAppointments(res.appointments || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await apiRequest(`/api/v1/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updated = res.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  // Derived summary counts for interactive stat cards
  const totalCount = appointments.length;
  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter(
    (a) => a.status === 'completed'
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === 'cancelled'
  ).length;

  const hasActiveFilter =
    statusFilter !== 'All' || visitTypeFilter !== 'All';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p>Track your upcoming and past clinic visits.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      {!loading && !error && (
        <div className="stats-grid">
          <button
            type="button"
            className={`stat-card ${statusFilter === 'All' ? 'active' : ''}`}
            onClick={() => setStatusFilter('All')}
          >
            <div className="stat-label">Total</div>
            <div className="stat-value">{totalCount}</div>
          </button>
          <button
            type="button"
            className={`stat-card ${statusFilter === 'booked' ? 'active' : ''}`}
            onClick={() => setStatusFilter('booked')}
          >
            <div className="stat-label">Booked</div>
            <div className="stat-value">{bookedCount}</div>
          </button>
          <button
            type="button"
            className={`stat-card ${
              statusFilter === 'completed' ? 'active' : ''
            }`}
            onClick={() => setStatusFilter('completed')}
          >
            <div className="stat-label">Completed</div>
            <div className="stat-value">{completedCount}</div>
          </button>
          <button
            type="button"
            className={`stat-card ${
              statusFilter === 'cancelled' ? 'active' : ''
            }`}
            onClick={() => setStatusFilter('cancelled')}
          >
            <div className="stat-label">Cancelled</div>
            <div className="stat-value">{cancelledCount}</div>
          </button>
        </div>
      )}

      <div className="filters-bar">
        <div className="filter-item">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            className="form-control"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setStatusFilter('All');
              setVisitTypeFilter('All');
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {loading && <div className="empty-state">Loading your appointments...</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <p style={{ marginBottom: '12px' }}>
            No appointments found matching your filters.
          </p>
          <Link to="/book" className="btn btn-primary">
            Book Your First Visit
          </Link>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
