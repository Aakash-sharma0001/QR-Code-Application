import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, QrCode, Plus, Printer,
  Activity, User, Settings, LogOut, ChevronRight, X,
} from "lucide-react";
import { removeToken } from "../../utils/auth";
import { logoutApi } from "../../services/api";
import logo from "../../assets/logo.png";
import styles from "./Sidebar.module.css";

const NAV = [
  { to: "/dashboard",       icon: LayoutDashboard, label: "Dashboard" },
  { to: "/manage-profiles", icon: User,            label: "Manage Profiles" },
  { to: "/my-qr-codes",     icon: QrCode,          label: "My QR Codes" },
  { to: "/generate-qr",     icon: Plus,            label: "Generate QR" },
  { to: "/print-center",    icon: Printer,         label: "Print Center" },
  { to: "/activity",        icon: Activity,        label: "Activity" },
  { to: "/profile",         icon: User,            label: "Emergency Profile" },
  { to: "/settings",        icon: Settings,        label: "Settings", chevron: true },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await logoutApi(); } catch { /* silent — client-side logout regardless */ }
    removeToken();
    navigate("/");
  };

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
      {/* Logo + mobile close button */}
      <div className={styles.logo}>
        <img src={logo} alt="Amagle" className={styles.logoImg} />
        <span className={styles.logoText}>Amagle</span>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close menu">
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {NAV.map(({ to, icon: Icon, label, chevron }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ""}`
            }
          >
            <Icon size={16} strokeWidth={1.75} />
            <span>{label}</span>
            {chevron && <ChevronRight size={14} className={styles.chevron} />}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className={styles.logout} onClick={handleLogout}>
        <LogOut size={16} strokeWidth={1.75} />
        <span>Logout</span>
      </button>
    </aside>
  );
}
