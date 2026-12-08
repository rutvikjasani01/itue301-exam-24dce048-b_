const STATUS_COLORS = {
  booked: '#0f62fe',
  'checked-in': '#007d79',
  'in-consultation': '#eb6200',
  completed: '#198038',
  cancelled: '#6f6f6f',
};

function formatDate(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6f6f6f';

  return (
    <div
      className="appointment-card"
      style={{ borderLeftColor: badgeColor }}
    >
      <div className="appointment-card-header">
        <div>
          <div className="appointment-no">{appointmentNo}</div>
          <div className="doctor-name">{doctorName}</div>
        </div>
        <div className="badges-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-badge"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <div>
          <span className="detail-label">Date</span>
          <span>{formatDate(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span>{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span style={{ textTransform: 'capitalize' }}>{visitType}</span>
        </div>
      </div>

      <div className="appointment-card-footer">
        <span className="fee-text">₹{fee}</span>
        {status === 'booked' && onCancel && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default AppointmentCard;
