interface HeaderProps {
  activeTab: 'catalog' | 'orders';
  onTabChange: (tab: 'catalog' | 'orders') => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="logo-mark">MS</div>
        <div>
          <h1>MicroShop</h1>
          <p>Order · Payment · Inventory</p>
        </div>
      </div>
      <nav className="header-nav">
        <button
          type="button"
          className={activeTab === 'catalog' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => onTabChange('catalog')}
        >
          Product Catalog
        </button>
        <button
          type="button"
          className={activeTab === 'orders' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => onTabChange('orders')}
        >
          Order History
        </button>
      </nav>
    </header>
  );
}
