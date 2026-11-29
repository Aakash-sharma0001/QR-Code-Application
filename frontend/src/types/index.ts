// ─────────────────────────────────────────────────────────
//  types/index.ts
//
//  ⚠️  FIELD NAME MAPPING — when your backend comes online,
//  adjust the field names here to match your actual API responses.
//  All API calls flow through src/services/api.ts which maps
//  these types directly.
// ─────────────────────────────────────────────────────────

// ── Auth ──────────────────────────────────────────────────
export interface CheckPhoneResponse {
  userExists: boolean;
  message?: string;
}
export interface SendOtpResponse {
  message?: string;
}
export interface VerifyOtpResponse {
  token?: string;
  userId?:number;
  message?: string;
}
export interface RegisterUserResponse {
  token?: string;   // backend may return JWT on register
  message?: string;
}

// ── QR Codes ──────────────────────────────────────────────
export type QRType = "Wallet" | "Helmet" | "Mobile Back" | "Vehicle" | "ID Card";
export type QRStatus = "Active" | "Inactive" | "Expired";
export type PrintFormat = "PDF" | "PNG" | "Sticker Format";
export type QRSize =
  | "Wallet"
  | "Sekart"
  | "Helmet Sticker"
  | "Mobile Sticker"
  | "ID Card Size"
  | "Custom Size";

export interface QRCode {
  id: string;
  name: string;
  type: QRType;
  status: QRStatus;
  createdAt: string;
  updatedAt: string;
  emergencyId: string;   // e.g. "AM-938483"
  qrDataUrl?: string;    // base64 QR image (if backend generates)
  profileId?: string;
  size?: QRSize;
  scanCount?: number;
}

export interface CreateQRPayload {
  name: string;
  type: QRType;
  size: QRSize;
  profileId?: string;
  printFormat?: PrintFormat;
}

// ── Emergency Profile ─────────────────────────────────────
export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface EmergencyProfile {
  id: string;
  fullName: string;
  bloodGroup: string;
  dateOfBirth: string;
  mobileNumber: string;

  secondaryContact?: string;
  medicalConditions?: string;
  allergies?: string;
  medications?: string;
  doctorContact?: string;
  address?: string;

  emergencyId: string;
  emergencyContacts: EmergencyContact[];
}

export interface UpdateProfilePayload {
  fullName: string;
  bloodGroup: string;
  dateOfBirth: string;
  mobileNumber: string;
  emergencyContacts: EmergencyContact[];
}

// ── Dashboard ─────────────────────────────────────────────
export interface DashboardStats {
  totalQR: number;
  activeQR: number;
  totalScans: number;
  downloads: number;
}

export interface ScanActivity {
  date: string;
  count: number;
}

export interface ActivityLog {
  date: string;
  qrType: string;
  action: string;
  status: "Success" | "Failed";
}

export interface DashboardData {
  stats: DashboardStats;
  primaryQR: QRCode | null;
  recentQRs: QRCode[];
  scanActivity: ScanActivity[];
  activityLogs: ActivityLog[];
}

// ── Public emergency scan page ────────────────────────────
export interface PublicEmergencyData {
  id: number;
  profileImageUrl?: string;
  // ✅ Mandatory
  fullName: string;
  bloodGroup: string;
  primaryContact: string;

  // ✅ Optional
  dateOfBirth?: string;
  secondaryContact?: string;

  medicalConditions?: string;
  allergies?: string;
  medications?: string;
  doctorContact?: string;

  address?: string;

  createdAt?: string;
  updatedAt?: string;

  // optional nested
  user?: {
    id: number;
    phone: string;
    name: string;
    email: string;
    city: string;
    verified?: boolean;
  };

  relationship?: {
    id: number;
    name: string;
    status?: string;
  };
}

// ── Generic API response wrapper ──────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}


export interface UserQRCode {
  qrId: number;
  profileId: number;
  relationshipName: string;
  qrType: string;
  qrImageUrl: string;
  status: string;
  qrSize: string;
  downloadCount: number;
  createdAt: string;
}
