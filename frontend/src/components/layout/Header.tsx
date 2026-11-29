import { useLocation } from "react-router-dom";
import { Search, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { decodeToken } from "../../utils/auth";
import styles from "./Header.module.css";

const TITLES: Record<string, string> = {
  "/dashboard":       "Dashboard",
  "/my-qr-codes":     "My QR Codes",
  "/generate-qr":     "Generate QR Code",
  "/print-center":    "Print Center",
  "/activity":        "Activity",
  "/profile":         "Emergency Profile",
  "/settings":        "Settings",
  "/manage-profiles": "Manage Profiles",
};

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? "Amagle";
  const user = decodeToken();

  const [avatar, setAvatar] = useState<string>("");

  useEffect(() => {
    const profileId = localStorage.getItem("profileId");
    if (profileId) {
      const savedAvatar = localStorage.getItem(`avatar_${profileId}`);
      setAvatar(savedAvatar ?? "");
    }
  }, [pathname]);

  const avatarSeed = encodeURIComponent(user?.name ?? "user");

  return (
    <header className={styles.header}>
      {/* Hamburger — visible on mobile only */}
      <button
        className={styles.menuBtn}
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Menu size={20} />
      </button>

      <span className={styles.title}>{title}</span>

      <div className={styles.right}>
        {/* Search */}
        <div className={styles.searchBox}>
          <Search size={14} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Search" />
        </div>

        {/* Avatar */}
        <div className={styles.userChip}>
          <div className={styles.avatar}>
            <img
              src={
                avatar ||
                `https://api.dicebear.com/7.x/notionists/svg?seed=${avatarSeed}`
              }
              alt="avatar"
              onError={(e) => {
                e.currentTarget.src = `https://api.dicebear.com/7.x/notionists/svg?seed=${avatarSeed}`;
              }}
            />
          </div>

          {user?.name && (
            <span className={styles.userName}>{user.name}</span>
          )}
        </div>
      </div>
    </header>
  );
}
