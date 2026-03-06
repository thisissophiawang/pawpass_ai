/**
 * PetProfileCard Component
 * Displays pet information and profile details
 */
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pet-travel-pet-profile';

export function PetProfileCard() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: profile?.name || '',
    breed: profile?.breed || '',
    age: profile?.age || '',
    weight: profile?.weight || '',
    microchip: profile?.microchip || '',
    photo: profile?.photo || '🐕',
  });

  const handleSave = () => {
    const newProfile = { ...formData, weight: formData.weight + ' kg' };
    setProfile(newProfile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: profile?.name || '',
      breed: profile?.breed || '',
      age: profile?.age || '',
      weight: profile?.weight?.replace(' kg', '') || '',
      microchip: profile?.microchip || '',
      photo: profile?.photo || '🐕',
    });
    setIsEditing(false);
  };

  const petAvatars = ['🐕', '🐩', '🦮', '🐶', '🐾'];

  return (
    <div className="pet-profile-card">
      <div className="profile-header">
        <h2>Pet Profile</h2>
        {!isEditing && (
          <button
            className="edit-profile-btn"
            onClick={() => setIsEditing(true)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12.146 6.354l-2.5-2.5 4.5-4.5 2.5 2.5-4.5 4.5zM3.5 10.5l-1 4.5 4.5-1 6-6-3.5-3.5-6 6z" />
            </svg>
            Edit
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="profile-edit-form">
          <div className="avatar-selector">
            <label>Pet Avatar</label>
            <div className="avatar-options">
              {petAvatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  className={`avatar-option ${formData.photo === avatar ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, photo: avatar })}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div className="form-fields">
            <div className="form-field">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Pet's name"
              />
            </div>

            <div className="form-field">
              <label>Breed</label>
              <input
                type="text"
                value={formData.breed}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                placeholder="e.g., Golden Retriever"
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Age</label>
                <input
                  type="text"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="e.g., 3 years"
                />
              </div>

              <div className="form-field">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  placeholder="Weight"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Microchip Number</label>
              <input
                type="text"
                value={formData.microchip}
                onChange={(e) => setFormData({ ...formData, microchip: e.target.value })}
                placeholder="ISO microchip number"
              />
            </div>
          </div>

          <div className="form-actions">
            <button className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSave}>
              Save Profile
            </button>
          </div>
        </div>
      ) : profile ? (
        <div className="profile-display">
          <div className="profile-avatar-large">{profile.photo}</div>

          <div className="profile-info">
            <h3>{profile.name}</h3>
            <p className="profile-breed">{profile.breed || 'Mixed Breed'}</p>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <span className="detail-label">Age</span>
              <span className="detail-value">{profile.age || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Weight</span>
              <span className="detail-value">{profile.weight || '—'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Microchip</span>
              <span className="detail-value">{profile.microchip || 'Not registered'}</span>
            </div>
          </div>

          <div className="profile-status">
            <span className="status-dot" />
            <span>Profile saved</span>
          </div>
        </div>
      ) : (
        <div className="profile-empty">
          <div className="empty-avatar">🐕</div>
          <p>No pet profile yet</p>
          <button className="btn-primary" onClick={() => setIsEditing(true)}>
            Create Profile
          </button>
        </div>
      )}
    </div>
  );
}
