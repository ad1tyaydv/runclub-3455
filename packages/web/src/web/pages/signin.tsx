import { useState } from "react";
import { useLocation } from "wouter";
import { apiSignin } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function SignIn() {
  const [, setLocation] = useLocation();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user } = await apiSignin(email, password);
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

        {/* Heading */}
        <h1 className="text-5xl font-normal text-white mb-4" style={{ fontFamily: "'Syne', sans-serif", letterSpacing: "0px", fontWeight: 400 }}>
          Log In or Sign Up
        </h1>
        <p className="text-white/40 text-base mb-12" style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, letterSpacing: "0.5px" }}>
          To access the best way to work with AI
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div style={{ margin: "28px 0", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)" }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.1)" }} />
        </div>

        {/* Sign Up Link */}
        <p className="text-white/50 text-sm">
          Don't have an account?{" "}
          <button 
            onClick={() => setLocation("/signup")} 
            style={{ color: "#fff", textDecoration: "underline", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
