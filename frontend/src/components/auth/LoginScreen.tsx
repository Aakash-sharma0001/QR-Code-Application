import { useState } from "react";
import { checkPhoneApi, sendOtpApi } from "../../services/api";
import type { AuthScreen } from "./AuthPage";

interface Props {
readonly setScreen: (s: AuthScreen) => void;
readonly phone: string;
readonly setPhone: (p: string) => void;
}

export default function LoginScreen({ setScreen, phone, setPhone }: Props) {
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await checkPhoneApi(phone);
      if (res.userExists) {
        await sendOtpApi(phone);
        localStorage.setItem("authFlow", "login");
        setScreen("otp");
      } else {
        setScreen("register");
      }
    } catch {
      setError("Failed to process request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-content">
      <h2>Login to your account</h2>
      <p className="sub-text">Enter your mobile number to receive OTP</p>

      <div className="phone-input">
        <div className="country">
          <span className="flag">🇮🇳</span>
          <span className="code">+91</span>
        </div>
        <input
          type="tel"
          maxLength={10}
          placeholder="Enter mobile number"
          value={phone}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (v.length <= 10) setPhone(v);
          }}
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <button onClick={handleContinue} disabled={loading}>
        {loading ? "Please wait…" : "Continue"}
      </button>

      <p className="link" onClick={() => setScreen("register")}>
        New user? Create account
      </p>
    </div>
  );
}