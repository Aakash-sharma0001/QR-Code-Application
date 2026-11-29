import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Download, Printer, Share2 } from "lucide-react";
import api from "../services/api";
import {
getQrTypesApi,
getUserProfilesApi,
generateQrApi,
downloadQRCode,
} from "../services/api";

import styles from "./GenerateQRPage.module.css";

export default function GenerateQRPage() {

// 🔹 Backend QR Types (Wallet, Helmet, etc.)
const [qrTypes, setQrTypes] = useState<any[]>([]);
const [qrTypeId, setQrTypeId] = useState<number | null>(null);

const [profiles, setProfiles] = useState<any[]>([]);
const [selectedProfile, setSelectedProfile] = useState<number | null>(null);

const [qrImage, setQrImage] = useState("");

const [qrDownloadUrl, setQrDownloadUrl] =
  useState("");
const [generating, setGenerating] = useState(false);

// 🔹 Auto QR Size Mapping
const getQrSize = (
  qrTypeName: string
) => {

  const type =
    qrTypeName.toLowerCase();

  if (
    type.includes("wallet") ||
    type.includes("id")
  ) {
    return "SMALL";
  }

  if (
    type.includes("helmet")
  ) {
    return "MEDIUM";
  }

  return "LARGE";
};

// 🔹 Size mapping
// 🔹 Print Size Mapping
const getPixelSize = (
  qrSize: string
) => {

  switch (qrSize) {

    case "SMALL":
      return 240;

    case "MEDIUM":
      return 320;

    case "LARGE":
      return 380;

    default:
      return 320;
  }
};

// 🔹 Load QR Types
useEffect(() => {
getQrTypesApi().then(setQrTypes);
}, []);

// 🔹 Load Profiles
useEffect(() => {
  const userId = localStorage.getItem("userId");

  if (userId) {
    getUserProfilesApi(Number(userId)).then((data) => {
      const profilesData = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
     const activeProfiles =
  profilesData.filter(
    (p: any) => p.status === "ACTIVE"
  );

setProfiles(activeProfiles);

if (activeProfiles.length > 0) {

  const defaultProfileId =
    activeProfiles[0].id;

  setSelectedProfile(defaultProfileId);

  localStorage.setItem(
    "profileId",
    defaultProfileId.toString()
  );
}
  });
    }
}, []);
       
// 🔹 GENERATE QR
const handleGenerate = async () => {
if (!selectedProfile || !qrTypeId) {
toast.error("Select profile and QR type");
return;
}


setGenerating(true);
console.log("Generating QR for profile:", selectedProfile);
try {
  // 🔥 Find selected QR type
const selectedQrType =
  qrTypes.find(
    (q) => q.id === qrTypeId
  );

// 🔥 Auto determine QR size
const qrSize = getQrSize(
  selectedQrType?.name || ""
);

console.log(
  "QR SIZE:",
  qrSize
);

const res = await generateQrApi({
  profileId: selectedProfile,
  qrTypeId: qrTypeId,
  qrSize: qrSize,
});

  const qrUrl = res.qrImageUrl || res.qrImage;

  if (!qrUrl) throw new Error("QR image not received");

// 🔥 Fetch image using authenticated request
const imageResponse = await api.get(
  qrUrl.replace(
    "https://fredericka-unliquid-suzanna.ngrok-free.dev",
    ""
  ),
  {
    responseType: "blob",
  }
);

// 🔥 Create local blob URL
const blobUrl =
  URL.createObjectURL(
    imageResponse.data
  );

setQrImage(blobUrl);

// 🔥 store original backend URL separately
setQrDownloadUrl(qrUrl);

localStorage.setItem(
  "qrImage",
  blobUrl
);
  toast.success("QR Generated!");
} catch (err) {
  console.error(err);
  toast.error("Failed to generate QR");
} finally {
  setGenerating(false);
}


};

// 🔽 DOWNLOAD
const handleDownload = async () => {
  try {
    if (!qrImage) {
      toast.error("Generate QR first");
      return;
    }

    // 🔥 Extract QR ID from URL
    const qrId =
  qrDownloadUrl
    .split("/api/qr/image/")[1]
    ?.split("?")[0];

    if (!qrId) {
      toast.error("Invalid QR");
      return;
    }

    await downloadQRCode(qrId);

    toast.success("Download successful");
  } catch (err) {
    console.error(err);
    toast.error("Download failed");
  }
};

// 🖨 PRINT
const handlePrint = () => {
if (!qrImage) return toast.error("Generate QR first");


// 🔥 Find selected QR type
const selectedQrType =
  qrTypes.find(
    (q) => q.id === qrTypeId
  );

// 🔥 Auto determine QR size
const qrSize = getQrSize(
  selectedQrType?.name || ""
);

const size = getPixelSize(
  qrSize
);
const printWindow = window.open("", "_blank");

if (!printWindow) return toast.error("Popup blocked");

printWindow.document.write(`
  <html>
    <body style="margin:0;display:flex;justify-content:center;align-items:center;height:100vh;">
      <img src="${qrImage}" style="width:${size}px;height:${size}px;" />
    </body>
  </html>
`);

printWindow.document.close();
printWindow.focus();
printWindow.onload = () => printWindow.print();


};

// 🔗 SHARE
const handleShare = async () => {
if (!qrImage) return toast.error("Generate QR first");


try {
  await navigator.share({
    title: "QR Code",
    text: "Here is my QR Code",
    url: qrImage,
  });
} catch {
  handleDownload();
}


};

return ( <div className={styles.page}> <div className={styles.pageHeader}> <h1 className={styles.heading}>Generate QR Code</h1> <p className={styles.sub}>
Create a new emergency QR identity </p> </div>


  <div className={styles.layout}>
    <div className={styles.configCard}>

      {/* ✅ QR TYPE */}
      <div className={styles.field}>
        <label className={styles.label}>QR Type</label>
        <select
          className={styles.select}
          value={qrTypeId ?? ""}
          onChange={(e) => setQrTypeId(Number(e.target.value))}
        >
          <option value="">Select QR Type</option>
          {qrTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      

      {/* PROFILE */}
      <div className={styles.field}>
        <label className={styles.label}>Profile</label>
        <select
          className={styles.select}
          value={selectedProfile ?? ""}
          onChange={(e) => {
          const id = Number(e.target.value);

          setSelectedProfile(id);

          // ✅ store selected profile
          localStorage.setItem("profileId", id.toString());

          console.log("Selected profile:", id);
        }}
        >
          <option value="">Select Profile</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.fullName || p.name}
            </option>
          ))}
        </select>
      </div>

      {/* BUTTONS */}
      <div className={styles.bottomActions}>
        <button
          className={styles.btnGenerate}
          onClick={handleGenerate}
          disabled={generating}
        >
          {generating ? "Generating..." : "Generate QR"}
        </button>

        <button
          className={styles.btnGhost}
          onClick={handleDownload}
          disabled={!qrImage}
        >
          <Download size={16} /> Download
        </button>

        <button
          className={styles.btnGhost}
          onClick={handlePrint}
          disabled={!qrImage}
        >
          <Printer size={16} /> Print
        </button>

        <button
          className={styles.btnGhost}
          onClick={handleShare}
          disabled={!qrImage}
        >
          <Share2 size={16} /> Share
        </button>
      </div>
    </div>

    {/* PREVIEW */}
    <div className={styles.previewCard}>
      <div className={styles.sectionTitle}>QR Preview</div>

      <div className={styles.previewBox}>
        {qrImage ? (
         <img
            src={qrImage}
            alt="QR Code"
            className={styles.qrImage}
            onError={() => {
              console.log(
                "FAILED IMAGE:",
                qrImage
              );
            }}
          /> 
        ) : (
          <p> Generate QR for the selected emergency profile</p>
        )}
      </div>
    </div>
  </div>
</div>


);
}
