import { useLocation } from "wouter";
import { useAuth } from "../context/AuthContext";
import { useState, useRef, useEffect } from "react";

const navLinks = [
  { label: "Contests", href: "/contests" },
  { label: "Projects", href: "/projects" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Members", href: "/members" },
];

function DefaultAvatar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

export default function Navbar() {
  const [location, setLocation] = useLocation();
  const { user, signOut } = useAuth();
  const [dropOpen, setDropOpen] = useState(false);
  const [projectsHref, setProjectsHref] = useState("/projects");
  const [hasRunningContest, setHasRunningContest] = useState(false);
  const [navToast, setNavToast] = useState("");
  const dropRef = useRef<HTMLDivElement>(null);
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const loadProjectsHref = async () => {
      try {
        const res = await fetch("/api/contests/running");
        const data = await res.json();
        if (data.contest?.id) { setProjectsHref(`/projects/${data.contest.id}`); setHasRunningContest(true); }
      } catch {}
    };
    loadProjectsHref();
  }, []);

  return (
    <header className="w-full bg-[#111111] border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity cursor-pointer">
          <img src="/runclub-logo.png" alt="logo" className="w-8 h-8" />
          <span className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>Runclub</span>
        </button>

        <nav className="flex items-center gap-8">
          {navLinks.map((link) => {
            const href = link.label === "Projects" ? projectsHref : link.href;
            const active = link.label === "Projects" ? location.startsWith("/projects") : location === link.href;
            return (
              <button key={link.href} onClick={() => setLocation(href)} className={`text-sm font-medium transition-colors cursor-pointer ${active ? "text-[#00C8C8]" : "text-white/50 hover:text-white"}`} style={{ fontFamily: "'DM Sans', sans-serif" }}>
                {link.label}
              </button>
            );
          })}
        </nav>

        {user ? (
          <div className="flex items-center gap-4">
            {isAdmin && (
              <button
                onClick={() => {
                  if (hasRunningContest) {
                    setNavToast("A contest is already running, stop that to create a new contest");
                    setTimeout(() => setNavToast(""), 3000);
                    return;
                  }
                  setLocation("/admin/addContest");
                }}
                className="text-sm font-medium bg-[#00C8C8] hover:bg-[#00b0b0] text-black px-4 py-2 rounded-lg transition-colors cursor-pointer"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Add Contest
              </button>
            )}
            {navToast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-white text-black px-5 py-3 text-sm font-medium shadow-lg">{navToast}</div>}
            <button onClick={() => {
                if (!hasRunningContest) {
                  setNavToast("No contest is running currently");
                  setTimeout(() => setNavToast(""), 3000);
                  return;
                }
                setLocation("/upload");
              }} className="text-sm font-medium bg-[#3a3a3a] hover:bg-[#454545] text-white px-4 py-2 rounded-lg transition-colors cursor-pointer" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Upload
            </button>
            <div className="relative" ref={dropRef}>
              <button onClick={() => setDropOpen((p) => !p)} className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity">
                <div style={{ width: 34, height: 34, borderRadius: "50%", overflow: "hidden", border: "2px solid #00C8C8", background: "#242424", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {user.avatar_url ? <img src={user.avatar_url} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <DefaultAvatar />}
                </div>
                <span className="text-sm text-white/80 font-medium" style={{ fontFamily: "'DM Sans', sans-serif" }}>{user.username}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" style={{ transform: dropOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {dropOpen && (
                <div style={{ position: "absolute", right: 0, top: "calc(100% + 10px)", background: "#1e1e1e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", minWidth: "160px", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.6)" }}>
                  <button onClick={() => { setLocation("/profile"); setDropOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 cursor-pointer transition-colors flex items-center gap-2.5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>
                    Profile
                  </button>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.07)" }} />
                  <button onClick={async () => { await signOut(); setDropOpen(false); }} className="w-full text-left px-4 py-3 text-sm text-white/70 hover:text-white hover:bg-white/5 cursor-pointer transition-colors flex items-center gap-2.5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button onClick={() => setLocation("/signin")} className="text-sm font-medium bg-[#00C8C8] hover:bg-[#00b0b0] text-black px-5 py-2 rounded-lg transition-colors cursor-pointer" style={{ fontFamily: "'DM Sans', sans-serif" }}>Sign In</button>
            <button onClick={() => setLocation("/signup")} className="text-sm font-medium bg-transparent hover:bg-white/5 text-white border border-white/30 hover:border-white/60 px-5 py-2 rounded-lg transition-colors cursor-pointer" style={{ fontFamily: "'DM Sans', sans-serif" }}>Sign Up</button>
          </div>
        )}
      </div>
    </header>
  );
}
