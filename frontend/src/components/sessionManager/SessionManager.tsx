import { useState, useEffect, useRef, useCallback } from "react";
import type { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { removeToken, getTokenTTL, isTokenValid } from "../../utils/auth";
import "./sessionManager.css";

const INACTIVITY_WARNING_MS = 25 * 60*1000; // 1 hour
const INACTIVITY_LOGOUT_MS  = 10 *60* 1000; // 10 min after warning
const TOKEN_POLL_INTERVAL_MS = 30 * 1000;     // check token every 30 s

type LogoutReason = "inactivity" | "expired";

const SessionManager = ({ children }: { children: ReactNode }) => {
const [showWarning, setShowWarning] = useState(false);

const isWarningActive = useRef(false);
const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
const logoutTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
const tokenPollTimer  = useRef<ReturnType<typeof setInterval> | null>(null);

const navigate = useNavigate();
const location = useLocation();

// ✅ Correct public route handling
const isProtectedRoute =
!(location.pathname === "/" ||
location.pathname === "/login" ||
location.pathname.startsWith("/scan"));

// 🔹 Logout function
const logoutUser = useCallback(
(reason: LogoutReason = "inactivity") => {
removeToken();


  if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
  if (logoutTimer.current)     clearTimeout(logoutTimer.current);
  if (tokenPollTimer.current)  clearInterval(tokenPollTimer.current);

  setShowWarning(false);
  isWarningActive.current = false;

  const messages: Record<LogoutReason, string> = {
    inactivity: "You have been logged out due to inactivity.",
    expired:    "Your session has expired. Please log in again.",
  };

  toast.info(messages[reason]);
  navigate("/");
},
[navigate]


);

// 🔹 Reset inactivity timer
const resetInactivityTimer = useCallback(() => {
if (isWarningActive.current) return;


if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
if (logoutTimer.current)     clearTimeout(logoutTimer.current);

inactivityTimer.current = setTimeout(() => {
  isWarningActive.current = true;
  setShowWarning(true);

  logoutTimer.current = setTimeout(
    () => logoutUser("inactivity"),
    INACTIVITY_LOGOUT_MS
  );
}, INACTIVITY_WARNING_MS);


}, [logoutUser]);

// 🔹 Watch token expiry
const startTokenExpiryWatch = useCallback(() => {
if (tokenPollTimer.current) clearInterval(tokenPollTimer.current);


tokenPollTimer.current = setInterval(() => {
  if (!isTokenValid()) {
    logoutUser("expired");
    return;
  }

  const ttl = getTokenTTL();

  if (ttl > 0 && ttl <= 120 && !isWarningActive.current) {
    isWarningActive.current = true;
    setShowWarning(true);

    logoutTimer.current = setTimeout(
      () => logoutUser("expired"),
      ttl * 1000
    );
  }
}, TOKEN_POLL_INTERVAL_MS);


}, [logoutUser]);

// 🔹 Main session effect
useEffect(() => {
// ✅ Skip session handling for public routes (IMPORTANT for scan)
if (!isProtectedRoute) {
if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
if (logoutTimer.current)     clearTimeout(logoutTimer.current);
if (tokenPollTimer.current)  clearInterval(tokenPollTimer.current);
return;
}


const events = ["mousemove", "keydown", "scroll", "click", "touchstart"] as const;

events.forEach((e) => window.addEventListener(e, resetInactivityTimer));

resetInactivityTimer();
startTokenExpiryWatch();

return () => {
  events.forEach((e) => window.removeEventListener(e, resetInactivityTimer));

  if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
  if (logoutTimer.current)     clearTimeout(logoutTimer.current);
  if (tokenPollTimer.current)  clearInterval(tokenPollTimer.current);
};


}, [isProtectedRoute, resetInactivityTimer, startTokenExpiryWatch]);

// 🔹 Stay logged in button
const stayLoggedIn = () => {
if (logoutTimer.current) clearTimeout(logoutTimer.current);


setShowWarning(false);
isWarningActive.current = false;

resetInactivityTimer();


};

return (
<>
{children}

  {showWarning && (
    <div className="session-overlay">
      <div className="session-modal">
        <h3>⚠️ Session Expiring Soon</h3>
        <p>
          You have been inactive. You will be logged out in 10 minutes
          (or sooner if your session token expires).
        </p>
        <button onClick={stayLoggedIn} className="session-btn">
          I'm still here
        </button>
      </div>
    </div>
  )}
</>


);
};

export default SessionManager;
