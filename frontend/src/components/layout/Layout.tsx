import { Outlet } from "react-router-dom";
import { useState, useCallback } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import styles from "./Layout.module.css";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openSidebar  = useCallback(() => setSidebarOpen(true),  []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className={styles.root}>
      {/* Mobile overlay — closes sidebar when tapped */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={closeSidebar} aria-hidden="true" />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      <div className={styles.main}>
        <Header onMenuClick={openSidebar} />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
