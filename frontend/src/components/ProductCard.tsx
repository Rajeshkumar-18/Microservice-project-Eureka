import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  selected: boolean;
  onSelect: (sku: string) => void;
}

export function ProductCard({ product, selected, onSelect }: ProductCardProps) {
  const inStock = product.quantity > 0;

  return (
    <article
      className={`product-card ${selected ? 'selected' : ''} ${!inStock ? 'out-of-stock' : ''}`}
      onClick={() => inStock && onSelect(product.sku)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inStock && onSelect(product.sku)}
    >
      <div className="product-card-top">
        <span className="product-sku">{product.sku}</span>
        <span className={`stock-badge ${inStock ? 'in-stock' : 'no-stock'}`}>
          {inStock ? `${product.quantity} in stock` : 'Out of stock'}
        </span>
      </div>
      <h3>{product.name}</h3>
      <p className="product-price">${product.price.toFixed(2)}</p>
    </article>
  );
}
