const STATUS_COLOR_MAP = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', border: '#fdba74' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#7e22ce', border: '#d8b4fe' },
  delivered: { bg: '#dcfce7', text: '#15803d', border: '#86efac' },
  cancelled: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-label">Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <div className="detail-row">
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div className="detail-row">
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div className="detail-row">
          <dt>Service Type</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div className="detail-row">
          <dt>Charge</dt>
          <dd className="charge-value">₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel?.(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
