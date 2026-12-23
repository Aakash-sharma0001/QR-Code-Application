import axios from "axios";
import { getToken, removeToken } from "../utils/auth";
import type {
CheckPhoneResponse,
SendOtpResponse,
VerifyOtpResponse,
RegisterUserResponse,
QRCode,
EmergencyProfile,
UpdateProfilePayload,
PublicEmergencyData,
ApiResponse,
} from "../types";

const BASE_URL = "https://qr-code-application-production.up.railway.app";

const api = axios.create({
baseURL: BASE_URL,
timeout: 30000,
headers: {
"Content-Type": "application/json",
"ngrok-skip-browser-warning": "true",
},
});

api.interceptors.request.use((config) => {
const token = getToken();
if (token) {
config.headers.Authorization = `Bearer ${token}`;
}
return config;
});

api.interceptors.response.use(
(response) => response,
(error) => {
if (error.response?.status === 401) {
removeToken();
window.location.href = "/";
}
return Promise.reject(error);
}
);

// AUTH APIs
export const checkPhoneApi = (phone: string): Promise<CheckPhoneResponse> =>
api.post("/api/otp/check-phone", { phone }).then((r) => r.data);

export const sendOtpApi = (phone: string): Promise<SendOtpResponse> =>
api.post("/api/otp/send", { phone }).then((r) => r.data);

export const resendOtpApi = (phone: string): Promise<SendOtpResponse> =>
api.post("/api/otp/send", { phone }).then((r) => r.data);

export const verifyOtpApi = (phone: string, otp: string): Promise<VerifyOtpResponse> =>
api.post("/api/otp/verify", { phone, otp }).then((r) => r.data);

export const registerUserApi = (data: {
phone: string;
name: string;
email: string;
city: string;
otp: string;
}): Promise<RegisterUserResponse> =>
api.post("/api/otp/register", data).then((r) => r.data);

export const logoutApi = () =>
api.post("/api/otp/logout").then((r) => r.data);

// PROFILE APIs
export const createProfileApi = (data: any) =>
api.post("/api/profile/create", data).then(r => r.data);

export const getRelationshipsApi = () =>
api.get("/api/master/relationships").then((r) => r.data);

// QR APIs
export const getQrTypesApi = () =>
api.get("/api/master/qr-types").then((r) => r.data);

export const generateQrApi = (data: {
profileId: number;
qrTypeId: number;
qrSize?: string;
}) =>
api.post("/api/qr/generate", data).then((r) => r.data);

export const getUserProfilesApi = (userId: number) =>
api.get(`/api/profile/user/${userId}`).then((r) => r.data);

export const getUserQRCodesApi = (userId: number) =>
  api.get(`/api/qr/user/${userId}`).then((r) => r.data);

// EXISTING QR APIs
export const getQRCodes = (): Promise<ApiResponse<QRCode[]>> =>
api.get("/api/qr").then((r) => r.data);

export const getQRCode = (id: string): Promise<ApiResponse<QRCode>> =>
api.get(`/api/qr/${id}`).then((r) => r.data);

export const deleteQRCode = (id: string): Promise<ApiResponse<void>> =>
api.delete(`/api/qr/${id}`).then((r) => r.data);

// DOWNLOAD API (CORRECT)
export const downloadQRCode = async (fileName: string): Promise<void> => {
const response = await api.get(`/api/qr/download/${fileName}`, {
responseType: "blob",
});

const url = window.URL.createObjectURL(new Blob([response.data]));
const link = document.createElement("a");
link.href = url;
link.download = `${fileName}.png`;
document.body.appendChild(link);
link.click();
link.remove();
window.URL.revokeObjectURL(url);
};

// 🔥 DASHBOARD STATS API (CORRECT PLACE)
export const getDashboardStatsApi = (
  userId: number
) =>
api.get(
  `/api/qr/dashboard/user/${userId}`
).then((r) => r.data);

// SCAN QR
export const scanQrApi = (qrUuid: string) =>
api.get(`/api/qr/scan/${qrUuid}`).then((r) => r.data);

export const getProfileByIdApi = (id: number) =>
api.get(`/api/profile/${id}`).then((r) => r.data);

// OLD PROFILE
export const getProfile = (): Promise<ApiResponse<EmergencyProfile>> =>
api.get("/api/profile").then((r) => r.data);

export const saveProfile = (payload: UpdateProfilePayload) =>
api.post("/api/profile", payload).then((r) => r.data);

// PUBLIC
export const getPublicEmergency = (emergencyId: string) =>
api.get(`/api/emergency/${emergencyId}`).then((r) => r.data);

export const updateProfileApi = (
  profileId: number,
  data: any
) =>
  api.put(
    `/api/profile/${profileId}`,
    data
  ).then((r) => r.data);

export const getProfilesApi = () =>
  api.get("/api/profile/profiles")
    .then((r) => r.data);

export const deleteProfileApi = (
  profileId: number
) =>
  api.delete(
    `/api/profile/${profileId}`
  ).then((r) => r.data); 

 export const updateProfileStatusApi = (
  profileId: number,
  status: "ACTIVE" | "INACTIVE"
) =>
  api.put(
    `/api/profile/status/${profileId}`,
    {
      status,
    }
  ).then((r) => r.data); 

// ✅ FIXED IMAGE UPLOAD
export const uploadProfileImageApi = (
  profileId: number,
  file: File
) => {
  const formData = new FormData();
  formData.append("file", file);



  return api.post(
    `/api/qr/profile/${profileId}/upload-image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  ).then((res) => res.data);
};

export default api;
