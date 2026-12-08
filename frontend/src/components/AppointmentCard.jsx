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
  const formattedDate = formatDate(date);

  return (
    <article
      className="visit-ticket"
      style={{ borderLeftColor: badgeColor }}
    >
      <div className="ticket-time-col">
        <div className="ticket-slot">{timeSlot}</div>
        <div className="ticket-date">{formattedDate}</div>
        <div className="ticket-no">{appointmentNo}</div>
      </div>

      <div className="ticket-main-col">
        <div className="ticket-doctor-row">
          <h3 className="doctor-name">{doctorName}</h3>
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
        <div className="ticket-meta">
          Visit Mode:{' '}
          <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
        </div>
      </div>

      <div className="ticket-action-col">
        <div className="fee-text">₹{fee}</div>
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
