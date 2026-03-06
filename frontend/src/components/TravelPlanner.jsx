/**
 * TravelPlanner Component
 * Form for planning pet travel details
 */
import { useState } from 'react';

export function TravelPlanner() {
  const [formData, setFormData] = useState({
    petName: '',
    petWeight: '',
    departureDate: '',
    airline: '',
  });

  const [generated, setGenerated] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setGenerated(true);
  };

  return (
    <div className="planner-card">
      <h2>Travel Planner</h2>

      <form className="planner-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="petName">Pet's name</label>
          <input
            id="petName"
            name="petName"
            type="text"
            value={formData.petName}
            onChange={handleChange}
            placeholder="Enter pet name"
          />
        </div>

        <div className="form-field">
          <label htmlFor="petWeight">Pet's weight (kg)</label>
          <input
            id="petWeight"
            name="petWeight"
            type="number"
            value={formData.petWeight}
            onChange={handleChange}
            placeholder="Enter weight"
            min="0"
            step="0.1"
          />
        </div>

        <div className="form-field">
          <label htmlFor="departureDate">Departure date</label>
          <input
            id="departureDate"
            name="departureDate"
            type="date"
            value={formData.departureDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label htmlFor="airline">Airline</label>
          <input
            id="airline"
            name="airline"
            type="text"
            value={formData.airline}
            onChange={handleChange}
            placeholder="Enter airline name"
          />
        </div>

        <button type="submit" className="generate-btn">
          Generate Plan
        </button>
      </form>

      {generated && (
        <div className="plan-result">
          <h3>Your Travel Plan</h3>
          <div className="plan-details">
            <p><strong>Pet:</strong> {formData.petName || 'Not specified'}</p>
            <p><strong>Weight:</strong> {formData.petWeight || 'Not specified'} kg</p>
            <p><strong>Departure:</strong> {formData.departureDate || 'Not specified'}</p>
            <p><strong>Airline:</strong> {formData.airline || 'Not specified'}</p>
          </div>
          <button
            className="edit-btn"
            onClick={() => setGenerated(false)}
          >
            Edit Plan
          </button>
        </div>
      )}
    </div>
  );
}
