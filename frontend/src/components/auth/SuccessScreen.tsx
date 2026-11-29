import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function SuccessScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    // Show WelcomePage briefly (2.5s) then go to dashboard
    const id = setTimeout(() => navigate("/dashboard"), 2500);
    return () => clearTimeout(id);
  }, [navigate]);

  return (
    <div className="auth-content success-screen">
      <div className="success-icon">✓</div>
      <h2>Welcome to Amagle!</h2>
      <p className="sub-text success-text">
        Your account is ready. Taking you to your dashboard…
      </p>
      <div style={{ marginTop: 16 }}>
        <div className="success-progress" />
      </div>
    </div>
  );
}
