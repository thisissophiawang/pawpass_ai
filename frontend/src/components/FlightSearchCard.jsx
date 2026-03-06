/**
 * FlightSearchCard Component
 * Real-time flight status search using Aviationstack API
 */
import { useState } from 'react';

export function FlightSearchCard() {
  const [flightNumber, setFlightNumber] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!flightNumber.trim()) {
      setError('Please enter a flight number');
      return;
    }

    setIsLoading(true);
    setError('');
    setSearchResult(null);

    try {
      const response = await fetch(`http://localhost:3001/api/flights/status?flight=${flightNumber.trim()}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Unable to fetch flight information');
        return;
      }

      setSearchResult(data);
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getPetTravelTip = () => {
    if (!searchResult) return null;

    const { airline, departure_time, arrival_time } = searchResult;

    // Calculate flight duration (simple estimate)
    let duration = 0;
    if (departure_time && arrival_time) {
      const [depHour, depMin] = departure_time.split(':').map(Number);
      const [arrHour, arrMin] = arrival_time.split(':').map(Number);
      duration = (arrHour * 60 + arrMin) - (depHour * 60 + depMin);
      if (duration < 0) duration += 24 * 60; // Handle overnight flights
    }

    const tips = [];

    // Airline-specific tips
    if (airline.includes('Air Canada') || airline === 'AC') {
      tips.push({
        icon: '🍁',
        message: 'Air Canada supports live animal cargo with temperature controlled hold.',
      });
    }

    // Duration-based tips
    if (duration > 600) { // 10+ hours
      tips.push({
        icon: '⏱️',
        message: 'Long flight. Ensure crate has water bottle and absorbent bedding.',
      });
    }

    // Status-based tips
    if (searchResult.status === 'delayed') {
      tips.push({
        icon: '⚠️',
        message: 'Flight is delayed. Confirm new pickup time with airline.',
      });
    }

    return tips;
  };

  const travelTips = searchResult ? getPetTravelTip() : [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'green';
      case 'delayed':
        return 'orange';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  };

  return (
    <div className="flight-search-card">
      <div className="card-header">
        <h3>✈️ Flight Status</h3>
      </div>

      <div className="flight-search-form">
        <input
          type="text"
          value={flightNumber}
          onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
          onKeyPress={handleKeyPress}
          placeholder="e.g., AC25"
          className="flight-input"
          maxLength={10}
        />
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="search-btn"
        >
          {isLoading ? '...' : 'Search'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {searchResult && (
        <div className="flight-result">
          <div className="flight-header">
            <span className="result-flight">{searchResult.flight}</span>
            <span className={`status-badge ${getStatusColor(searchResult.status)}`}>
              {searchResult.status}
            </span>
          </div>

          <div className="flight-airline">
            <span className="airline-label">Airline:</span>
            <span className="airline-name">{searchResult.airline}</span>
          </div>

          <div className="flight-route">
            <div className="route-point">
              <span className="route-airport">{searchResult.departure_airport}</span>
              <span className="route-label">Departure</span>
              <span className="route-time">{searchResult.departure_time}</span>
            </div>

            <div className="route-arrow">→</div>

            <div className="route-point">
              <span className="route-airport">{searchResult.arrival_airport}</span>
              <span className="route-label">Arrival</span>
              <span className="route-time">{searchResult.arrival_time}</span>
            </div>
          </div>

          {searchResult.delay_minutes > 0 && (
            <div className="delay-info">
              <span>⚠️</span>
              <span>Delay: {searchResult.delay_minutes} minutes</span>
            </div>
          )}

          {travelTips.length > 0 && (
            <div className="travel-tips">
              <div className="tips-header">
                <span>💡 Pet Travel Tips</span>
              </div>
              {travelTips.map((tip, idx) => (
                <div key={idx} className="tip-item">
                  <span className="tip-icon">{tip.icon}</span>
                  <span className="tip-message">{tip.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!searchResult && !error && (
        <div className="search-hint">
          <span>Enter flight number to check real-time status</span>
        </div>
      )}
    </div>
  );
}
