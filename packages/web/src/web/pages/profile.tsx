import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { apiUploadAvatar, apiDeleteAccount } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const MAX_SIZE = 300 * 1024;

export default function Profile() {
  const { user, signOut, refreshUser } = useAuth();
  const [, setLocation] = useLocation();

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [saveError, setSaveError] = useState("");

  const [deleteMode, setDeleteMode] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) setLocation("/signin");
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_SIZE) { setSaveError("Image must be under 300KB."); if (fileRef.current) fileRef.current.value = ""; return; }
    setSaveError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveAvatar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!avatarFile) return;
    setSaving(true); setSaveMsg(""); setSaveError("");
    try {
      await apiUploadAvatar(avatarFile);
      await refreshUser();
      setAvatarFile(null); setAvatarPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      setSaveMsg("Profile picture updated!");
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true); setDeleteError("");
    try {
      await apiDeleteAccount();
      signOut();
      setLocation("/");
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete account.");
      setDeleting(false);
    }
  };

  const displayAvatar = avatarPreview ?? user?.avatar_url ?? null;
  const joinedAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "";

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-lg flex flex-col gap-8">

          {/* Heading */}
          <div>
            <h1 className="text-5xl font-normal text-white mb-2" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 400 }}>Profile</h1>
            <p className="text-white/40 text-sm">Your account details</p>
          </div>

          {/* Profile Section */}
          <form onSubmit={handleSaveAvatar} className="flex flex-col gap-6">
            {/* Avatar Circle Button */}
            <div className="flex justify-center">
              <button type="button" onClick={() => fileRef.current?.click()} className="relative group cursor-pointer">
                <div style={{ 
                  width: 96, 
                  height: 96, 
                  borderRadius: "50%", 
                  overflow: "hidden", 
                  background: "#3a3a3a", 
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  transition: "background 0.2s"
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "#454545")}
                onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
                >
                  {displayAvatar
                    ? <img src={displayAvatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                  }
                </div>
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />

            {/* Fields */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-white/40 font-medium uppercase tracking-wider mb-2 block">Username</label>
                <div style={{ background: "#3a3a3a", padding: "12px 14px", borderRadius: "12px", color: "rgba(255,255,255,0.8)", fontSize: "15px" }}>
                  {user?.username ?? "—"}
                </div>
              </div>

              <div>
                <label className="text-xs text-white/40 font-medium uppercase tracking-wider mb-2 block">Email</label>
                <div style={{ background: "#3a3a3a", padding: "12px 14px", borderRadius: "12px", color: "rgba(255,255,255,0.8)", fontSize: "15px" }}>
                  {user?.email ?? "—"}
                </div>
              </div>

              {joinedAt && (
                <div>
                  <label className="text-xs text-white/40 font-medium uppercase tracking-wider mb-2 block">Member Since</label>
                  <div style={{ background: "#3a3a3a", padding: "12px 14px", borderRadius: "12px", color: "rgba(255,255,255,0.8)", fontSize: "15px" }}>
                    {joinedAt}
                  </div>
                </div>
              )}
            </div>

            {/* Messages */}
            {saveMsg && <p style={{ color: "#4ade80", fontSize: "14px", textAlign: "center" }}>{saveMsg}</p>}
            {saveError && <p style={{ color: "#f87171", fontSize: "14px", textAlign: "center" }}>{saveError}</p>}

            {/* Save Button */}
            {avatarFile && (
              <button 
                type="submit" 
                disabled={saving} 
                style={{ 
                  background: "#3a3a3a",
                  color: "#fff", 
                  fontWeight: 500, 
                  fontSize: "15px", 
                  padding: "14px 24px", 
                  borderRadius: "12px", 
                  border: "none",
                  cursor: saving ? "not-allowed" : "pointer",
                  transition: "background 0.2s"
                }}
                onMouseOver={(e) => !saving && (e.currentTarget.style.background = "#454545")}
                onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
              >
                {saving ? "Uploading..." : "Save Profile Picture"}
              </button>
            )}
          </form>

          {/* Delete Account Section */}
          <div className="pt-6 border-t border-white/10">
            <h2 className="text-lg font-normal text-white mb-2" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 400 }}>Delete Account</h2>
            <p className="text-white/40 text-sm mb-6">Permanently delete your account and all your data.</p>

            {!deleteMode ? (
              <button 
                onClick={() => setDeleteMode(true)} 
                style={{ 
                  background: "#3a3a3a",
                  border: "none",
                  color: "#f87171", 
                  fontWeight: 500, 
                  fontSize: "15px", 
                  padding: "12px 20px", 
                  borderRadius: "12px", 
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "#454545")}
                onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
              >
                Delete Account
              </button>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-white/60">Type <span className="text-white font-semibold">confirm</span> to permanently delete your account.</p>
                <input 
                  type="text" 
                  value={deleteInput} 
                  onChange={(e) => setDeleteInput(e.target.value)} 
                  placeholder="Type confirm"
                  style={{ 
                    background: "#3a3a3a", 
                    border: "none", 
                    borderRadius: "12px", 
                    padding: "12px 14px", 
                    color: "#fff", 
                    fontSize: "15px", 
                    outline: "none",
                    transition: "background 0.2s"
                  }}
                  onFocus={(e) => (e.target.style.background = "#454545")}
                  onBlur={(e) => (e.target.style.background = "#3a3a3a")}
                />
                {deleteError && <p style={{ fontSize: "13px", color: "#f87171" }}>{deleteError}</p>}
                <div className="flex gap-3">
                  <button 
                    onClick={handleDeleteAccount} 
                    disabled={deleteInput !== "confirm" || deleting}
                    style={{ 
                      background: deleteInput === "confirm" ? "#ef4444" : "#3a3a3a",
                      color: "#fff", 
                      fontWeight: 500, 
                      fontSize: "15px", 
                      padding: "12px 20px", 
                      borderRadius: "12px", 
                      border: "none", 
                      cursor: deleteInput === "confirm" && !deleting ? "pointer" : "not-allowed",
                      transition: "background 0.2s",
                      flex: 1
                    }}
                    onMouseOver={(e) => deleteInput === "confirm" && !deleting && (e.currentTarget.style.background = "#dc2626")}
                    onMouseOut={(e) => (e.currentTarget.style.background = deleteInput === "confirm" ? "#ef4444" : "#3a3a3a")}
                  >
                    {deleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                  <button 
                    onClick={() => { setDeleteMode(false); setDeleteInput(""); setDeleteError(""); }}
                    style={{ 
                      background: "#3a3a3a",
                      border: "none",
                      color: "rgba(255,255,255,0.7)",
                      fontWeight: 500, 
                      fontSize: "15px", 
                      padding: "12px 20px", 
                      borderRadius: "12px", 
                      cursor: "pointer",
                      transition: "background 0.2s",
                      flex: 1
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = "#454545")}
                    onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
