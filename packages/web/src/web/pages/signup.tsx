import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { apiSignup } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function SignUp() {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) { setError("Image must be under 300KB."); return; }
    setError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user } = await apiSignup(username.trim(), email, password);

      // Upload avatar if provided (cookie is already set by signup response)
      if (avatarFile) {
        const form = new FormData();
        form.append("avatar", avatarFile);
        const res = await fetch("/api/auth/avatar", {
          method: "POST",
          credentials: "include",
          body: form,
        });
        if (res.ok) {
          const d = await res.json();
          user.avatar_url = d.avatar_url;
        }
      }

      setUser(user);
      setLocation("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <div className="mb-10">
          <img src="/runable-logo.svg" alt="logo" className="w-10 h-10 mx-auto" />
        </div>

        {/* Circle Avatar Button */}
        <div className="flex justify-center mb-10">
          <button 
            type="button" 
            onClick={() => fileRef.current?.click()} 
            className="relative group cursor-pointer"
          >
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
              {avatarPreview
                ? <img src={avatarPreview} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
              }
            </div>
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />

        {/* Heading */}
        <h1 className="text-5xl font-normal text-white mb-4" style={{ fontFamily: "'Syne', sans-serif", letterSpacing: "0px", fontWeight: 400 }}>
          Create Account
        </h1>
        <p className="text-white/40 text-base mb-12" style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, letterSpacing: "0.5px" }}>
          Join the Runclub community
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input 
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
            style={{ 
              background: "#3a3a3a", 
              border: "none",
              padding: "14px 16px", 
              color: "#fff", 
              fontSize: "15px", 
              outline: "none", 
              width: "100%",
              borderRadius: "12px",
              transition: "background 0.2s"
            }}
            onFocus={(e) => (e.target.style.background = "#454545")}
            onBlur={(e) => (e.target.style.background = "#3a3a3a")}
          />

          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Email" 
            required
            style={{ 
              background: "#3a3a3a", 
              border: "none",
              padding: "14px 16px", 
              color: "#fff", 
              fontSize: "15px", 
              outline: "none", 
              width: "100%",
              borderRadius: "12px",
              transition: "background 0.2s"
            }}
            onFocus={(e) => (e.target.style.background = "#454545")}
            onBlur={(e) => (e.target.style.background = "#3a3a3a")}
          />

          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Password"
            minLength={6}
            required
            style={{ 
              background: "#3a3a3a", 
              border: "none",
              padding: "14px 16px", 
              color: "#fff", 
              fontSize: "15px", 
              outline: "none", 
              width: "100%",
              borderRadius: "12px",
              transition: "background 0.2s"
            }}
            onFocus={(e) => (e.target.style.background = "#454545")}
            onBlur={(e) => (e.target.style.background = "#3a3a3a")}
          />

          {error && (
            <p style={{ color: "#f87171", fontSize: "13px", marginTop: "-8px", textAlign: "left" }}>
              {error}
            </p>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              background: "#3a3a3a",
              color: "#fff", 
              fontWeight: 500, 
              fontSize: "15px", 
              padding: "14px 24px", 
              borderRadius: "12px", 
              border: "none",
              cursor: loading ? "not-allowed" : "pointer", 
              marginTop: "8px",
              transition: "background 0.2s"
            }}
            onMouseOver={(e) => !loading && (e.currentTarget.style.background = "#454545")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div style={{ margin: "28px 0", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)" }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
        </div>

        {/* Sign In Link */}
        <p className="text-white/50 text-sm">
          Already have an account?{" "}
          <button 
            onClick={() => setLocation("/signin")} 
            style={{ color: "#fff", textDecoration: "underline", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
