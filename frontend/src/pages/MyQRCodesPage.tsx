import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Eye,
  Copy,
  LayoutGrid,
  List,
  Plus,
  QrCode,
  ChevronDown,
} from "lucide-react";

import { toast } from "react-toastify";

import {
  getUserQRCodesApi,
} from "../services/api";

import styles from "./MyQRCodesPage.module.css";

/* ---------------- TYPES ---------------- */

type QRItem = {
  id: string;
  profileId: number;
  name: string;
  type: string;
  emergencyId: string;
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
  qrImageUrl: string;
  downloadCount: number;
};

/* ---------------- HELPERS ---------------- */

function fmtDate(d: string) {
  const date = new Date(d);

  return `${date.getDate()} ${date.toLocaleString(
    "default",
    { month: "short" }
  )}`;
}

/* ---------------- TYPE COLORS ---------------- */

const TYPE_COLORS: Record<
  string,
  {
    bg: string;
    icon: string;
  }
> = {
  Father: {
    bg: "#DBEAFE",
    icon: "#2563EB",
  },

  Mother: {
    bg: "#EDE9FE",
    icon: "#7C3AED",
  },

  Self: {
    bg: "#DCFCE7",
    icon: "#16A34A",
  },
};

/* ---------------- COMPONENT ---------------- */

export default function MyQRCodesPage() {
  const [codes, setCodes] = useState<QRItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [view, setView] =
    useState<"table" | "grid">("table");

  const [search, setSearch] = useState("");

  const [qrTypeFilter, setQrTypeFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");
  const navigate = useNavigate();

  /* ---------------- FETCH ---------------- */

  useEffect(() => {
    const userId =
      localStorage.getItem("userId");

    if (!userId) {
      toast.error("User not found");
      return;
    }

    getUserQRCodesApi(Number(userId))
      .then((data) => {
        const mapped: QRItem[] =
          data.map((qr: any) => {

            const qrType =
              qr.qrType || "QR";

            return {

              id: String(qr.qrId),

              profileId: qr.profileId,

              name: qrType,

              type: qr.relationshipName,

              emergencyId: String(qr.qrId),

              status:
                qr.status === "ACTIVE"
                  ? "Active"
                  : "Inactive",

              createdAt: qr.createdAt,

              updatedAt: qr.createdAt,

              qrImageUrl: qr.qrImageUrl,

              downloadCount:
                qr.downloadCount,
            };
          });

        setCodes(mapped);
      })
      .catch(() =>
        toast.error(
          "Failed to load QR codes"
        )
      )
      .finally(() =>
        setLoading(false)
      );
  }, []);

  /* ---------------- FILTER ---------------- */

  const filtered = codes.filter((c) => {

  const matchesSearch =
    c.name
      .toLowerCase()
      .includes(search.toLowerCase()) ||

    c.emergencyId
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesQRType =
    qrTypeFilter === "ALL" ||
    c.name === qrTypeFilter;

  const matchesStatus =
    statusFilter === "ALL" ||
    c.status.toUpperCase() === statusFilter;

  return (
    matchesSearch &&
    matchesQRType &&
    matchesStatus
  );
});

 

  function handleCopy(text: string) {
    navigator.clipboard.writeText(
      text
    );

    toast.success("Copied!");
  }

  function handleView(qr: QRItem) {
    window.open(
      qr.qrImageUrl,
      "_blank"
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className={styles.page}>

      {/* HEADER */}

      <div className={styles.pageHeader}>

        <div>
          <h1 className={styles.heading}>
            My QR Codes
          </h1>

          <p className={styles.sub}>
            Manage all your emergency QR codes
          </p>
        </div>

        <button
          className={styles.createBtn}
          onClick={() =>
            navigate("/generate-qr")
          }
        >
          <Plus size={16} />
          Create New QR
        </button>
      </div>

      {/* TOOLBAR */}

      <div className={styles.toolbar}>

        <div className={styles.searchWrap}>
          <Search
            size={15}
            className={styles.searchIcon}
          />

          <input
            className={
              styles.searchInput
            }
            placeholder="Search QR code"
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
          />
        </div>

        {/* FILTERS */}

        <div className={styles.filters}>

          <select
              className={styles.filterBtn}
              value={qrTypeFilter}
              onChange={(e) =>
                setQrTypeFilter(e.target.value)
              }
            >
              <option value="ALL">
                QR Type
              </option>

              <option value="Wallet QR">
                Wallet QR
              </option>

              <option value="Helmet QR">
                Helmet QR
              </option>

              <option value="Sticker QR">
                Sticker QR
              </option>

              <option value="ID Card QR">
                ID Card QR
              </option>
            </select>

          <select
            className={styles.filterBtn}
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="ALL">
              Status
            </option>

            <option value="ACTIVE">
              Active
            </option>

            <option value="INACTIVE">
              Inactive
            </option>
          </select>
        </div>

        {/* VIEW TOGGLE */}

        <div className={styles.viewWrap}>

          <button
            className={`${styles.viewBtn} ${
              view === "table"
                ? styles.activeView
                : ""
            }`}
            onClick={() =>
              setView("table")
            }
          >
            <List size={16} />
          </button>

          <button
            className={`${styles.viewBtn} ${
              view === "grid"
                ? styles.activeView
                : ""
            }`}
            onClick={() =>
              setView("grid")
            }
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {/* TABLE VIEW */}

      {view === "table" && (

        <div className={styles.tableCard}>
                <div className={styles.tableScroll}>
          <table className={styles.table}>

            <thead>

              <tr>

                <th></th>

                <th>QR Name</th>

                <th>Created Date</th>

                <th>Last Updated</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan={6}
                    className={
                      styles.loading
                    }
                  >
                    Loading...
                  </td>
                </tr>

              ) : filtered.length === 0 ? (

                <tr>
                  <td
                    colSpan={6}
                    className={
                      styles.loading
                    }
                  >
                    No QR Codes Found
                  </td>
                </tr>

              ) : (

                filtered.map((qr) => {

                  const color =
                    TYPE_COLORS[
                      qr.type
                    ] || {
                      bg: "#F3F4F6",
                      icon: "#6B7280",
                    };

                  return (

                    <tr
                      key={qr.id}
                      className={styles.row}
                    >

                      <td>
                        <input
                          type="checkbox"
                        />
                      </td>

                      {/* QR INFO */}

                      <td>

                        <div
                          className={
                            styles.qrInfo
                          }
                        >

                          <div
                            className={
                              styles.qrIcon
                            }
                            style={{
                              background:
                                color.bg,
                            }}
                          >

                            <QrCode
                              size={18}
                              color={
                                color.icon
                              }
                            />
                          </div>

                          <div>

                            <div
                              className={
                                styles.qrName
                              }
                            >
                              {qr.name}
                            </div>

                            <div
                              className={
                                styles.qrType
                              }
                            >
                              {qr.type}
                            </div>

                          </div>

                        </div>

                      </td>

                      <td>
                        {fmtDate(
                          qr.createdAt
                        )}
                      </td>

                      <td>
                        {fmtDate(
                          qr.updatedAt
                        )}
                      </td>

                      <td>

                        <span
                          className={`${styles.statusBadge} ${
                            qr.status ===
                            "Active"
                              ? styles.active
                              : styles.inactive
                          }`}
                        >
                          {qr.status}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div
                          className={
                            styles.actions
                          }
                        >

                          <button
                            className={
                              styles.iconBtn
                            }
                            onClick={() =>
                              handleView(
                                qr
                              )
                            }
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            className={
                              styles.iconBtn
                            }
                            onClick={() =>
                              handleCopy(
                                qr.emergencyId
                              )
                            }
                          >
                            <Copy size={15} />
                          

                           
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>
        </div>
      )}

      {/* GRID VIEW */}

      {view === "grid" && (

        <div className={styles.gridWrap}>

          {filtered.map((qr) => (

            <div
              key={qr.id}
              className={styles.gridCard}
            >

              <img
                src={qr.qrImageUrl}
                alt={qr.name}
                className={
                  styles.gridImage
                }
              />

              <div
                className={
                  styles.gridName
                }
              >
                {qr.name}
              </div>

              <div
                className={styles.gridId}
              >
                #{qr.emergencyId}
              </div>

              <button
                className={
                  styles.gridBtn
                }
                onClick={() =>
                  handleView(qr)
                }
              >
                View QR
              </button>

            </div>
          ))}

        </div>
      )}
    </div>
  );
}