import { useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import CanteenSwitcher from "./CanteenSwitcher";
import { useAuth } from "@/lib/auth";

export default function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const isAdmin = user.role === "ADMIN";
  const isOwner = user.role === "CANTEEN_OPERATOR";
  const isStudent = !isAdmin && !isOwner;

  const openProfile = () => {
    if (isOwner) navigate("/owner/profile");
    else if (isAdmin) navigate("/admin/profile");
    else navigate("/profile");
  };

  return (
    <header className="top" style={{ justifyContent: "flex-end" }}>
      <div className="top-actions">
        {isStudent && <CanteenSwitcher variant="header" />}
        <button
          className="profile"
          onClick={openProfile}
          title="My profile"
          aria-label={`Open profile (${user.name})`}
        >
          <Avatar name={user.name} src={user.avatar} />
          <span>{user.name}</span>
        </button>
      </div>
    </header>
  );
}