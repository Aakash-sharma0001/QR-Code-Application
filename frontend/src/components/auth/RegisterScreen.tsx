import { useState } from "react";
import { registerUserApi, sendOtpApi } from "../../services/api";
import type { AuthScreen } from "./AuthPage";

interface Props {
 readonly  phone: string;
 readonly  setPhone: (p: string) => void;
 readonly  setScreen: (s: AuthScreen) => void;
}

export default function RegisterScreen({ phone, setPhone, setScreen }: Props) {
  const [name, setName]   = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity]   = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !city.trim()) {
      setError("All fields are required"); return;
    }
    if (!/^[A-Za-z ]+$/.test(name)) {
      setError("Name should contain only alphabets"); return;
    }
    if (name.length > 30) {
      setError("Name should not exceed 30 characters"); return;
    }
    if (!email.endsWith("@gmail.com")) {
      setError("Email must be a Gmail address"); return;
    }
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit phone number"); return;
    }
    if (!agree) {
      setError("Please accept terms and conditions"); return;
    }
    setError("");
    setLoading(true);
    try {
      await registerUserApi({ phone, name, email, city, otp: "" });
      // After registration, send OTP so user can verify
      await sendOtpApi(phone);
      localStorage.setItem("authFlow", "register");
      setScreen("otp");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-content">
      <h2>Create your account</h2>
      <p className="sub-text">Enter your details to get started</p>

      <input
        placeholder="Full Name"
        value={name}
        maxLength={30}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="phone-input">
        <div className="country">
          <span className="flag">🇮🇳</span>
          <span>+91</span>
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
        />
      </div>

      <input
        placeholder="Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <label className="terms">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
        />
        I agree to the Terms &amp; Privacy Policy
      </label>

      {error && <p className="error">{error}</p>}

      <button onClick={handleRegister} disabled={loading}>
        {loading ? "Registering…" : "Register"}
      </button>

      <p className="link" onClick={() => setScreen("login")}>
        Already have an account? Login
      </p>
    </div>
  );
}
