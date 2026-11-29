import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Save ,Trash2} from "lucide-react";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";

import {
  createProfileApi,
  getRelationshipsApi,
  uploadProfileImageApi,
  getProfileByIdApi,
  updateProfileApi
} from "../services/api";

import { decodeToken } from "../utils/auth";

import type { EmergencyContact, EmergencyProfile } from "../types";
import styles from "./EmergencyProfilePage.module.css";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

const EMPTY_CONTACT = (): EmergencyContact => ({
  name: "",
  phone: "",
  relation: ""
});

const EMPTY_PROFILE: EmergencyProfile = {
  id: "",
  fullName: "",
  bloodGroup: "O+",
  dateOfBirth: "",
  mobileNumber: "",
  secondaryContact: "",
  medicalConditions: "",
  allergies: "",
  medications: "",
  doctorContact: "",
  address: "",
  emergencyId: "—",
  emergencyContacts: [EMPTY_CONTACT()],
};

export default function EmergencyProfilePage() {
  const [profile, setProfile] = useState<EmergencyProfile>(EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState("");
  const [relationships, setRelationships] = useState<any[]>([]);
  const [relationshipId, setRelationshipId] = useState<number | null>(null);
  const [searchParams] =
  useSearchParams();

  const profileId =
  searchParams.get("profileId");
  const navigate = useNavigate();
  useEffect(() => {

  if (!profileId) return;

  getProfileByIdApi(Number(profileId))
    .then((data) => {

      console.log("PROFILE DATA:", data);

      const profileData =
        data?.data || data;

      setProfile({

        id:
          String(profileData.id || ""),

        fullName:
          profileData.fullName || "",

        bloodGroup:
          profileData.bloodGroup || "O+",

        dateOfBirth:
          profileData.dateOfBirth || "",

        mobileNumber:
          profileData.primaryContact || "",

        secondaryContact:
          profileData.secondaryContact || "",

        medicalConditions:
          profileData.medicalConditions || "",

        allergies:
          profileData.allergies || "",

        medications:
          profileData.medications || "",

        doctorContact:
          profileData.doctorContact || "",

        address:
          profileData.address || "",

        emergencyId:
          profileData.emergencyId || "—",

        emergencyContacts: [
  {
    name:
      profileData.emergencyContactName1 || "",
    phone:
      profileData.emergencyContactPhone1 || "",
    relation: "",
  },

  ...(profileData.emergencyContactName2 ||
  profileData.emergencyContactPhone2
    ? [{
        name:
          profileData.emergencyContactName2 || "",
        phone:
          profileData.emergencyContactPhone2 || "",
        relation: "",
      }]
    : []),

  ...(profileData.emergencyContactName3 ||
  profileData.emergencyContactPhone3
    ? [{
        name:
          profileData.emergencyContactName3 || "",
        phone:
          profileData.emergencyContactPhone3 || "",
        relation: "",
      }]
    : []),
],
      });

      setRelationshipId(
        profileData.relationshipId || profileData.relationship?.id ||null
      );

      const imageUrl =
  profileData.profileImageUrl ||
  "";

if (imageUrl) {
  setPreviewImage(imageUrl);
}
    })

    .catch((err) => {

      console.error(err);

      toast.error(
        "Failed to load profile"
      );
    });

}, [profileId]);

  // 🔥 LOAD RELATIONSHIPS
  useEffect(() => {
    getRelationshipsApi()
      .then((res) => {
        if (Array.isArray(res)) setRelationships(res);
        else if (res?.data) setRelationships(res.data);
        else setRelationships([]);
      })
      .catch(() => {
        toast.error("Failed to load relationships");
        setRelationships([]);
      });
  }, []);

  function setField<K extends keyof EmergencyProfile>(
    key: K,
    val: EmergencyProfile[K]
  ) {
    setProfile((prev) => ({ ...prev, [key]: val }));
  }

  function setContact(idx: number, key: keyof EmergencyContact, val: string) {
    setProfile((prev) => {
      const contacts = [...prev.emergencyContacts];
      contacts[idx] = { ...contacts[idx], [key]: val };
      return { ...prev, emergencyContacts: contacts };
    });
  }

  function addContact() {

  const count = profile.emergencyContacts.length;

  if (count === 2) {
    toast.warning(
      "You are adding more than the recommended 2 emergency contacts"
    );
  }

  if (count >= 3) {
    toast.error("Maximum 3 emergency contacts allowed");
    return;
  }

  setProfile((prev) => ({
    ...prev,
    emergencyContacts: [
      ...prev.emergencyContacts,
      EMPTY_CONTACT(),
    ],
  }));
}

function removeContact(idx: number) {

  // prevent deleting first mandatory contact
  if (idx === 0) return;

  setProfile((prev) => ({
    ...prev,
    emergencyContacts:
      prev.emergencyContacts.filter(
        (_, i) => i !== idx
      ),
  }));
}

  const handleImageUpload = (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  // ✅ TYPE VALIDATION
  if (!file.type.startsWith("image/")) {
    toast.error("Only image files are allowed");
    return;
  }

  // ✅ SIZE VALIDATION (2MB)
  const maxSize = 2 * 1024 * 1024;

  if (file.size > maxSize) {
    const sizeInMB = (
      file.size /
      (1024 * 1024)
    ).toFixed(2);

    toast.error(
      `Image is ${sizeInMB}MB. Max allowed size is 2MB`
    );

    return;
  }

  setProfileImage(file);

  // ✅ Preview image
  const previewUrl = URL.createObjectURL(file);

  setPreviewImage(previewUrl);
};

  // 🔥 FINAL FIXED SAVE FUNCTION
  async function handleSave() {
    if (!profile.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (!profile.mobileNumber.trim()) {
      toast.error("Phone number is required");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(profile.mobileNumber)) {
  toast.error(
    "Mobile number must start with 6-9 and be 10 digits"
  );
  return;
}

if (/^(\d)\1{9}$/.test(profile.mobileNumber)) {
  toast.error(
    "Invalid repeated mobile number"
  );
  return;
}

if (
  profile.doctorContact &&
  profile.doctorContact.trim() !== ""
) {

  const doctorPhone =
    profile.doctorContact.trim();

  if (!/^[6-9]\d{9}$/.test(doctorPhone)) {
    toast.error(
      "Doctor contact must start with 6-9 and be 10 digits"
    );
    return;
  }

  if (/^(\d)\1{9}$/.test(doctorPhone)) {
    toast.error(
      "Invalid repeated doctor contact number"
    );
    return;
  }
}

    if (!relationshipId) {
      toast.error("Select relationship");
      return;
    }

    // ✅ GET USER FROM TOKEN

    const userId = Number(localStorage.getItem("userId"));

    console.log("FINAL USER ID:", userId);

    // ✅ VALIDATION
    if (!userId || isNaN(userId)) {
      toast.error("User not logged in");
      return;
    }
    for (const contact of profile.emergencyContacts) {

      if (!contact.name.trim()) {
        toast.error("Emergency contact name is required");
        return;
      }

      if (!contact.phone.trim()) {
        toast.error("Emergency contact number is required");
        return;
      }

      if (!/^\d{10}$/.test(contact.phone)) {
        toast.error("Emergency contact number must be 10 digits");
        return;
      }
      if (/^(\d)\1{9}$/.test(contact.phone)) {
  toast.error(
    "Invalid repeated emergency contact number"
  );
  return;
    }
  }
    setSaving(true);

    try {
      const payload = {

        userId,
        relationshipId,

        fullName: profile.fullName.trim(),
        bloodGroup: profile.bloodGroup || "O+",
        primaryContact: profile.mobileNumber.trim(),
        secondaryContact: profile.secondaryContact?.trim() || "N/A",
        medicalConditions: profile.medicalConditions?.trim() || "N/A",
        allergies: profile.allergies?.trim() || "N/A",
        medications: profile.medications?.trim() || "N/A",
        doctorContact: profile.doctorContact?.trim() || null,
        address: profile.address?.trim() || "N/A",

        dateOfBirth: profile.dateOfBirth || "2000-01-01",

        emergencyContactName1:
          profile.emergencyContacts[0]?.name?.trim() || "",

        emergencyContactPhone1:
          profile.emergencyContacts[0]?.phone?.trim() || "",

        emergencyContactName2:
  profile.emergencyContacts[1]?.name?.trim() || null,

emergencyContactPhone2:
  profile.emergencyContacts[1]?.phone?.trim() || null,

emergencyContactName3:
  profile.emergencyContacts[2]?.name?.trim() || null,

emergencyContactPhone3:
  profile.emergencyContacts[2]?.phone?.trim() || null,
      };

      console.log("PAYLOAD:", payload);

      let res;

if (profileId) {

  res = await updateProfileApi(
    Number(profileId),
    payload
  );

} else {

  res = await createProfileApi(
    payload
  );
}

  const savedProfileId =
  res?.profileId || res?.data?.id;

if (savedProfileId) {
   localStorage.setItem(
     "profileId",
     String(savedProfileId)
   );
}

if (profileImage && savedProfileId) {

  await uploadProfileImageApi(
    savedProfileId,
    profileImage
  );

}   

    toast.success(
  profileId
    ? "Profile updated successfully!"
    : "Profile created successfully!"
);
navigate("/my-qr-codes");
    } catch (err) {
      console.error("PROFILE ERROR:", err);
     if (
  (err as any)?.response?.status === 409
) {
  toast.error(
    "Profile already exists with this primary contact"
  );
} else {
  toast.error(
    profileId
      ? "Failed to update profile"
      : "Failed to create profile"
  );
}
    } finally {
      setSaving(false);
    }
  }

  const contacts = profile.emergencyContacts;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.heading}>Emergency Profile</h1>
          <p className={styles.sub}>
            Manage emergency information linked to your QR identity.
          </p>
        </div>

        
      </div>

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Personal Information</div>

            <div className={styles.fieldsGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Full Name *</label>
                <input
                  className={styles.input}
                  value={profile.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Mobile Number *</label>
                <input
                  className={styles.input}
                  value={profile.mobileNumber}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    setField("mobileNumber", value.slice(0, 10));
                  }}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Relationship *</label>
                <select
                  className={styles.select}
                  value={relationshipId || ""}
                  onChange={(e) => setRelationshipId(Number(e.target.value))}
                >
                  <option value="">Select Relationship</option>
                  {relationships.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Blood Group</label>
                <select
                  className={styles.select}
                  value={profile.bloodGroup}
                  onChange={(e) => setField("bloodGroup", e.target.value)}
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Date of Birth</label>
                <input
                  type="date"
                  className={styles.input}
                  value={profile.dateOfBirth || ""}
                  onChange={(e) => setField("dateOfBirth", e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Profile Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  className={styles.input}
                  onChange={handleImageUpload}
                />

           {previewImage && (
  <div
    style={{
      marginTop: "12px",
      display: "flex",
      justifyContent: "center",
    }}
  >
    <img
      src={previewImage}
      alt="Profile"
      style={{
        width: "100px",
        height: "100px",
        borderRadius: "50%",
        objectFit: "cover",
        border: "1px solid #ddd",
        display: "block",
      }}
      onError={(e) => {

        console.log(
          "Image failed:",
          previewImage
        );

        e.currentTarget.style.display =
          "none";
      }}
    />
  </div>
)}   
    
            </div>

              <div className={styles.field}>
                <label className={styles.label}>Address</label>
                <input
                  className={styles.input}
                  value={profile.address || ""}
                  onChange={(e) => setField("address", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Medical Information Card */}
          <div className={styles.card}>
            <div className={styles.cardTitle}>Medical Information</div>

            <div className={styles.fieldsGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Medical Conditions</label>
                <input
                  className={styles.input}
                  value={profile.medicalConditions || ""}
                  placeholder="e.g. Diabetes, Hypertension"
                  onChange={(e) => setField("medicalConditions", e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Allergies</label>
                <input
                  className={styles.input}
                  value={profile.allergies || ""}
                  placeholder="e.g. Penicillin, Peanuts"
                  onChange={(e) => setField("allergies", e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Current Medications</label>
                <input
                  className={styles.input}
                  value={profile.medications || ""}
                  placeholder="e.g. Metformin 500mg"
                  onChange={(e) => setField("medications", e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Doctor Contact</label>
                <input
  className={styles.input}
  value={profile.doctorContact || ""}
  inputMode="numeric"
  maxLength={10}
  placeholder="Enter 10-digit doctor contact"
  onChange={(e) => {

    // allow only digits
    const value =
      e.target.value.replace(/\D/g, "");

    // restrict to 10 digits
    setField(
      "doctorContact",
      value.slice(0, 10)
    );
  }}
/>
              </div>
            </div>
          </div>

          {contacts.map((contact, idx) => (
            <div key={idx} className={styles.card}>
              <div className={styles.contactHeader}>

  <div className={styles.cardTitle}>
    Emergency Contact {idx + 1}
    {idx === 0 ? "*" : ""}
  </div>

  {idx !== 0 && (
    <button
      type="button"
      onClick={() => removeContact(idx)}
      className={styles.deleteBtn}
    >
      <Trash2 size={16} />
    </button>
  )}
</div>

              <input
                className={styles.input}
                value={contact.name}
                onChange={(e) => setContact(idx, "name", e.target.value)}
                placeholder="Contact name"
              />

              <input
                className={styles.input}
                value={contact.phone}
                inputMode="numeric"
                maxLength={10}
                placeholder="Phone"
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setContact(idx, "phone", value.slice(0, 10));
                }}
              />
            </div>
          ))}

         <button
  className={styles.addContactBtn}
  onClick={addContact}
>
  <Plus size={14} />
  Add Emergency Contact
</button>

<button
  className={styles.btnSaveBottom}
  onClick={handleSave}
  disabled={saving}
>
  <Save size={14} />

  {saving
    ? "Saving..."
    : profileId
    ? "Save Changes"
    : "Save"}
</button>
        </div>

        <div className={styles.rightCol}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Next Step</div>

            <button
              className={styles.btnGenerateNew}
              onClick={() => navigate("/generate-qr")}
            >
              Generate QR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}