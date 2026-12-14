import { useState } from "react";
import { Plus, ArrowRight, UtensilsCrossed } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { MenuItem } from "@/lib/api";

export default function FoodCard({
  item,
  onAdd,
  disabled = false,
}: {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  disabled?: boolean;
}) {
  const outOfStock = typeof item.stock === "number" && item.stock <= 0;
  const lowStock = typeof item.stock === "number" && item.stock > 0 && item.stock <= (item.lowStockThreshold || 5);
  const unavailable = disabled || outOfStock;
  const [imageFailed, setImageFailed] = useState(false);
  const subtitle = item.description?.trim() || item.category;

  return (
    <article className={`food ${unavailable ? "food-disabled" : ""}`}>
      <div className="food-image">
        {item.image && !imageFailed ? (
          <img src={item.image} alt={item.name} className="food-photo" onError={() => setImageFailed(true)} />
        ) : (
          <div className="food-placeholder" aria-hidden="true">
            <UtensilsCrossed size={24} strokeWidth={1.5} />
          </div>
        )}
        {outOfStock && <em className="sold-out">Sold out</em>}
        {!outOfStock && lowStock && <em className="low-stock">Only {item.stock} left</em>}
      </div>
      <div className="food-body">
        <div>
          <div className="food-title-row">
            <h3>{item.name}</h3>
            {item.popular && <span className="food-popular">Popular</span>}
          </div>
          <p className="food-desc">{subtitle}</p>
        </div>
        <div className="food-bottom">
          <strong>{formatCurrency(item.price)}</strong>
          <button
            className="food-add-btn"
            onClick={() => onAdd(item)}
            disabled={unavailable}
            title={outOfStock ? "Out of stock" : disabled ? "Canteen closed" : `Add ${item.name}`}
          >
            {outOfStock ? (
              "Sold out"
            ) : (
              <>
                <Plus size={15} strokeWidth={1.75} aria-hidden="true" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function CartBar({
  items,
  onViewCart,
  onPlaceOrder,
  disabled = false,
  placing = false,
}: {
  items: { item: MenuItem; quantity: number }[];
  onClear?: () => void;
  onViewCart?: () => void;
  onPlaceOrder: () => void;
  disabled?: boolean;
  placing?: boolean;
}) {
  if (!items.length) return null;
  const total = items.reduce((s, i) => s + (Number(i.item.price) || 0) * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="cart">
      <b>
        {count} {count === 1 ? "item" : "items"} · {formatCurrency(total)}
      </b>
      <button
        type="button"
        className="primary"
        onClick={onViewCart ?? onPlaceOrder}
        disabled={onViewCart ? placing : disabled}
      >
        {placing ? "Placing…" : "View cart"} <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
