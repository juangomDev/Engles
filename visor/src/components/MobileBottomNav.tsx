export type TopTab = 'hoy' | 'rapido' | 'srs' | 'ruta' | 'ajustes';

interface MobileBottomNavProps {
  activeTab: TopTab;
  dueCount: number;
  onSelectTab: (tab: TopTab) => void;
}

const ITEMS: Array<{ id: TopTab; label: string; icon: string }> = [
  { id: 'hoy', label: 'Hoy', icon: '☀' },
  { id: 'rapido', label: 'Rápido', icon: '⚡' },
  { id: 'srs', label: 'SRS', icon: '🗂' },
  { id: 'ruta', label: 'Ruta', icon: '🗺' },
  { id: 'ajustes', label: 'Ajustes', icon: '⚙' },
];

export function MobileBottomNav({ activeTab, dueCount, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navegación móvil">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={activeTab === item.id ? 'bottom-nav-btn is-active' : 'bottom-nav-btn'}
          aria-current={activeTab === item.id ? 'page' : undefined}
          onClick={() => onSelectTab(item.id)}
        >
          <span className="bottom-nav-pill" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
          {item.id === 'srs' && dueCount > 0 ? (
            <span className="bottom-nav-badge" aria-label={`${dueCount} tarjetas pendientes`}>
              {dueCount}
            </span>
          ) : null}
        </button>
      ))}
    </nav>
  );
}
