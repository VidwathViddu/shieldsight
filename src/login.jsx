import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";

export default function Login({ onLogin }) {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      onLogin();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#060d1a", color: "#e2e8f0", fontFamily: "monospace" }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>⬡</div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>ShieldSight</h1>
      <p style={{ color: "#475569", marginBottom: 32, fontSize: 14 }}>Sports Media Integrity Tracker</p>
      <button onClick={handleLogin} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 24px", background: "#fff", color: "#1a1a1a", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
        <img src="https://www.google.com/favicon.ico" width={18} height={18} />
        Sign in with Google
      </button>
    </div>
  );
}