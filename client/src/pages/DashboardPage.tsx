import { useState, useEffect } from "react";
import { ArrowRight, IndianRupee, PackageCheck, Store } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Metric from "@/components/Metric";
import FoodCard from "@/components/FoodCard";
import OrderCard from "@/components/OrderCard";
import { CanteenLogo } from "@/components/CanteenIdentity";
import { useAuth } from "@/lib/auth";
import { useCanteen } from "@/lib/canteen";
import { menuAPI, orderAPI, type MenuItem, type Order } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();
  const { currentCanteen, canteens, loading: canteenLoading } = useCanteen();
  const navigate = useNavigate();
  const [popularItems, setPopularItems] = useState<MenuItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!currentCanteen) {
      setPopularItems([]);
      setRecentOrders([]);
      return;
    }
    menuAPI
      .getAll({ canteenId: currentCanteen._id, popular: true })
      .then((r) => setPopularItems(r.data.items.slice(0, 4)))
      .catch(() => setPopularItems([]));
    orderAPI
      .getMyOrders({ canteenId: currentCanteen._id })
      .then((r) => setRecentOrders(r.data.orders.slice(0, 3)))
      .catch(() => setRecentOrders([]));
  }, [currentCanteen]);

  if (canteenLoading) return <div className="loading">Loading your canteen…</div>;

  if (!currentCanteen) {
    return (
      <section className="page">
        <div className="empty-state canteen-empty">
          <Store size={34} />
          <h2>No canteen selected</h2>
          <p>
            {canteens.length === 0
              ? "No canteens are available right now. Please check back soon."
              : "Choose a canteen to browse its menu and start ordering."}
          </p>
          {canteens.length > 0 && (
            <button className="primary" onClick={() => navigate("/canteens")}>
              Choose a canteen <ArrowRight size={15} />
            </button>
          )}
        </div>
      </section>
    );
  }

  const branding = currentCanteen.branding;
  const isOpen = currentCanteen.isActive && currentCanteen.settings.acceptingOrders;

  return (
    <section className="page">
      <div
        className="welcome canteen-hero"
        style={{
          background: branding.primaryColor,
        }}
      >
        <div className="canteen-hero-copy">
          <div className="canteen-hero-brand">
            <CanteenLogo canteen={currentCanteen} size={58} />
            <div>
              {currentCanteen.institution?.collegeName && (
                <span className="eyebrow" style={{ color: "var(--on-dark-muted)" }}>
                  {currentCanteen.institution.collegeName}
                </span>
              )}
              <h1>{currentCanteen.name}</h1>
              {(currentCanteen.tagline || currentCanteen.description) && (
                <p>{currentCanteen.tagline || currentCanteen.description}</p>
              )}
            </div>
          </div>
          <span className={`status ${isOpen ? "status-ready" : "status-cancelled"}`}>
            {isOpen ? "Accepting orders" : "Currently closed"}
          </span>
          {currentCanteen.announcement && (
            <p className="canteen-announcement">{currentCanteen.announcement}</p>
          )}
          <div className="canteen-hero-actions">
            <button className="canteen-hero-cta" onClick={() => navigate("/menu")}>
              Browse menu <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="metrics two-col">
        <Link to="/wallet" className="metric-link">
          <Metric
            label="Wallet balance"
            value={formatCurrency(user?.walletBalance)}
            Icon={IndianRupee}
            delta="Add funds for faster checkout"
          />
        </Link>
        <Link to="/orders" className="metric-link">
          <Metric
            label="Recent orders"
            value={`${recentOrders.length}`}
            Icon={PackageCheck}
            delta={`At ${currentCanteen.name}`}
          />
        </Link>
      </div>

      {currentCanteen.institution?.collegeName && (
        <div className="canteen-info-strip">
          <span>
            <b>College</b> {currentCanteen.institution.collegeName}
          </span>
          {currentCanteen.institution.campus && (
            <span>
              <b>Campus</b> {currentCanteen.institution.campus}
            </span>
          )}
          {currentCanteen.institution.building && (
            <span>
              <b>Location</b> {currentCanteen.institution.building}
            </span>
          )}
          {currentCanteen.settings.openingTime && (
            <span>
              <b>Hours</b> {currentCanteen.settings.openingTime} – {currentCanteen.settings.closingTime}
            </span>
          )}
        </div>
      )}

      <div className="section-title">
        <h2>Popular at {currentCanteen.name}</h2>
        <p>Student favourites on today's menu</p>
      </div>
      {popularItems.length === 0 ? (
        <div className="empty-state">No featured items marked yet</div>
      ) : (
        <div className="foods">
          {popularItems.map((item) => (
            <FoodCard key={item._id} item={item} onAdd={() => navigate("/menu")} />
          ))}
        </div>
      )}

      {recentOrders.length > 0 && (
        <>
          <div className="section-title second">
            <h2>Recent orders</h2>
            <p>Your latest orders here</p>
          </div>
          <div className="orders">
            {recentOrders.map((o) => (
              <OrderCard key={o._id} order={o} />
            ))}
          </div>
        </>
      )}

      {recentOrders.length === 0 && (
        <div className="section-title second">
          <h2>No orders yet</h2>
          <p>Head to the menu when you're ready to order</p>
        </div>
      )}
    </section>
  );
}
