/**
 * FileBrowserDialog Component
 * File/folder browser dialog for selecting files
 */
export function FileBrowserDialog({ isOpen, onClose, onSelect }) {
  if (!isOpen) return null;

  const folders = [
    { name: 'Documents', icon: '📁' },
    { name: 'Pictures', icon: '🖼️' },
    { name: 'Desktop', icon: '🖥️' },
    { name: 'Downloads', icon: '📥' },
    { name: 'Projects', icon: '📂' },
  ];

  return (
    <div className="file-browser-overlay" onClick={onClose}>
      <div className="file-browser" onClick={(e) => e.stopPropagation()}>
        {/* Title Bar */}
        <div className="file-browser-header">
          <div className="file-browser-title">Select Folder</div>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        {/* Navigation */}
        <div className="file-browser-nav">
          <button className="nav-button" disabled>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M10 12l-4-4 4-4" />
            </svg>
          </button>
          <button className="nav-button" disabled>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M6 12l4-4-4-4" />
            </svg>
          </button>
          <div className="file-browser-path">/Home</div>
        </div>

        {/* Folder List */}
        <div className="file-browser-content">
          {folders.map((folder, index) => (
            <button
              key={index}
              className="folder-item"
              onClick={() => onSelect(folder.name)}
            >
              <span className="folder-icon">{folder.icon}</span>
              <span className="folder-name">{folder.name}</span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="file-browser-footer">
          <button className="cancel-button" onClick={onClose}>Cancel</button>
          <button className="select-button" onClick={onClose}>Select</button>
        </div>
      </div>
    </div>
  );
}
