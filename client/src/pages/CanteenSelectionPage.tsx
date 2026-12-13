import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, Phone, Search, Store } from "lucide-react";
import Heading from "@/components/Heading";
import { CanteenLogo } from "@/components/CanteenIdentity";
import { useCanteen } from "@/lib/canteen";

export default function CanteenSelectionPage() {
  const { canteens, currentCanteen, selectCanteen, loading } = useCanteen();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filtered = useMemo(
    () =>
      canteens.filter(
        (canteen) =>
          canteen.name.toLowerCase().includes(search.toLowerCase()) ||
          canteen.institution?.collegeName?.toLowerCase().includes(search.toLowerCase()) ||
          canteen.description?.toLowerCase().includes(search.toLowerCase())
      ),
    [canteens, search]
  );

  const enter = (id: string) => {
    selectCanteen(id);
    navigate("/menu");
  };

  return (
    <section className="page">
      <Heading
        title="Choose your canteen"
        sub="Pick a canteen to browse its menu and order"
      />
      <div className="search-bar">
        <div className="canteen-search">
          <Search size={16} strokeWidth={1.75} aria-hidden="true" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search canteens or colleges"
            aria-label="Search canteens"
            className="menu-search"
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading canteens…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state canteen-empty">
          <Store size={28} strokeWidth={1.5} aria-hidden="true" />
          <p>No canteens match your search</p>
        </div>
      ) : (
        <div className="canteen-grid">
          {filtered.map((canteen) => {
            const branding = canteen.branding;
            const isSelected = currentCanteen?._id === canteen._id;
            const isOpen = canteen.isActive && canteen.settings.acceptingOrders;
            return (
              <article
                key={canteen._id}
                className={`canteen-card ${isSelected ? "selected" : ""}`}
                style={{ borderColor: isSelected ? branding.primaryColor : undefined }}
              >
                <div
                  className="canteen-card-cover"
                  style={
                    branding.backgroundUrl
                      ? {
                          backgroundImage: `url(${branding.backgroundUrl})`,
                          backgroundPosition: branding.backgroundPosition,
                        }
                      : {
                          backgroundColor: branding.primaryColor,
                        }
                  }
                >
                  <div
                    className="canteen-card-cover-overlay"
                    style={{ background: branding.overlayColor, opacity: branding.overlayOpacity }}
                  />
                  <span className={`status ${isOpen ? "status-ready" : "status-cancelled"}`}>
                    {isOpen ? "Open" : "Closed"}
                  </span>
                  <CanteenLogo canteen={canteen} size={58} className="canteen-card-logo" />
                </div>
                <div className="canteen-card-body">
                  <small>{canteen.institution?.collegeName || "Campus canteen"}</small>
                  <h3>{canteen.name}</h3>
                  {(canteen.description || canteen.tagline) && (
                    <p>{canteen.description || canteen.tagline}</p>
                  )}
                  {(canteen.institution?.building || canteen.contact?.phone) && (
                    <div className="canteen-card-meta">
                      {canteen.institution?.building && (
                        <span>
                          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" /> {canteen.institution.building}
                        </span>
                      )}
                      {canteen.contact?.phone && (
                        <span>
                          <Phone size={14} strokeWidth={1.75} aria-hidden="true" /> {canteen.contact.phone}
                        </span>
                      )}
                    </div>
                  )}
                  <button
                    className="primary full canteen-card-cta"
                    style={{ background: branding.buttonColor }}
                    onClick={() => enter(canteen._id)}
                  >
                    {isSelected ? "Open menu" : "Browse menu"}
                    <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
