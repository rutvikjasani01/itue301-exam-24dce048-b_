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
    <article className="clinic-slip">
      <div className="slip-top">
        <span className="slip-token">TOKEN #{appointmentNo}</span>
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

      <div className="slip-body">
        <h3 className="doctor-name">{doctorName}</h3>
        <div className="slip-grid">
          <div>
            <span className="detail-label">Date</span>
            <strong>{formatDate(date)}</strong>
          </div>
          <div>
            <span className="detail-label">Time</span>
            <strong>{timeSlot}</strong>
          </div>
          <div>
            <span className="detail-label">Mode</span>
            <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
          </div>
        </div>
      </div>

      <div className="slip-perforation" />

      <div className="slip-footer">
        <div>
          <span className="detail-label">Consultation Fee</span>
          <span className="fee-text">₹{fee}</span>
        </div>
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
    </article>
  );
}

export default AppointmentCard;
