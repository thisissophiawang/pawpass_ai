/**
 * FlightInformation Component
 * Displays flight details and booking information
 */
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pet-travel-flight-info';

export function FlightInformation() {
  const [flightInfo, setFlightInfo] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    airline: flightInfo?.airline || '',
    flightNumber: flightInfo?.flightNumber || '',
    departureDate: flightInfo?.departureDate || '',
    departureCity: flightInfo?.departureCity || '',
    arrivalCity: flightInfo?.arrivalCity || '',
    departureTime: flightInfo?.departureTime || '',
    petBookingRef: flightInfo?.petBookingRef || '',
    transportType: flightInfo?.transportType || 'checked',
  });

  const handleSave = () => {
    setFlightInfo(formData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      airline: flightInfo?.airline || '',
      flightNumber: flightInfo?.flightNumber || '',
      departureDate: flightInfo?.departureDate || '',
      departureCity: flightInfo?.departureCity || '',
      arrivalCity: flightInfo?.arrivalCity || '',
      departureTime: flightInfo?.departureTime || '',
      petBookingRef: flightInfo?.petBookingRef || '',
      transportType: flightInfo?.transportType || 'checked',
    });
    setIsEditing(false);
  };

  const calculateDaysUntil = () => {
    if (!flightInfo?.departureDate) return null;
    const departure = new Date(flightInfo.departureDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((departure - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const transportLabels = {
    cabin: 'Pet in Cabin',
    checked: 'Checked Baggage',
    cargo: 'Cargo',
  };

  const transportIcons = {
    cabin: '✈️',
    checked: '📦',
    cargo: '🚛',
  };

  const daysUntil = calculateDaysUntil();
  const isUrgent = daysUntil !== null && daysUntil <= 14;
  const isPast = daysUntil !== null && daysUntil < 0;

  return (
    <div className="flight-information-card">
      <div className="card-header">
        <h2>Flight Information</h2>
        {!isEditing && (
          <button className="icon-btn" onClick={() => setIsEditing(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12.146 6.354l-2.5-2.5 4.5-4.5 2.5 2.5-4.5 4.5zM3.5 10.5l-1 4.5 4.5-1 6-6-3.5-3.5-6 6z" />
            </svg>
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flight-edit-form">
          <div className="form-field">
            <label>Airline</label>
            <input
              type="text"
              value={formData.airline}
              onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
              placeholder="e.g., Air Canada"
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Flight Number</label>
              <input
                type="text"
                value={formData.flightNumber}
                onChange={(e) => setFormData({ ...formData, flightNumber: e.target.value })}
                placeholder="e.g., AC001"
              />
            </div>

            <div className="form-field">
              <label>Pet Booking Ref</label>
              <input
                type="text"
                value={formData.petBookingRef}
                onChange={(e) => setFormData({ ...formData, petBookingRef: e.target.value })}
                placeholder="Reference number"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Departure City</label>
              <input
                type="text"
                value={formData.departureCity}
                onChange={(e) => setFormData({ ...formData, departureCity: e.target.value })}
                placeholder="e.g., Toronto (YYZ)"
              />
            </div>

            <div className="form-field">
              <label>Arrival City</label>
              <input
                type="text"
                value={formData.arrivalCity}
                onChange={(e) => setFormData({ ...formData, arrivalCity: e.target.value })}
                placeholder="e.g., Shanghai (PVG)"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Departure Date</label>
              <input
                type="date"
                value={formData.departureDate}
                onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label>Departure Time</label>
              <input
                type="time"
                value={formData.departureTime}
                onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Transport Type</label>
            <select
              value={formData.transportType}
              onChange={(e) => setFormData({ ...formData, transportType: e.target.value })}
            >
              <option value="cabin">Pet in Cabin</option>
              <option value="checked">Checked Baggage</option>
              <option value="cargo">Cargo</option>
            </select>
          </div>

          <div className="form-actions">
            <button className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSave}>
              Save Flight
            </button>
          </div>
        </div>
      ) : flightInfo ? (
        <div className="flight-display">
          {daysUntil !== null && (
            <div className={`flight-countdown ${isUrgent ? 'urgent' : ''} ${isPast ? 'past' : ''}`}>
              <div className="countdown-value">
                {isPast ? 'Departed' : Math.abs(daysUntil)}
              </div>
              <div className="countdown-label">
                {isPast ? 'days ago' : Math.abs(daysUntil) === 1 ? 'day to go' : 'days to go'}
              </div>
            </div>
          )}

          <div className="flight-route">
            <div className="route-point">
              <span className="route-city">{flightInfo.departureCity}</span>
              <span className="route-label">Departure</span>
            </div>

            <div className="route-arrow">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </div>

            <div className="route-point">
              <span className="route-city">{flightInfo.arrivalCity}</span>
              <span className="route-label">Arrival</span>
            </div>
          </div>

          <div className="flight-details">
            <div className="flight-detail">
              <span className="detail-icon">✈️</span>
              <div className="detail-content">
                <span className="detail-label">Airline</span>
                <span className="detail-value">{flightInfo.airline}</span>
              </div>
            </div>

            {flightInfo.flightNumber && (
              <div className="flight-detail">
                <span className="detail-icon">🎫</span>
                <div className="detail-content">
                  <span className="detail-label">Flight</span>
                  <span className="detail-value">{flightInfo.flightNumber}</span>
                </div>
              </div>
            )}

            <div className="flight-detail">
              <span className="detail-icon">{transportIcons[flightInfo.transportType] || '✈️'}</span>
              <div className="detail-content">
                <span className="detail-label">Transport</span>
                <span className="detail-value">{transportLabels[flightInfo.transportType]}</span>
              </div>
            </div>

            {flightInfo.petBookingRef && (
              <div className="flight-detail">
                <span className="detail-icon">📋</span>
                <div className="detail-content">
                  <span className="detail-label">Booking Ref</span>
                  <span className="detail-value">{flightInfo.petBookingRef}</span>
                </div>
              </div>
            )}

            {flightInfo.departureDate && (
              <div className="flight-detail">
                <span className="detail-icon">📅</span>
                <div className="detail-content">
                  <span className="detail-label">Date</span>
                  <span className="detail-value">
                    {new Date(flightInfo.departureDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flight-empty">
          <span className="empty-icon">✈️</span>
          <p>No flight information yet</p>
          <button className="btn-primary" onClick={() => setIsEditing(true)}>
            Add Flight Details
          </button>
        </div>
      )}
    </div>
  );
}
