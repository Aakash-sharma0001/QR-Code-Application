import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Download, Printer, Share2, Edit, QrCode,
  FileEdit, ArrowDownToLine,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import { toast } from "react-toastify";
import { decodeToken } from "../utils/auth";
import {
  getDashboardStatsApi,
  downloadQRCode
} from "../services/api";
import styles from "./DashboardPage.module.css";

// ── Static chart data (display only) ──────────────────────────
const chartData = [
  { day: "Wed", scans: 50 },
  { day: "Thu", scans: 58 },
  { day: "Fri", scans: 55 },
  { day: "Sat", scans: 70 },
  { day: "Sun", scans: 75 },
  { day: "Mon", scans: 90 },
  { day: "Tue", scans: 110 },
];

// ── Static recent-activity rows (display only) ─────────────────
const recentActivityBadges = [
  { date: "10 Mar", type: "QR", count: 12 },
  { date: "9 Mar",  type: "QR", count: 8  },
  { date: "9 Mar",  type: "QR", count: 4  },
];

const activityTableRows = [
  { date: "10 Mar", type: "Wallet QR", action: "Generated", status: "Success" },
  { date: "9 Mar",  type: "Helmet QR", action: "Printed",   status: "Success" },
];

// ── Quick-action card config ───────────────────────────────────
const quickActions = [
  {
    icon: <QrCode size={18} color="#fff" />,
    bg: "#2563eb",
    label: "Generate QR",
    sub: "Create a new QR code",
    route: "/generate-qr",
  },
  {
    icon: <FileEdit size={18} color="#fff" />,
    bg: "#10b981",
    label: "Edit Emergency Info",
    sub: "Update contact details",
    route: "/profile",
  },
  {
    icon: <Printer size={18} color="#fff" />,
    bg: "#8b5cf6",
    label: "Print QR",
    sub: "Print your QR codes",
    route: "/print",
  },
  {
    icon: <ArrowDownToLine size={18} color="#fff" />,
    bg: "#f59e0b",
    label: "Download QR",
    sub: "Download your QR codes",
    route: "/download",
  },
];

const myQrCodes = [
  { name: "Wallet QR",  id: "AM-933823",   bg: "#dbeafe", iconBg: "#2563eb" },
  { name: "Helmet QR",  id: "AM-9827.963", bg: "#d1fae5", iconBg: "#059669" },
  { name: "Mobile QR",  id: "AM-5827.905", bg: "#fef3c7", iconBg: "#f59e0b" },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = decodeToken();

  const [qrImage, setQrImage] = useState<string | null>(null);
  const [qrId, setQrId] = useState<string>("AM-938483");

  const [stats, setStats] = useState({
    totalDownloads: 0,
    totalQRCodes: 0,
    activeQRCodes: 0,
    totalScans: 0,
  });

  // Load QR from local storage
  useEffect(() => {
    const storedQr = localStorage.getItem("qrImage");
    if (storedQr) setQrImage(storedQr);
    const storedId = localStorage.getItem("emergencyId");
    if (storedId) setQrId(storedId);
  }, []);

  // Fetch dashboard stats
  useEffect(() => {
    const userId =
  Number(localStorage.getItem("userId"));

if (userId && userId !== 0) {
  fetchStats(userId);
}
  }, []);

  const fetchStats = async (userId: number) => {
    try {
      const data = await getDashboardStatsApi(userId);
      console.log(
  "DASHBOARD API RESPONSE:",
  data
);
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

 const handleDownload = async () => {

  try {

    if (!qrImage) return;

    const fileName =
      qrImage
        .split("/api/qr/image/")[1]
        ?.split("?")[0];

    if (!fileName) {
      toast.error("Invalid QR");
      return;
    }

    await downloadQRCode(fileName);

   const userId = Number(
  localStorage.getItem("userId")
);

if (userId) {
  fetchStats(userId);
}

    toast.success(
      "Download successful"
    );

  } catch (err) {

    console.error(err);

    toast.error(
      "Download failed"
    );
  }
};

  const handlePrint = () => {
    if (!qrImage) return;
    window.print();
  };

  const handleShare = async () => {
    if (!qrImage) return;
    if (navigator.share) {
      await navigator.share({ title: "Emergency QR", url: qrImage });
    } else {
      await navigator.clipboard.writeText(qrImage);
      toast.success("Copied!");
    }
  };

  return (
    <div className={styles.page}>

      {/* ── Welcome ── */}
      <div className={styles.welcomeRow}>
        <h1 className={styles.heading}>Welcome, {user?.name || "User"}</h1>
        <p className={styles.sub}>Manage your emergency QR identity system from your dashboard.</p>
      </div>

      {/* ── Stats ── */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: "#dbeafe" }}>
            <QrCode size={20} color="#2563eb" />
          </div>
          <div>
            <div className={styles.statValue}>{stats.totalQRCodes}</div>
            <div className={styles.statLabel}>Total QR Codes</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: "#d1fae5" }}>
            <QrCode size={20} color="#059669" />
          </div>
          <div>
            <div className={styles.statValue}>{stats.activeQRCodes}</div>
            <div className={styles.statLabel}>Active QR Codes</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: "#ede9fe" }}>
            <QrCode size={20} color="#7c3aed" />
          </div>
          <div>
            <div className={styles.statValue}>{stats.totalScans}</div>
            <div className={styles.statLabel}>Total Scans</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: "#fef3c7" }}>
            <Download size={20} color="#d97706" />
          </div>
          <div>
            <div className={styles.statValue}>{stats.totalDownloads}</div>
            <div className={styles.statLabel}>Downloads</div>
          </div>
        </div>
      </div>

      {/* ── Emergency QR Card ── */}
      <div className={styles.primaryCard}>
        <div className={styles.primaryInfo}>
          <div className={styles.primaryLabel}>Emergency QR</div>
          <div className={styles.primaryId}>{qrId}</div>
          <div className={styles.primaryDesc}>
            Manage your emergency QR identity system from your dashboard.
          </div>
          <div className={styles.primaryActions}>
            <button
              className={styles.btnBlue}
              onClick={handleDownload}
              disabled={!qrImage}
            >
              <Download size={15} /> Download
            </button>
            <button
              className={styles.btnGhost}
              onClick={handlePrint}
              disabled={!qrImage}
            >
              <Printer size={15} /> Print
            </button>
            <button
              className={styles.btnGhost}
              onClick={handleShare}
              disabled={!qrImage}
            >
              <Share2 size={15} /> Share
            </button>
            <button
              className={styles.btnGhost}
              onClick={() => navigate("/profile")}
            >
              <Edit size={15} /> Edit
            </button>
          </div>
        </div>

        <div className={styles.primaryQrWrap}>
          {qrImage ? (
            <img src={qrImage} alt="Emergency QR" className={styles.qrImage} />
          ) : (
            <div className={styles.qrPlaceholder}>
              <QrCode size={80} color="#d1d5db" />
            </div>
          )}
          <div className={styles.qrLabel}>{qrId}</div>
        </div>
      </div>

      {/* ── Bottom Grid ── */}
      <div className={styles.bottomGrid}>
        {/* Quick Actions */}
        <div className={styles.card}>
          <div className={styles.cardTitle}>Quick Actions</div>
          <div className={styles.qaGrid}>
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                className={styles.qaCard}
                onClick={() => navigate(qa.route)}
              >
                <div className={styles.qaIcon} style={{ background: qa.bg }}>
                  {qa.icon}
                </div>
                <div>
                  <div className={styles.qaLabel}>{qa.label}</div>
                  <div className={styles.qaSub}>{qa.sub}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* My QR Codes */}
        <div className={styles.card}>
          <div className={styles.cardHeaderRow}>
            <div className={styles.cardTitle}>My QR Codes</div>
            <button className={styles.viewAll} onClick={() => navigate("/my-qr-codes")}>
              View All
            </button>
          </div>
          <div className={styles.qrList}>
            {myQrCodes.map((qr) => (
              <div key={qr.id} className={styles.qrRow}>
                <div className={styles.qrRowIcon} style={{ background: qr.bg }}>
                  <QrCode size={18} color={qr.iconBg} />
                </div>
                <div className={styles.qrRowInfo}>
                  <div className={styles.qrRowName}>{qr.name}</div>
                  <div className={styles.qrRowId}>{qr.id}</div>
                </div>
                {qrImage && (
                  <img src={qrImage} alt="mini qr" className={styles.qrRowMini} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className={styles.rightPanel}>

        {/* QR Summary */}
        <div className={styles.summaryCard}>
          <div className={styles.summaryTitle}>QR Summary</div>
          <div className={styles.summaryStats}>
            <div className={styles.summaryStatBadge}>
              <div className={styles.summaryStatVal}>{stats.totalQRCodes}</div>
              <div className={styles.summaryStatLbl}>Total QR</div>
            </div>
            <div className={styles.summaryStatBadge}>
              <div className={styles.summaryStatVal}>{stats.activeQRCodes}</div>
              <div className={styles.summaryStatLbl}>Active QR</div>
            </div>
            <div className={styles.summaryStatBadge}>
              <div className={styles.summaryStatVal}>{stats.totalScans}</div>
              <div className={styles.summaryStatLbl}>Total Scans</div>
            </div>
          </div>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
                />
                <Line
                  type="monotone"
                  dataKey="scans"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#2563eb" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity — badges */}
        <div className={styles.activityCard}>
          <div className={styles.actCardHeaderRow}>
            <div className={styles.actCardTitle}>Recent Activity</div>
            <button className={styles.viewAll}>View All</button>
          </div>
          <div className={styles.actBadgeList}>
            {recentActivityBadges.map((row, i) => (
              <div key={i} className={styles.actBadgeRow}>
                <span className={styles.actDate}>{row.date}</span>
                <span className={styles.actType}>{row.type}</span>
                <span className={styles.actCount}>{row.count}</span>
                <span className={`${styles.badge} ${styles.success}`}>Success</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity — table */}
        <div className={styles.activityCard}>
          <div className={styles.actCardHeaderRow}>
            <div className={styles.actCardTitle}>Recent Activity</div>
            <button className={styles.viewAll}>View All</button>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Date</th>
                <th className={styles.th}>QR Type</th>
                <th className={styles.th}>Action</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {activityTableRows.map((row, i) => (
                <tr key={i} className={styles.tr}>
                  <td className={styles.td}>{row.date}</td>
                  <td className={styles.td}>{row.type}</td>
                  <td className={styles.td}>{row.action}</td>
                  <td className={styles.td}>
                    <span className={`${styles.badge} ${styles.success}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}