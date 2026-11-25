import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  PawPrint,
  MapPin,
  Heart,
  Package,
  CheckCircle,
  LogOut,
  X,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Users", path: "/users", icon: Users },
  { name: "Pets", path: "/pets", icon: PawPrint },
  { name: "Lost & Found", path: "/lost-found", icon: MapPin },
  { name: "Food Donations", path: "/food-donations", icon: Heart },
  { name: "Food Packages", path: "/food-packages", icon: Package },
  { name: "Pet Approvals", path: "/food-pet-approvals", icon: CheckCircle },
];

const Sidebar = ({ open, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const adminUser = JSON.parse(localStorage.getItem("adminUser") || "{}");
  const name = adminUser.name || "Admin";
  const initial = name.trim().charAt(0).toUpperCase() || "A";

  const handleSignOut = () => {
    localStorage.removeItem("adminLoggedIn");
    localStorage.removeItem("adminUser");
    localStorage.removeItem("adminToken");
    navigate("/login");
  };

  return (
    <aside className="dash-sidebar" id="dashboard-sidebar">
      <button
        className="icon-btn sidebar-close"
        type="button"
        aria-label="Close menu"
        onClick={onClose}
      >
        <X />
      </button>
      <Link className="dash-brand" to="/" onClick={onClose}>
        rafraf<span>.</span>
      </Link>
      <Link className="workspace-name" to="/settings" onClick={onClose}>
        <span className="avatar">{initial}</span>
        <span className="workspace-copy">
          <strong>{name}</strong>
          <small>{adminUser.email || "Admin panel"}</small>
        </span>
        <ChevronRight size={22} />
      </Link>
      <nav className="dash-nav" aria-label="Admin">
        <p className="nav-label">Admin</p>
        {menuItems.slice(0, 3).map((item) => (
          <NavLink key={item.path} item={item} location={location} onClose={onClose} />
        ))}
        <p className="nav-label">Care</p>
        {menuItems.slice(3).map((item) => (
          <NavLink key={item.path} item={item} location={location} onClose={onClose} />
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className="site-return" type="button" onClick={handleSignOut}>
          <LogOut />
          Sign out
        </button>
      </div>
    </aside>
  );
};

function NavLink({ item, location, onClose }) {
  const Icon = item.icon;
  const active = location.pathname === item.path;
  return (
    <Link
      to={item.path}
      aria-current={active ? "page" : undefined}
      onClick={onClose}
    >
      <Icon strokeWidth={1.7} />
      <span>{item.name}</span>
    </Link>
  );
}

export default Sidebar;
