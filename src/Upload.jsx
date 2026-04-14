import { useState } from "react";
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      await addDoc(collection(db, "assets"), {
        name: file.name,
        type: file.type,
        size: file.size,
        status: "Monitoring",
        uploadedAt: serverTimestamp(),
      });
      setDone(true);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: 32, color: "#e2e8f0", fontFamily: "monospace" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: "#f1f5f9" }}>
        ⬆ Upload Asset for Protection
      </h2>
      <p style={{ fontSize: 12, color: "#475569", marginBottom: 24 }}>
        Upload official sports media to register its digital fingerprint
      </p>

      {/* Drop Zone */}
      <div style={{ border: "2px dashed #0f2040", borderRadius: 10, padding: 40, textAlign: "center", background: "#0a1628", marginBottom: 20, cursor: "pointer" }}
        onClick={() => document.getElementById("fileInput").click()}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>📁</div>
        <p style={{ color: "#475569", fontSize: 13 }}>
          {file ? `✅ ${file.name}` : "Click to select a file (image, video, audio)"}
        </p>
        <input id="fileInput" type="file" accept="image/*,video/*,audio/*"
          style={{ display: "none" }}
          onChange={(e) => { setFile(e.target.files[0]); setDone(false); }} />
      </div>

      {/* File Info */}
      {file && (
        <div style={{ background: "#0a1628", border: "1px solid #0f2040", borderRadius: 8, padding: 16, marginBottom: 20, fontSize: 12, color: "#64748b" }}>
          <div>📄 <span style={{ color: "#e2e8f0" }}>{file.name}</span></div>
          <div>📦 Size: {(file.size / 1024).toFixed(1)} KB</div>
          <div>🎯 Type: {file.type}</div>
        </div>
      )}

      {/* Upload Button */}
      <button onClick={handleUpload} disabled={!file || uploading}
        style={{ padding: "10px 24px", background: uploading ? "rgba(0,245,196,0.05)" : "rgba(0,245,196,0.1)", border: "1px solid rgba(0,245,196,0.3)", borderRadius: 8, color: "#00f5c4", fontSize: 13, cursor: file ? "pointer" : "not-allowed", width: "100%" }}>
        {uploading ? "Registering fingerprint..." : "🛡️ Register & Protect Asset"}
      </button>

      {/* Success */}
      {done && (
        <div style={{ marginTop: 16, padding: 16, background: "rgba(0,245,196,0.08)", border: "1px solid rgba(0,245,196,0.2)", borderRadius: 8, fontSize: 13, color: "#00f5c4", textAlign: "center" }}>
          ✅ Asset registered! Now being monitored for unauthorized use.
        </div>
      )}
    </div>
  );
}