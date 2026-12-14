import { formatCurrency, timeAgo, getStatusColor } from "@/lib/utils";
import type { Order } from "@/lib/api";

function tokenText(token?: number | null): string {
  if (!token) return "—";
  return `#${String(token).padStart(3, "0")}`;
}

function labelCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function OrderCard({ order }: { order: Order }) {
  const itemsStr = order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ");
  const userName =
    typeof order.user === "object" && order.user
      ? order.user.name
      : order.guestName || (order.orderSource === "COUNTER" ? "Counter sale" : "Guest");
  const canteenName =
    order.canteen && typeof order.canteen === "object"
      ? order.canteen.name
      : null;

  return (
    <div className="order">
      <div className="order-main">
        {order.token ? <span className="token-badge large">{tokenText(order.token)}</span> : null}
        <div className="order-info">
          <strong>{itemsStr}</strong>
          <span className="order-meta">
            {canteenName && <span className="order-canteen-name">{canteenName} · </span>}
            {order.orderNumber} · {userName} · {timeAgo(order.createdAt)}
          </span>
          <span className="order-payment">
            {labelCase(order.paymentMethod)} · {labelCase(order.paymentStatus)}
          </span>
          {order.status === "CANCELLED" && order.rejectionReason && (
            <small className="order-rejection">Reason: {order.rejectionReason}</small>
          )}
        </div>
      </div>
      <div className="order-side">
        <strong>{formatCurrency(order.totalAmount)}</strong>
        <span className={`status ${getStatusColor(order.status)}`}>{labelCase(order.status)}</span>
      </div>
    </div>
  );
}
