import { useEffect, useRef } from "react";
import { Printer, X } from "lucide-react";
import type { Canteen, Order } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

function tokenLabel(token?: number | null): string {
  if (!token) return "—";
  return `#${String(token).padStart(3, "0")}`;
}

function customerName(order: Order): string {
  if (order.user && typeof order.user === "object") return order.user.name;
  return order.guestName || (order.orderSource === "COUNTER" ? "Counter sale" : "Guest");
}

function labelCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function ReceiptBody({ order, canteen }: { order: Order; canteen: Canteen }) {
  const logo = canteen.branding?.logoUrl;
  return (
    <>
      <div className="receipt-head">
        {logo && <img src={logo} alt="" />}
        <h3>{canteen.name}</h3>
        <p>{canteen.institution?.collegeName || ""}</p>
        {canteen.contact?.phone && <p>{canteen.contact.phone}</p>}
      </div>
      <div className="receipt-token">{tokenLabel(order.token)}</div>
      <p className="receipt-order-no">Order {order.orderNumber}</p>
      <table>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={`${item.menuItem}-${index}`}>
              <td>
                {item.name} × {item.quantity}
              </td>
              <td className="num-col">{formatCurrency(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="receipt-total">
        <span>Total</span>
        <span>{formatCurrency(order.totalAmount)}</span>
      </div>
      <p className="receipt-meta-line">
        {labelCase(order.paymentMethod)} · {labelCase(order.paymentStatus)}
      </p>
      <p className="receipt-meta-sub">Customer: {customerName(order)}</p>
      <p className="receipt-meta-sub">{new Date(order.createdAt).toLocaleString()}</p>
      <div className="receipt-foot">
        <p>Keep this token and collect at the counter</p>
        <p>FoodFlow</p>
      </div>
    </>
  );
}

export default function ReceiptModal({
  order,
  canteen,
  onClose,
}: {
  order: Order;
  canteen: Canteen;
  onClose: () => void;
}) {
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const print = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>Token receipt</h2>
            <p className="modal-head-sub">
              Works with your browser or 80mm thermal printer
            </p>
          </div>
          <button className="icon" onClick={onClose} aria-label="Close receipt">
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="receipt-screen">
          <ReceiptBody order={order} canteen={canteen} />
        </div>

        {/* Only this block becomes visible in @media print. */}
        <div className="receipt-print" ref={printRef}>
          <ReceiptBody order={order} canteen={canteen} />
        </div>

        <div className="modal-actions">
          <button className="secondary" onClick={onClose}>
            Close
          </button>
          <button className="primary" onClick={print}>
            <Printer size={15} /> Print receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export { tokenLabel };
