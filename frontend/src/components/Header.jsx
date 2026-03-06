/**
 * Header Component
 * Contains logo, region selector, and user profile
 */
export function Header() {
  return (
    <header className="header">
      <div className="header-content">
        {/* Logo */}
        <div className="header-logo">
          <span className="header-title">🐾 PawPass</span>
        </div>

        {/* Region Selector */}
        <div className="header-region">
          <button className="region-selector">
            <span>🇨🇦 Canada</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 6l4 4 4-4H4z" />
            </svg>
          </button>
        </div>

        {/* User Profile */}
        <div className="header-profile">
          <button className="profile-button">
            <div className="avatar">
              <span>🐕</span>
            </div>
            <span className="profile-name">Bagel</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 6l4 4 4-4H4z" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
