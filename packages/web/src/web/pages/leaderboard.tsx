import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";

interface Entry { rank: number; userId: string; username: string; avatar_url: string | null; votes: number; }
interface LeaderboardData { contest: { id: string; contestName: string } | null; entries: Entry[]; }
interface PastWinnersData { contests: { contestName: string; winners: { rank: number; username: string; votes: number }[] }[]; }

const avatarColors = ["#00C8C8", "#4f6ef7", "#a78bfa", "#34d399", "#fbbf24", "#f87171", "#60a5fa", "#fb923c", "#e879f9", "#2dd4bf"];
function getInitials(name: string) { return name.split(/[\s_]/).map((w) => w[0]).join("").toUpperCase().slice(0, 2); }
function Avatar({ name, avatar_url, size, color }: { name: string; avatar_url: string | null; size: number; color: string }) { return <div style={{ width: size, height: size, borderRadius: "50%", background: color + "22", border: `1px solid ${color}55`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>{avatar_url ? <img src={avatar_url} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: size * 0.35, fontWeight: 700, color }}>{getInitials(name)}</span>}</div>; }
function XButton({ onClick }: { onClick: () => void }) { return <button onClick={onClick} className="px-4 py-2 rounded-lg bg-[#00C8C8] hover:bg-[#00b3b3] text-black text-sm font-semibold transition-colors cursor-pointer">Past winners</button>; }

function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/8 ${className}`} />;
}

function SkeletonBlock() {
  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] p-4 space-y-3 animate-pulse">
      <SkeletonLine className="h-4 w-40" />
      <div className="space-y-2">
        <SkeletonLine className="h-10 w-full" />
        <SkeletonLine className="h-10 w-full" />
        <SkeletonLine className="h-10 w-full" />
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPast, setShowPast] = useState(false);
  const [past, setPast] = useState<PastWinnersData | null>(null);
  const [pastLoading, setPastLoading] = useState(false);

  useEffect(() => { fetch("/api/leaderboard").then((r) => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false)); }, []);
  const loadPast = async () => { if (past || pastLoading) return; setPastLoading(true); try { const res = await fetch("/api/past-winners"); setPast(await res.json()); } finally { setPastLoading(false); } };

  const podiumOrder = [1, 0, 2];
  const podiumEntries = [data?.entries[0], data?.entries[1], data?.entries[2]];
  const tableEntries = data?.entries.slice(3) ?? [];

  return <div className="min-h-screen bg-[#111111] text-white flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}><Navbar /><main className="flex-1 px-4 sm:px-8 py-10 max-w-5xl mx-auto w-full"><div className="mb-10 flex items-start justify-between gap-4"><h1 className="text-4xl sm:text-5xl font-normal text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Leaderboards{data?.contest?.contestName ? <span className="text-white"> FOR {data.contest.contestName}</span> : null}</h1><XButton onClick={() => { setShowPast(true); loadPast(); }} /></div>{loading ? (
        <>
          <div className="flex items-end justify-center gap-3 sm:gap-6 mb-12">
            {[160, 110, 80].map((h, i) => (
              <div key={i} className="flex flex-col items-center" style={{ width: 160 }}>
                <SkeletonLine className="w-12 h-12 rounded-full mb-3" />
                <SkeletonLine className="w-full rounded-t-xl" style={{ height: h }} />
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonLine key={i} className="h-12 w-full" />)}
          </div>
        </>
      ) : <><div className="flex items-end justify-center gap-3 sm:gap-6 mb-12">{podiumOrder.map((slot) => { const entry = podiumEntries[slot]; const colors = [{ bar: "#FFD700", glow: "rgba(255,215,0,0.3)", height: 160 }, { bar: "#C0C0C0", glow: "rgba(192,192,192,0.3)", height: 110 }, { bar: "#CD7F32", glow: "rgba(205,127,50,0.3)", height: 80 }][slot]; const color = entry ? avatarColors[(entry.rank - 1) % avatarColors.length] : "rgba(255,255,255,0.25)"; return <div key={slot} className="flex flex-col items-center" style={{ width: 160 }}><div className="flex flex-col items-center mb-3 gap-2"><span style={{ fontSize: 22 }}>{["🥇", "🥈", "🥉"][slot]}</span><Avatar name={entry?.username ?? ""} avatar_url={entry?.avatar_url ?? null} size={48} color={color} /><div className="text-center"><div className="text-sm font-semibold text-white truncate max-w-[140px]">{entry?.username ?? ""}</div></div></div><div style={{ width: "100%", height: colors.height, background: `linear-gradient(to top, ${colors.bar}cc, ${colors.bar}44)`, borderRadius: "10px 10px 0 0", border: `1px solid ${colors.bar}66`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 4, boxShadow: `0 -4px 24px ${colors.glow}` }}><span style={{ fontSize: slot === 0 ? 38 : 28, fontWeight: 900, color: "rgba(255,255,255,0.9)", fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>{slot + 1}</span><span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 500 }}>{entry ? `${entry.votes.toLocaleString()} votes` : "0 votes"}</span></div></div>;})}</div>{tableEntries.length > 0 && <div style={{ background: "#171717", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden" }}><div style={{ display: "grid", gridTemplateColumns: "52px 1fr auto", padding: "10px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}><div className="text-xs text-white/30 font-medium uppercase tracking-wider">Rank</div><div className="text-xs text-white/30 font-medium uppercase tracking-wider">Participant</div><div className="text-xs text-white/30 font-medium uppercase tracking-wider text-right">Votes</div></div>{tableEntries.map((entry) => { const color = avatarColors[(entry.rank - 1) % avatarColors.length]; return <div key={entry.userId} className="hover:bg-white/[0.03] transition-colors" style={{ display: "grid", gridTemplateColumns: "52px 1fr auto", padding: "12px 20px", borderBottom: entry === tableEntries[tableEntries.length - 1] ? "none" : "1px solid rgba(255,255,255,0.05)", alignItems: "center" }}><div className="text-sm font-bold" style={{ color: "rgba(255,255,255,0.4)" }}>#{entry.rank}</div><div className="flex items-center gap-3 min-w-0"><Avatar name={entry.username} avatar_url={entry.avatar_url} size={32} color={color} /><span className="text-sm text-white/90 font-medium truncate">{entry.username}</span></div><div className="text-sm font-semibold text-right" style={{ color }}>{entry.votes.toLocaleString()}</div></div>;})}</div>}</>}

      {showPast && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={() => setShowPast(false)}>
          <div className="w-full max-w-3xl rounded-2xl bg-[#171717] border border-white/10 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Past winners</h2>
                <p className="text-sm text-white/40">Recent 10 contests, top 3 winners</p>
              </div>
              <button onClick={() => setShowPast(false)} className="text-white/50 hover:text-white text-sm">Close</button>
            </div>
            <div className="max-h-[70vh] overflow-auto p-5 space-y-6">
              {pastLoading ? (
                <div className="space-y-4">
                  <SkeletonBlock />
                  <SkeletonBlock />
                  <SkeletonBlock />
                </div>
              ) : past?.contests?.length ? past.contests.map((contest) => (
                <div key={contest.contestName} className="rounded-xl border border-white/10 bg-[#141414] p-4">
                  <div className="text-sm uppercase tracking-[0.2em] text-white/35 mb-3">{contest.contestName}</div>
                  <div className="space-y-2">
                    {contest.winners.map((winner) => (
                      <div key={`${contest.contestName}-${winner.rank}`} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 text-white/60 font-semibold">#{winner.rank}</span>
                          <span className="text-white font-medium truncate">{winner.username}</span>
                        </div>
                        <div className="text-white/60 text-sm">{winner.votes.toLocaleString()} upvotes</div>
                      </div>
                    ))}
                  </div>
                </div>
              )) : <div className="py-12 text-center text-white/30">No past winners yet.</div>}
            </div>
          </div>
        </div>
      )}
    </main></div>;
}
