import { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import Heading from "@/components/Heading";
import OrderCard from "@/components/OrderCard";
import { useCanteen } from "@/lib/canteen";
import { usePolling } from "@/lib/usePolling";
import { orderAPI, type Order } from "@/lib/api";

export default function MyOrdersPage() {
  const { currentCanteen } = useCanteen();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "CURRENT">("ALL");

  const load = useCallback(
    (silent = false) => {
      if (!silent) setLoading(true);
      const canteenId = filter === "CURRENT" ? currentCanteen?._id : undefined;
      const opts = canteenId ? { canteenId } : undefined;
      orderAPI
        .getMyOrders(opts)
        .then((r) => {
          setOrders(r.data.orders);
          setFailed(false);
        })
        .catch(() => {
          if (!silent) setFailed(true);
        })
        .finally(() => setLoading(false));
    },
    [filter, currentCanteen]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Status changes (paid, ready, cancelled) show up without reloading.
  usePolling(() => load(true), 15000);

  return (
    <section className="page">
      <Heading title="My orders" sub="Your current and past canteen orders" />
      <div className="chips">
        <button className={filter === "ALL" ? "chip on" : "chip"} onClick={() => setFilter("ALL")}>
          All canteens
        </button>
        <button
          className={filter === "CURRENT" ? "chip on" : "chip"}
          onClick={() => setFilter("CURRENT")}
          disabled={!currentCanteen}
        >
          {currentCanteen?.name || "This canteen"}
        </button>
        <button className="chip chip-action" onClick={() => load()}>
          <RefreshCw size={13} strokeWidth={1.75} aria-hidden="true" /> Refresh
        </button>
      </div>
      {loading ? (
        <div className="loading">Loading orders…</div>
      ) : failed ? (
        <div className="empty-state">
          <p>Could not load your orders. The server may be waking up.</p>
          <div className="empty-state-actions">
            <button className="primary" onClick={() => load()}>
              Try again
            </button>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">No orders yet. Pick something from the menu to get started</div>
      ) : (
        <div className="orders">
          {orders.map((o) => (
            <OrderCard key={o._id} order={o} />
          ))}
        </div>
      )}
    </section>
  );
}