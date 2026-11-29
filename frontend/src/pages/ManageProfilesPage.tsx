import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Search,
  Edit2,
  Power,
  Trash2,
  LayoutGrid,
  List,
  User,
  ChevronDown,
} from "lucide-react";

import { toast } from "react-toastify";

import {
  getUserProfilesApi,
  updateProfileStatusApi,
  deleteProfileApi,
} from "../services/api";

import styles from "./ManageProfilesPage.module.css";

/* ---------------- TYPES ---------------- */

type ProfileItem = {
  id: number;
  fullName: string;
  relationship: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- HELPERS ---------------- */

function fmtDate(d?: string) {

  if (!d) return "—";

  const date = new Date(d);

  if (isNaN(date.getTime())) {
    return "—";
  }

  return `${date.getDate()} ${date.toLocaleString(
    "default",
    { month: "short" }
  )}`;
}

/* ---------------- COLORS ---------------- */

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

  Child: {
    bg: "#FEF3C7",
    icon: "#D97706",
  },

  Wife: {
    bg: "#FCE7F3",
    icon: "#DB2777",
  },
};

/* ---------------- COMPONENT ---------------- */

export default function ManageProfilesPage() {

  const [profiles, setProfiles] =
    useState<ProfileItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [view, setView] =
    useState<"table" | "grid">("table");

  const [search, setSearch] =
    useState("");

  const [relationshipFilter, setRelationshipFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const navigate = useNavigate();

  /* ---------------- FETCH ---------------- */

  useEffect(() => {
    loadProfiles();
  }, []);

  async function loadProfiles() {

    try {

      const userId =
        Number(
          localStorage.getItem("userId")
        );

      const data =
        await getUserProfilesApi(
          userId
        );

      const mapped: ProfileItem[] =
  data
    .filter(
      (p: any) => p.status === "ACTIVE"
    )
    .map((p: any) => ({

          id: p.id,

         fullName:
          p.fullName ||
          p.name ||
          "Unknown", 

          relationship:
            p.relationship?.name ||
            p.relationship ||
            (
              p.name?.match(/\((.*?)\)/)?.[1]
            ) ||
            "Profile",

          status:
            p.status === "ACTIVE"
              ? "Active"
              : "Inactive",

          createdAt: p.createdAt,

          updatedAt: p.updatedAt,
        }));

      setProfiles(mapped);

    } catch {

      toast.error(
        "Failed to load profiles"
      );

    } finally {

      setLoading(false);
    }
  }

  /* ---------------- FILTER ---------------- */
const filtered = profiles.filter((p) => {

  const matchesSearch =
    (p.fullName || "")
      .toLowerCase()
      .includes(search.toLowerCase()) ||

    (p.relationship || "")
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesRelationship =
    relationshipFilter === "ALL" ||
    p.relationship === relationshipFilter;

  const matchesStatus =
    statusFilter === "ALL" ||
    p.status.toUpperCase() === statusFilter;

  return (
    matchesSearch &&
    matchesRelationship &&
    matchesStatus
  );
});

 async function handleStatusToggle(
  profileId: number,
  currentStatus: string
) {

  try {

    const newStatus =
      currentStatus === "Active"
        ? "INACTIVE"
        : "ACTIVE";

    await updateProfileStatusApi(
      profileId,
      newStatus
    );

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId
          ? {
              ...p,
              status:
                newStatus === "ACTIVE"
                  ? "Active"
                  : "Inactive",
            }
          : p
      )
    );

    toast.success(
      `Profile ${
        newStatus === "ACTIVE"
          ? "activated"
          : "deactivated"
      }`
    );

  } catch {

    toast.error(
      "Status update failed"
    );
  }
}

async function handleDelete(
  profileId: number
) {

  const confirmed =
    window.confirm(
      "Are you sure you want to delete this profile?"
    );

  if (!confirmed) return;

  try {

    await deleteProfileApi(
      profileId
    );

    setProfiles((prev) =>
      prev.filter(
        (p) => p.id !== profileId
      )
    );

    toast.success(
      "Profile deleted successfully"
    );

  } catch {

    toast.error(
      "Delete failed"
    );
  }
}

  /* ---------------- UI ---------------- */

  return (

    <div className={styles.page}>

      {/* HEADER */}

      <div className={styles.pageHeader}>

        <div>

          <h1 className={styles.heading}>
            Manage Profiles
          </h1>

          <p className={styles.sub}>
            Manage all emergency profiles
          </p>

        </div>

      </div>

      {/* TOOLBAR */}

      <div className={styles.toolbar}>

        <div className={styles.searchWrap}>

          <Search
            size={15}
            className={styles.searchIcon}
          />

          <input
            className={styles.searchInput}
            placeholder="Search profile"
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
              value={relationshipFilter}
              onChange={(e) =>
                setRelationshipFilter(e.target.value)
              }
            >
              <option value="ALL">
                Relationship
              </option>

              <option value="Father">
                Father
              </option>

              <option value="Mother">
                Mother
              </option>

              <option value="Self">
                Self
              </option>

              <option value="Child">
                Child
              </option>

              <option value="Wife">
                Wife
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

                <th>Profile Name</th>

                <th>Created Date</th>

                <th>Updated Date</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                <tr>

                  <td
                    colSpan={6}
                    className={styles.loading}
                  >
                    Loading...
                  </td>

                </tr>

              ) : filtered.length === 0 ? (

                <tr>

                  <td
                    colSpan={6}
                    className={styles.loading}
                  >
                    No Profiles Found
                  </td>

                </tr>

              ) : (

                filtered.map((profile) => {

                  const color =
                    TYPE_COLORS[
                      profile.relationship
                    ] || {
                      bg: "#F3F4F6",
                      icon: "#6B7280",
                    };

                  return (

                    <tr
                      key={profile.id}
                      className={styles.row}
                    >

                      <td>
                        <input type="checkbox" />
                      </td>

                      {/* PROFILE INFO */}

                      <td>

                        <div className={styles.qrInfo}>

                          <div
                            className={styles.qrIcon}
                            style={{
                              background: color.bg,
                            }}
                          >

                            <User
                              size={18}
                              color={color.icon}
                            />

                          </div>

                          <div>

                            <div className={styles.qrName}>
                              {profile.fullName}
                            </div>

                            <div className={styles.qrType}>
                              {profile.relationship}
                            </div>

                          </div>

                        </div>

                      </td>

                      <td>
                        {fmtDate(profile.createdAt)}
                      </td>

                      <td>
                        {fmtDate(profile.updatedAt)}
                      </td>

                      <td>

                        <span
                          className={`${styles.statusBadge} ${
                            profile.status === "Active"
                              ? styles.active
                              : styles.inactive
                          }`}
                        >
                          {profile.status}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className={styles.actions}>

                          <button
                            className={styles.iconBtn}
                            onClick={() =>
                              navigate(
                                `/profile?profileId=${profile.id}`
                              )
                            }
                          >
                            <Edit2 size={15} />
                          </button>

                          <button
                            className={styles.iconBtn}
                            title={
                              profile.status === "Active"
                                ? "Deactivate Profile"
                                : "Activate Profile"
                            }
                            onClick={() =>
                              handleStatusToggle(
                                profile.id,
                                profile.status
                              )
                            }
                          >
                            <Power size={15} />
                            </button>
                            <button
                                className={styles.iconBtn}
                                title="Delete Profile"
                                onClick={() =>
                                  handleDelete(profile.id)
                                }
                              >
                                <Trash2 size={15} />
                              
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

          {filtered.map((profile) => (

            <div
              key={profile.id}
              className={styles.gridCard}
            >

              <div className={styles.gridAvatar}>

                <User size={42} />

              </div>

              <div className={styles.gridName}>
                {profile.fullName}
              </div>

              <div className={styles.gridId}>
                {profile.relationship}
              </div>

              <div className={styles.gridActions}>

                <button
                  className={styles.gridBtn}
                  onClick={() =>
                    navigate(
                      `/profile?profileId=${profile.id}`
                    )
                  }
                >
                  Edit
                </button>

                <button
                  className={styles.gridDelete}
                  onClick={() =>
                      handleStatusToggle(
                        profile.id,
                        profile.status
                      )
                    }
                >
                {profile.status === "Active"
                  ? "Deactivate"
                  : "Activate"}
                </button>

                <button
                  className={styles.gridDelete}
                  onClick={() =>
                    handleDelete(profile.id)
                  }
                >
                  Delete
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}