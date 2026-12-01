
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import CanteenBackdrop from "@/components/CanteenBackdrop";
import { useAuth } from "@/lib/auth";
import { brandingStyle, useCanteen } from "@/lib/canteen";
import { usePageTitle } from "@/lib/usePageTitle";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Home",
  "/canteens": "Canteens",
  "/menu": "Menu",
  "/orders": "Orders",
  "/wallet": "Wallet",
  "/profile": "Profile",
  "/owner/canteen": "Canteen profile",
  "/owner/branding": "Branding",
  "/owner/menu": "Menu management",
  "/owner/orders": "Orders",
  "/owner/cash": "Cash payments",
  "/owner/inventory": "Inventory",
  "/owner/revenue": "Revenue",
  "/owner/settings": "Settings",
  "/owner/profile": "Profile",
  "/admin/canteens": "Canteens",
  "/admin/orders": "All orders",
  "/admin/menu": "Menu manager",
  "/admin/analytics": "Analytics",
  "/admin/revenue": "Revenue",
  "/admin/users": "Users & owners",
  "/admin/branding": "Branding",
  "/admin/profile": "Profile",
};

export default function DashboardLayout() {
  const { user } = useAuth();
  const { currentCanteen } = useCanteen();
  const { pathname } = useLocation();
  const isStudent =
    user?.role === "STUDENT" || user?.role === "FACULTY" || user?.role === "STAFF";
  const pageTitle =
    pathname === "/" && !isStudent ? "Overview" : ROUTE_TITLES[pathname] || "FoodFlow";
  usePageTitle(pageTitle);

  return (
    <div className={`app ${isStudent && currentCanteen ? "app-themed" : ""}`}>
      {isStudent && <CanteenBackdrop canteen={currentCanteen} />}
      <Sidebar />
      <main
        className={`main ${isStudent && currentCanteen ? "canteen-themed" : ""}`}
        style={isStudent && currentCanteen ? brandingStyle(currentCanteen) : undefined}
      >
        <Header />
        <Outlet />
      </main>
    </div>
  );
}
