import { useState } from "react";
import LoginScreen from "./LoginScreen";
import OtpScreen from "./OtpScreen";
import RegisterScreen from "./RegisterScreen";
import SuccessScreen from "./SuccessScreen";
import InfoPanel from "./InfoPanel";
import "./style.css";

export type AuthScreen = "login" | "otp" | "register" | "success";

function AuthPage() {
  const [screen, setScreen] = useState<AuthScreen>("login");
  const [phone, setPhone] = useState<string>("");

  return (
    <div className="auth-container">
      <InfoPanel />
      <div className="auth-card">
        {screen === "login" && (
          <LoginScreen setScreen={setScreen} phone={phone} setPhone={setPhone} />
        )}
        {screen === "otp" && (
          <OtpScreen phone={phone} setScreen={setScreen} />
        )}
        {screen === "register" && (
          <RegisterScreen phone={phone} setPhone={setPhone} setScreen={setScreen} />
        )}
        {screen === "success" && <SuccessScreen />}
      </div>
    </div>
  );
}

export default AuthPage;
