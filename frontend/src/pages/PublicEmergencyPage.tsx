import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { scanQrApi } from "../services/api";
import type { PublicEmergencyData } from "../types";
import styles from "./PublicEmergencyPage.module.css";

export default function PublicEmergencyPage() {
  const { uuid } = useParams<{ uuid: string }>();

  const [data, setData] = useState<PublicEmergencyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uuid) {
      setError("Invalid QR code");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await scanQrApi(uuid);

        console.log("QR API Response:", res);
        console.log(
  "PROFILE IMAGE URL:",
  res.profileImageUrl
);
        // ✅ backend returns direct JSON
        if (res && Object.keys(res).length > 0) {
          setData(res);
        } else {
          setError("Emergency profile not found");
        }
      } catch (err) {
        console.error("Scan API error:", err);
        setError("Could not load emergency profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [uuid]);

  // 🔄 LOADING
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.spinner} />
          <p className={styles.loadingText}>Loading emergency info…</p>
        </div>
      </div>
    );
  }

  // ❌ ERROR
  if (!data) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.errorIcon}>⚠️</div>
          <h2 className={styles.errorTitle}>Profile Not Found</h2>
          <p className={styles.errorText}>
            {error || "This QR code does not link to a valid emergency profile."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 🚨 Banner */}
      <div className={styles.banner}>
        <span className={styles.bannerIcon}>🚨</span>
        EMERGENCY INFORMATION
      </div>

      <div className={styles.card}>
        {/* 👤 Header */}
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            <img
  src={
    data.profileImageUrl ||
    "https://via.placeholder.com/72"
  }
  alt="Profile"
  width={72}
  height={72}
  style={{
    borderRadius: "50%",
    objectFit: "cover",
  }}
/>
          </div>
          <div>
            <h1 className={styles.name}>
              {data.fullName || "Unknown"}
            </h1>
            <div className={styles.emergencyId}>
              Profile ID: {data.id || "N/A"}
            </div>
          </div>
        </div>

        {/* 🩸 Vital Info */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Vital Information</div>

          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <div className={styles.infoLabel}>Blood Group</div>
              <div className={`${styles.infoValue} ${styles.bloodGroup}`}>
                {data.bloodGroup || "N/A"}
              </div>
            </div>

            {data.dateOfBirth && (
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>Date of Birth</div>
                <div className={styles.infoValue}>
                  {data.dateOfBirth}
                </div>
              </div>
            )}

            {data.primaryContact && (
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>Primary Contact</div>
                <div className={styles.infoValue}>
                  <a
                    href={`tel:${data.primaryContact}`}
                    className={styles.callLink}
                  >
                    {data.primaryContact}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 🏥 Additional Info */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Medical Information</div>

          <div className={styles.infoGrid}>
            {data.medicalConditions && (
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>Conditions</div>
                <div className={styles.infoValue}>
                  {data.medicalConditions}
                </div>
              </div>
            )}

            {data.allergies && (
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>Allergies</div>
                <div className={styles.infoValue}>
                  {data.allergies}
                </div>
              </div>
            )}

            {data.medications && (
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>Medications</div>
                <div className={styles.infoValue}>
                  {data.medications}
                </div>
              </div>
            )}
          </div>
        </div>

        
      </div>
    </div>
  );
}