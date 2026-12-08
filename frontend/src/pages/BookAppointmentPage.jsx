import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await apiRequest('/api/v1/doctors');
        const list = res.doctors || [];
        if (active) {
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render instead of storing in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation('');
    setSubmitting(true);

    try {
      const res = await apiRequest('/api/v1/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      const apptNo = res.appointment?.appointmentNo;
      setConfirmation(`Appointment booked! Reference No: ${apptNo}`);
    } catch (err) {
      setError(err.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card form-card">
      <div className="page-header" style={{ marginBottom: '16px' }}>
        <div>
          <h1>Book Appointment</h1>
          <p>Select a doctor, date, time slot, and visit type.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {confirmation && (
        <div className="alert alert-success">
          <div>{confirmation}</div>
          <Link
            to="/my-appointments"
            style={{
              display: 'inline-block',
              marginTop: '6px',
              fontWeight: 700,
              textDecoration: 'underline',
            }}
          >
            View in My Appointments →
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="doctor">Doctor</label>
          <select
            id="doctor"
            className="form-control"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={loadingDoctors}
            required
          >
            {doctors.length === 0 && (
              <option value="">
                {loadingDoctors ? 'Loading doctors...' : 'No doctors available'}
              </option>
            )}
            {doctors.map((doc) => (
              <option key={doc._id} value={doc._id}>
                {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                {!doc.isAvailable ? ' [Unavailable]' : ''}
              </option>
            ))}
          </select>

          {selectedDoctor && (
            <div className="doctor-preview">
              <span>
                <strong>{selectedDoctor.specialization}</strong> · Base Fee: ₹
                {selectedDoctor.consultationFee}
              </span>
              <span
                className={`availability-pill ${
                  selectedDoctor.isAvailable ? 'open' : 'closed'
                }`}
              >
                {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="date">Appointment Date</label>
          <input
            id="date"
            type="date"
            className="form-control"
            min={todayStr}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Time Slot</label>
          <div className="slot-grid">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                onClick={() => setTimeSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Visit Type</label>
          <div className="visit-type-grid">
            <label
              className={`visit-card ${
                visitType === 'in-person' ? 'selected' : ''
              }`}
            >
              <input
                type="radio"
                name="visitType"
                value="in-person"
                checked={visitType === 'in-person'}
                onChange={(e) => setVisitType(e.target.value)}
              />
              <div>
                <strong>In-person</strong>
                <div style={{ fontSize: '0.78rem', color: '#525252' }}>
                  100% clinic fee
                </div>
              </div>
            </label>
            <label
              className={`visit-card ${visitType === 'video' ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="visitType"
                value="video"
                checked={visitType === 'video'}
                onChange={(e) => setVisitType(e.target.value)}
              />
              <div>
                <strong>Video</strong>
                <div style={{ fontSize: '0.78rem', color: '#525252' }}>
                  20% discount (80%)
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="fee-summary">
          <span>Payable fee: ₹{payableFee}</span>
          <span className="fee-note">
            {visitType === 'video' ? '80% video rate' : 'Standard rate'}
          </span>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting || !doctorId}
        >
          {submitting ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}

export default BookAppointmentPage;
