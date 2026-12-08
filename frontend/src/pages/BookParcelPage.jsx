import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    const fetchHubs = async () => {
      try {
        const data = await apiRequest('/hubs');
        if (!active) return;
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational) || list[0];
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load origin hubs.');
        }
      } finally {
        if (active) setHubsLoading(false);
      }
    };

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render (not stored in a separate state variable)
  const numericWeight = Number(weightKg);
  const isValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
      });

      setBookedTrackingId(data.parcel?.trackingId || '');
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Could not book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Select an operational origin hub and enter parcel details to get an instant booking.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading && <option value="">Loading hubs…</option>}
              {!hubsLoading && hubs.length === 0 && <option value="">No hubs available</option>}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                  {!hub.isOperational ? ' [Not Operational]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Surat"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            Estimated charge: <strong>₹{estimatedCharge}</strong>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking Parcel…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </section>
  );
}
