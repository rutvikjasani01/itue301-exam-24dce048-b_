function DoctorPanel() {
  return (
    <div className="card">
      <div className="page-header">
        <h1>Doctor Panel</h1>
        <p>Manage patient visit statuses and doctor availability.</p>
      </div>
      <div className="empty-state">
        Status update controls for checked-in, in-consultation, and completed
        visits appear here.
      </div>
    </div>
  );
}

export default DoctorPanel;
