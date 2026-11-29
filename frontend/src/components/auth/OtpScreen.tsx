import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
verifyOtpApi,
resendOtpApi,
getUserProfilesApi, // ✅ ADDED
} from "../../services/api";
import { setToken } from "../../utils/auth";
import type { AuthScreen } from "./AuthPage";

interface Props {
readonly phone: string;
readonly setScreen: (s: AuthScreen) => void;
}

export default function OtpScreen({ phone, setScreen }: Props) {
const [otp, setOtp] = useState<string[]>((["", "", "", "", "", ""]));
const [timer, setTimer] = useState(30);
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
const navigate = useNavigate();

useEffect(() => {
if (timer === 0) return;
const id = setInterval(() => setTimer((p) => p - 1), 1000);
return () => clearInterval(id);
}, [timer]);

const handleChange = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
const v = e.target.value.replace(/\D/g, "");
if (!v) return;


const next = [...otp];
next[i] = v[v.length - 1];
setOtp(next);

if (i < 5) inputRefs.current[i + 1]?.focus();


};

const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
if (e.key === "Backspace") {
const next = [...otp];


  if (otp[i]) {
    next[i] = "";
    setOtp(next);
  } else if (i > 0) {
    inputRefs.current[i - 1]?.focus();
  }
}


};

// 🔥 FINAL FIXED FUNCTION
const handleVerify = async () => {
const entered = otp.join("");


if (entered.length !== 6) {
  setError("Please enter all 6 digits");
  return;
}

setError("");
setLoading(true);

try {
  const res = await verifyOtpApi(phone, entered);

  console.log("OTP Response:", res);

  if (res.token && res.userId) {
    // 🔥 CLEAR OLD DATA
    localStorage.removeItem("profileId");
    localStorage.removeItem("qrImage");

    // ✅ STORE USER DATA
    localStorage.setItem("userId", String(res.userId));
    localStorage.setItem("token", res.token);

    setToken(res.token);

    console.log("Stored userId:", res.userId);

    // 🔥 FETCH PROFILE BEFORE NAVIGATION
    const profiles = await getUserProfilesApi(res.userId);

    const profilesData = Array.isArray(profiles)
      ? profiles
      : Array.isArray((profiles as any)?.data)
      ? (profiles as any).data
      : [];

    console.log("Profiles API response:", profilesData);

    if (profilesData.length > 0) {
      const profileId = profilesData[0].id;

      localStorage.setItem("profileId", profileId.toString());

      console.log("Set profileId after login:", profileId);
    } else {
      console.warn("No profiles found for this user ❌");
    }

    // ✅ NOW navigate (AFTER setting profileId)
    navigate("/dashboard");

  } else {
    setError("Invalid OTP. Please try again.");
  }
} catch (err) {
  console.error(err);
  setError("OTP verification failed. Please try again.");
} finally {
  setLoading(false);
}


};

const handleResend = async () => {
if (timer > 0) return;


try {
  await resendOtpApi(phone);
  setOtp(["", "", "", "", "", ""]);
  inputRefs.current[0]?.focus();
  setTimer(30);
  setError("");
} catch {
  setError("Failed to resend OTP");
}


};

return ( <div className="auth-content"> <h2>Verify OTP</h2> <p className="sub-text">Enter the code sent to your mobile number</p>


  <p className="phone-text">
    Code sent to <b>+91 {phone.slice(0, 2)}XXXXXX{phone.slice(-2)}</b>
  </p>

  <div className="otp-container">
    {otp.map((digit, i) => (
      <input
        key={i}
        ref={(el) => {
          inputRefs.current[i] = el;
        }}
        type="text"
        inputMode="numeric"
        maxLength={1}
        value={digit}
        onChange={(e) => handleChange(e, i)}
        onKeyDown={(e) => handleKeyDown(e, i)}
      />
    ))}
  </div>

  {error && <p className="error">{error}</p>}

  <button onClick={handleVerify} disabled={loading}>
    {loading ? "Verifying…" : "Verify OTP"}
  </button>

  <p
    className="link"
    onClick={handleResend}
    style={{
      cursor: timer === 0 ? "pointer" : "not-allowed",
      opacity: timer === 0 ? 1 : 0.5,
    }}
  >
    {timer === 0 ? "Resend OTP" : `Resend OTP (${timer}s)`}
  </p>

  <p
    className="link"
    style={{ marginTop: 8 }}
    onClick={() => setScreen("login")}
  >
    ← Back
  </p>
</div>


);
}
