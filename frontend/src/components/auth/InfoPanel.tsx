import logo from "../../assets/logo.png";

export default function InfoPanel() {
  return (
    <div className="info-panel">
      <div className="logo">
        <img src={logo} alt="Amagle Logo" className="logo-img" />
        <span className="logo-text">Amagle</span>
      </div>

      <h2>Emergency QR Identity System</h2>

      <p className="description">
        Create emergency QR codes for wallet, ID cards, helmets and mobile devices.
      </p>

      <p className="description">
        Anyone scanning the code <b>can instantly</b> access critical emergency
        contact information.
      </p>

      <ul className="features">
        <li><b>Instant emergency contact access</b></li>
        <li><b>Multiple QR formats</b> (wallet, helmet, sticker)</li>
        <li><b>Easy</b> reprint and regeneration</li>
      </ul>
    </div>
  );
}
