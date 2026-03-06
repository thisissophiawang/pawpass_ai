/**
 * ContextMenu Component
 * Dropdown context menu for various actions
 */
export function ContextMenu({ items, onClose }) {
  return (
    <div className="context-menu" onClick={onClose}>
      {items.map((item, index) => (
        <button
          key={index}
          className={`context-menu-item ${item.selected ? 'selected' : ''}`}
          onClick={item.action}
          disabled={item.disabled}
        >
          {item.selected && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 6l2.5 2.5L10 3" stroke="white" strokeWidth="2" fill="none" />
            </svg>
          )}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
