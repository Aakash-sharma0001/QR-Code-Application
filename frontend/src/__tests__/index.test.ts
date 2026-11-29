// ─────────────────────────────────────────────────────────
//  src/__tests__/index.test.ts
//  Run: npm test
// ─────────────────────────────────────────────────────────

import { describe, it, expect, vi, beforeEach } from "vitest";
// ✅ mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

vi.stubGlobal("localStorage", localStorageMock);


// ── ✅ Correct axios mock (FIXED) ─────────────────────────
let mockGet: any;
let mockPost: any;
let mockDelete: any;

vi.mock("axios", () => {
  const mockGet = vi.fn();
  const mockPost = vi.fn();
  const mockDelete = vi.fn();

  return {
    default: {
      create: () => ({
        get: mockGet,
        post: mockPost,
        delete: mockDelete,
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      }),

      // 👇 expose mocks safely
      __mock__: {
        mockGet,
        mockPost,
        mockDelete,
      },
    },
  };
});
// ── Access mocks AFTER mock definition ────────────────────
import axios from "axios";
({ mockGet, mockPost, mockDelete } = (axios as any).__mock__);
// ── Now safe to import modules ────────────────────────────
import {
  setToken,
  getToken,
  removeToken,
  decodeToken,
  isTokenValid,
  getTokenTTL,
} from "../utils/auth";

import {
  checkPhoneApi,
  sendOtpApi,
  resendOtpApi,
  verifyOtpApi,
  registerUserApi,
  logoutApi,
  createProfileApi,
  getRelationshipsApi,
  getQrTypesApi,
  generateQrApi,
  getUserProfilesApi,
  getQRCodes,
  getQRCode,
  deleteQRCode,
  scanQrApi,
} from "../services/api";

import type {
  QRCode,
  EmergencyProfile,
  EmergencyContact,
  PublicEmergencyData,
  DashboardData,
  ApiResponse,
} from "../types";

// ─────────────────────────────────────────────────────────
//  Helper – build a minimal JWT
// ─────────────────────────────────────────────────────────
function makeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${header}.${body}.sig`;
}

// ══════════════════════════════════════════════════════════
//  1. utils/auth – token helpers
// ══════════════════════════════════════════════════════════
describe("utils/auth – token helpers", () => {
  beforeEach(() => localStorage.clear());

  it("setToken stores the token and getToken retrieves it", () => {
    setToken("abc.def.ghi");
    expect(getToken()).toBe("abc.def.ghi");
  });

  it("getToken returns null when nothing has been stored", () => {
    expect(getToken()).toBeNull();
  });

  it("removeToken clears the stored token", () => {
    setToken("some-token");
    removeToken();
    expect(getToken()).toBeNull();
  });

  it("decodeToken returns null when no token is stored", () => {
    expect(decodeToken()).toBeNull();
  });

  it("decodeToken parses a valid JWT payload", () => {
    const payload = { sub: "42", name: "Alice" };
    setToken(makeJwt(payload));
    const decoded = decodeToken();
    expect(decoded?.sub).toBe("42");
    expect(decoded?.name).toBe("Alice");
  });

  it("isTokenValid works correctly", () => {
    const exp = Math.floor(Date.now() / 1000) + 1000;
    setToken(makeJwt({ exp }));
    expect(isTokenValid()).toBe(true);
  });

  it("getTokenTTL returns positive value", () => {
    const exp = Math.floor(Date.now() / 1000) + 500;
    setToken(makeJwt({ exp }));
    expect(getTokenTTL()).toBeGreaterThan(0);
  });
});

// ══════════════════════════════════════════════════════════
//  2. API tests
// ══════════════════════════════════════════════════════════
describe("services/api", () => {
  beforeEach(() => {
    mockPost.mockReset();
    mockGet.mockReset();
    mockDelete.mockReset();
  });

  it("checkPhoneApi works", async () => {
    mockPost.mockResolvedValueOnce({ data: { userExists: true } });
    const res = await checkPhoneApi("9876543210");
    expect(mockPost).toHaveBeenCalled();
    expect(res.userExists).toBe(true);
  });

  it("sendOtpApi works", async () => {
    mockPost.mockResolvedValueOnce({ data: { message: "OTP sent" } });
    const res = await sendOtpApi("9876543210");
    expect(res.message).toBe("OTP sent");
  });

  it("getRelationshipsApi works", async () => {
    mockGet.mockResolvedValueOnce({ data: [{ id: 1 }] });
    const res = await getRelationshipsApi();
    expect(mockGet).toHaveBeenCalled();
    expect(res.length).toBe(1);
  });

  it("deleteQRCode works", async () => {
    mockDelete.mockResolvedValueOnce({ data: { success: true } });
    const res = await deleteQRCode("1");
    expect(mockDelete).toHaveBeenCalled();
    expect(res.success).toBe(true);
  });
});

// ══════════════════════════════════════════════════════════
//  3. Simple validation examples
// ══════════════════════════════════════════════════════════
describe("validation", () => {
  it("phone validation", () => {
    const validate = (p: string) =>
      p.length === 10 ? null : "invalid";
    expect(validate("123")).not.toBeNull();
    expect(validate("9876543210")).toBeNull();
  });
});

// ══════════════════════════════════════════════════════════
//  4. Types
// ══════════════════════════════════════════════════════════
describe("types", () => {
  it("QRCode type", () => {
    const qr: QRCode = {
      id: "1",
      name: "QR",
      type: "Wallet",
      status: "Active",
      createdAt: "",
      updatedAt: "",
      emergencyId: "AM-1",
    };
    expect(qr.id).toBe("1");
  });

  it("ApiResponse type", () => {
    const res: ApiResponse<number[]> = {
      success: true,
      data: [1, 2],
    };
    expect(res.data.length).toBe(2);
  });
});

describe("auth edge cases", () => {
  beforeEach(() => localStorage.clear());

  it("returns false for expired token", () => {
    const exp = Math.floor(Date.now() / 1000) - 10;
    setToken(makeJwt({ exp }));
    expect(isTokenValid()).toBe(false);
  });

  it("returns 0 TTL for expired token", () => {
    const exp = Math.floor(Date.now() / 1000) - 10;
    setToken(makeJwt({ exp }));
    expect(getTokenTTL()).toBeLessThanOrEqual(0);
  });

  it("handles invalid token format", () => {
    setToken("invalid.token");
    expect(decodeToken()).toBeNull();
  });

  it("handles malformed payload", () => {
    setToken("abc.def.ghi");
    expect(decodeToken()).toBeNull();
  });
});

// 666666666666
describe("services/api – error handling", () => {
  beforeEach(() => {
    mockPost.mockReset();
    mockGet.mockReset();
    mockDelete.mockReset();
  });

  it("checkPhoneApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("API fail"));

    await expect(checkPhoneApi("123")).rejects.toThrow();
  });

  it("sendOtpApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("fail"));

    await expect(sendOtpApi("123")).rejects.toThrow();
  });

  it("getRelationshipsApi handles error", async () => {
    mockGet.mockRejectedValueOnce(new Error("fail"));

    await expect(getRelationshipsApi()).rejects.toThrow();
  });

  it("deleteQRCode handles error", async () => {
    mockDelete.mockRejectedValueOnce(new Error("fail"));

    await expect(deleteQRCode("1")).rejects.toThrow();
  });
});

// 777777777777

// describe("services/api – extended coverage", () => {
//   beforeEach(() => {
//     mockPost.mockReset();
//     mockGet.mockReset();
//   });

//   it("resendOtpApi works", async () => {
//     mockPost.mockResolvedValueOnce({ data: { message: "resent" } });

//     const res = await resendOtpApi("9876543210");
//     expect(res.message).toBe("resent");
//   });

//   it("verifyOtpApi works", async () => {
//     mockPost.mockResolvedValueOnce({ data: { token: "abc" } });

//     const res = await verifyOtpApi("987", "123456");
//     expect(res.token).toBe("abc");
//   });

//   it("getQrTypesApi works", async () => {
//     mockGet.mockResolvedValueOnce({ data: ["type1"] });

//     const res = await getQrTypesApi();
//     expect(res.length).toBe(1);
//   });

//   it("getQRCodes works", async () => {
//     mockGet.mockResolvedValueOnce({ data: [{ id: "1" }] });

//     const res = await getQRCodes();
//     // expect(res.length).toBe(1);
//     expect(res.data.length).toBe(1);
//   });

//   it("getQRCode works", async () => {
//     mockGet.mockResolvedValueOnce({ data: { id: "1" } });

//     const res = await getQRCode("1");
//     // expect(res.id).toBe("1");
//     expect(res.data.id).toBe("1");
//   });
// });
describe("services/api – extended coverage", () => {
  beforeEach(() => {
    mockPost.mockReset();
    mockGet.mockReset();
  });

  it("resendOtpApi works", async () => {
    mockPost.mockResolvedValueOnce({ data: { message: "resent" } });

    const res = await resendOtpApi("9876543210");
    expect(res.message).toBe("resent");
  });

  it("verifyOtpApi works", async () => {
    mockPost.mockResolvedValueOnce({ data: { token: "abc" } });

    const res = await verifyOtpApi("987", "123456");
    expect(res.token).toBe("abc");
  });

  it("getQrTypesApi works", async () => {
    mockGet.mockResolvedValueOnce({ data: ["type1"] });

    const res = await getQrTypesApi();
    expect(res.length).toBe(1);
  });

  it("getQRCodes works", async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        data: [{ id: "1" }],
      },
    });

    const res = await getQRCodes();

    // ✅ correct (ApiResponse)
    expect(res.data.length).toBe(1);
    expect(res.data[0].id).toBe("1");
  });

  it("getQRCode works", async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        success: true,
        data: { id: "1" },
      },
    });

    const res = await getQRCode("1");

    // ✅ correct (ApiResponse)
    expect(res.data.id).toBe("1");
  });
});

// 88888888888888888888888

describe("services/api – edge cases", () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it("handles empty response", async () => {
    mockGet.mockResolvedValueOnce({ data: [] });

    const res = await getQRCodes();
    expect(res).toEqual([]);
  });

  it("handles null response", async () => {
    mockGet.mockResolvedValueOnce({ data: null });

    const res = await getQRCodes();
    expect(res).toBeNull();
  });
});

describe("auth + api integration", () => {
  beforeEach(() => {
    localStorage.clear();
    mockGet.mockReset();
  });

  it("works with token set", async () => {
    setToken(makeJwt({ exp: Math.floor(Date.now() / 1000) + 1000 }));

    mockGet.mockResolvedValueOnce({ data: [{ id: 1 }] });

    const res = await getRelationshipsApi();
    expect(res.length).toBe(1);
  });
});


/////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// ─────────────────────────────────────────────────────────
//  ADDITIONAL TESTS — paste below your existing test code
// ─────────────────────────────────────────────────────────

// ══════════════════════════════════════════════════════════
//  registerUserApi
// ══════════════════════════════════════════════════════════
describe("services/api – registerUserApi", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("registerUserApi calls correct endpoint with all fields", async () => {
    mockPost.mockResolvedValueOnce({ data: { message: "Registered" } });
    const res = await registerUserApi({
      phone: "9876543210",
      name: "Alice",
      email: "alice@gmail.com",
      city: "Delhi",
      otp: "",
    });
    expect(mockPost).toHaveBeenCalledWith("/api/otp/register", {
      phone: "9876543210",
      name: "Alice",
      email: "alice@gmail.com",
      city: "Delhi",
      otp: "",
    });
    expect(res.message).toBe("Registered");
  });

  it("registerUserApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("Registration failed"));
    await expect(
      registerUserApi({ phone: "9876543210", name: "Alice", email: "alice@gmail.com", city: "Delhi", otp: "" })
    ).rejects.toThrow();
  });
});

// ══════════════════════════════════════════════════════════
//  logoutApi
// ══════════════════════════════════════════════════════════
describe("services/api – logoutApi", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("logoutApi calls /api/otp/logout", async () => {
    mockPost.mockResolvedValueOnce({ data: { message: "Logged out" } });
    const res = await logoutApi();
    expect(mockPost).toHaveBeenCalledWith("/api/otp/logout");
    expect(res.message).toBe("Logged out");
  });

  it("logoutApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("Logout failed"));
    await expect(logoutApi()).rejects.toThrow();
  });
});

// ══════════════════════════════════════════════════════════
//  createProfileApi
// ══════════════════════════════════════════════════════════
describe("services/api – createProfileApi", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  const profilePayload = {
    userId: 1,
    relationshipId: 2,
    fullName: "John Doe",
    bloodGroup: "O+",
    dateOfBirth: "1990-01-01",
    primaryContact: "9876543210",
    secondaryContact: "9123456780",
    medicalConditions: "None",
    allergies: "Peanuts",
    medications: "None",
    doctorContact: "9000000000",
    address: "Delhi",
  };

  it("createProfileApi calls /api/profile/create with correct payload", async () => {
    mockPost.mockResolvedValueOnce({ data: { id: 10 } });
    const res = await createProfileApi(profilePayload);
    expect(mockPost).toHaveBeenCalledWith("/api/profile/create", profilePayload);
    expect(res.id).toBe(10);
  });

  it("createProfileApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("Create failed"));
    await expect(createProfileApi(profilePayload)).rejects.toThrow();
  });
});

// ══════════════════════════════════════════════════════════
//  generateQrApi
// ══════════════════════════════════════════════════════════
describe("services/api – generateQrApi", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("generateQrApi calls /api/qr/generate with all fields", async () => {
    mockPost.mockResolvedValueOnce({ data: { qrUuid: "abc-123" } });
    const res = await generateQrApi({ profileId: 1, qrTypeId: 2, qrSize: "Wallet" });
    expect(mockPost).toHaveBeenCalledWith("/api/qr/generate", {
      profileId: 1,
      qrTypeId: 2,
      qrSize: "Wallet",
    });
    expect(res.qrUuid).toBe("abc-123");
  });

  it("generateQrApi works without optional qrSize", async () => {
    mockPost.mockResolvedValueOnce({ data: { qrUuid: "xyz-456" } });
    await generateQrApi({ profileId: 1, qrTypeId: 3 });
    expect(mockPost).toHaveBeenCalledWith("/api/qr/generate", {
      profileId: 1,
      qrTypeId: 3,
    });
  });

  it("generateQrApi handles error", async () => {
    mockPost.mockRejectedValueOnce(new Error("QR generation failed"));
    await expect(generateQrApi({ profileId: 1, qrTypeId: 2 })).rejects.toThrow();
  });
});

// ══════════════════════════════════════════════════════════
//  getUserProfilesApi
// ══════════════════════════════════════════════════════════
describe("services/api – getUserProfilesApi", () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it("getUserProfilesApi calls /api/profile/user/:userId", async () => {
    mockGet.mockResolvedValueOnce({ data: [{ id: 5, fullName: "Alice" }] });
    const res = await getUserProfilesApi(42);
    expect(mockGet).toHaveBeenCalledWith("/api/profile/user/42");
    expect(res[0].fullName).toBe("Alice");
  });

  it("getUserProfilesApi returns empty array when no profiles", async () => {
    mockGet.mockResolvedValueOnce({ data: [] });
    const res = await getUserProfilesApi(99);
    expect(res).toEqual([]);
  });

  it("getUserProfilesApi handles error", async () => {
    mockGet.mockRejectedValueOnce(new Error("Not found"));
    await expect(getUserProfilesApi(1)).rejects.toThrow();
  });
});

// ══════════════════════════════════════════════════════════
//  scanQrApi
// ══════════════════════════════════════════════════════════
describe("services/api – scanQrApi", () => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it("scanQrApi calls /api/qr/scan/:uuid", async () => {
    mockGet.mockResolvedValueOnce({ data: { fullName: "Alice", bloodGroup: "O+" } });
    const res = await scanQrApi("uuid-abc");
    expect(mockGet).toHaveBeenCalledWith("/api/qr/scan/uuid-abc");
    expect(res.fullName).toBe("Alice");
  });

  it("scanQrApi handles error", async () => {
    mockGet.mockRejectedValueOnce(new Error("QR not found"));
    await expect(scanQrApi("bad-uuid")).rejects.toThrow();
  });

  it("scanQrApi returns correct profile data", async () => {
  mockGet.mockResolvedValueOnce({
    data: {
      fullName: "Test User",
      bloodGroup: "O+",
    },
  });

  const res = await scanQrApi("uuid");

  expect(res.fullName).toBe("Test User");
});
});

// ══════════════════════════════════════════════════════════
//  verifyOtpApi – error case
// ══════════════════════════════════════════════════════════
describe("services/api – verifyOtpApi error", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("verifyOtpApi handles network error", async () => {
    mockPost.mockRejectedValueOnce(new Error("Network error"));
    await expect(verifyOtpApi("9876543210", "123456")).rejects.toThrow();
  });

  it("verifyOtpApi returns undefined token on wrong OTP", async () => {
    mockPost.mockResolvedValueOnce({ data: { message: "Invalid OTP" } });
    const res = await verifyOtpApi("9876543210", "000000");
    expect(res.token).toBeUndefined();
  });
});

// ══════════════════════════════════════════════════════════
//  isTokenValid – missing edge cases
// ══════════════════════════════════════════════════════════
describe("auth edge cases – isTokenValid", () => {
  beforeEach(() => localStorage.clear());

  it("returns true when token has no exp claim", () => {
    setToken(makeJwt({ sub: "1", name: "Alice" }));
    expect(isTokenValid()).toBe(true);
  });

  it("returns false when token is missing entirely", () => {
    expect(isTokenValid()).toBe(false);
  });
});

// ══════════════════════════════════════════════════════════
//  getTokenTTL – missing edge cases
// ══════════════════════════════════════════════════════════
describe("auth edge cases – getTokenTTL", () => {
  beforeEach(() => localStorage.clear());

  it("returns 0 when no token is stored", () => {
    expect(getTokenTTL()).toBe(0);
  });

  it("returns 0 when token has no exp claim", () => {
    setToken(makeJwt({ sub: "1" }));
    expect(getTokenTTL()).toBe(0);
  });

  it("returns correct TTL for a live token", () => {
    const exp = Math.floor(Date.now() / 1000) + 300;
    setToken(makeJwt({ exp }));
    const ttl = getTokenTTL();
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(300);
  });
});

// ══════════════════════════════════════════════════════════
//  Register form validation
// ══════════════════════════════════════════════════════════
describe("RegisterScreen – form validation logic", () => {
  interface RegFields {
    name: string;
    email: string;
    city: string;
    phone: string;
    agree: boolean;
  }

  function validate(fields: RegFields): string | null {
    if (!fields.name.trim() || !fields.email.trim() || !fields.city.trim())
      return "All fields are required";
    if (!/^[A-Za-z ]+$/.test(fields.name))
      return "Name should contain only alphabets";
    if (fields.name.length > 30)
      return "Name should not exceed 30 characters";
    if (!fields.email.endsWith("@gmail.com"))
      return "Email must be a Gmail address";
    if (fields.phone.length !== 10)
      return "Enter a valid 10-digit phone number";
    if (!fields.agree)
      return "Please accept terms and conditions";
    return null;
  }

  const valid: RegFields = {
    name: "Alice",
    email: "alice@gmail.com",
    city: "Delhi",
    phone: "9876543210",
    agree: true,
  };

  it("passes with all valid inputs", () => {
    expect(validate(valid)).toBeNull();
  });

  it("fails when name is empty", () => {
    expect(validate({ ...valid, name: "" })).toBe("All fields are required");
  });

  it("fails when email is empty", () => {
    expect(validate({ ...valid, email: "" })).toBe("All fields are required");
  });

  it("fails when city is empty", () => {
    expect(validate({ ...valid, city: "" })).toBe("All fields are required");
  });

  it("fails when name has numbers", () => {
    expect(validate({ ...valid, name: "Alice123" })).toBe("Name should contain only alphabets");
  });

  it("fails when name has special characters", () => {
    expect(validate({ ...valid, name: "Ali@ce" })).toBe("Name should contain only alphabets");
  });

  it("fails when name exceeds 30 characters", () => {
    expect(validate({ ...valid, name: "A".repeat(31) })).toBe("Name should not exceed 30 characters");
  });

  it("passes with name exactly 30 characters", () => {
    expect(validate({ ...valid, name: "A".repeat(30) })).toBeNull();
  });

  it("fails when email is not Gmail", () => {
    expect(validate({ ...valid, email: "alice@yahoo.com" })).toBe("Email must be a Gmail address");
  });

  it("fails when phone is less than 10 digits", () => {
    expect(validate({ ...valid, phone: "98765" })).toBe("Enter a valid 10-digit phone number");
  });

  it("fails when phone is more than 10 digits", () => {
    expect(validate({ ...valid, phone: "98765432101" })).toBe("Enter a valid 10-digit phone number");
  });

  it("fails when terms not accepted", () => {
    expect(validate({ ...valid, agree: false })).toBe("Please accept terms and conditions");
  });
});

// ══════════════════════════════════════════════════════════
//  OTP 6-digit validation
// ══════════════════════════════════════════════════════════
describe("OtpScreen – 6-digit validation logic", () => {
  function validateOtp(otp: string[]): string | null {
    if (otp.join("").length !== 6) return "Please enter all 6 digits";
    return null;
  }

  it("fails when all slots are empty", () => {
    expect(validateOtp(["", "", "", "", "", ""])).toBe("Please enter all 6 digits");
  });

  it("fails when only 3 slots filled", () => {
    expect(validateOtp(["1", "2", "3", "", "", ""])).not.toBeNull();
  });

  it("fails when only 5 slots filled", () => {
    expect(validateOtp(["1", "2", "3", "4", "5", ""])).not.toBeNull();
  });

  it("passes when all 6 slots are filled", () => {
    expect(validateOtp(["1", "2", "3", "4", "5", "6"])).toBeNull();
  });

  it("returns correct error message", () => {
    expect(validateOtp(["", "", "", "", "", ""])).toBe("Please enter all 6 digits");
  });
});