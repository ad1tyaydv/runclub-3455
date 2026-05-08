import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import Navbar from "../components/Navbar";
import { apiIsAdmin } from "../lib/api";

function XIcon() { return (<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 3H22l-6.76 7.72L23.2 21h-6.68l-5.23-6.64L5.5 21H2.4l7.27-8.31L.8 3h6.84l4.75 6.03L18.9 3Zm-1.17 16h1.72L6.67 4.9H4.83L17.73 19Z" /></svg>); }
function DefaultAvatar() { return (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>); }
function formatDateTime(value?: string) { if (!value) return ""; return new Date(value).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }); }
function DotsIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>; }
function TrashIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>; }
function EditIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>; }
function Spinner() { return <span className="inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />; }
function SkeletonLine({ className = "" }: { className?: string }) { return <div className={`animate-pulse rounded-lg bg-white/8 ${className}`} />; }
function ContestSkeleton() { return <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 space-y-4 animate-pulse"><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3 min-w-0"><SkeletonLine className="w-9 h-9 rounded-full shrink-0" /><div className="space-y-2 min-w-0"><SkeletonLine className="h-4 w-40" /><SkeletonLine className="h-3 w-24" /></div></div><SkeletonLine className="h-4 w-36" /></div><SkeletonLine className="h-56 w-full rounded-xl" /><div className="space-y-2"><SkeletonLine className="h-4 w-3/4" /><SkeletonLine className="h-4 w-5/6" /><SkeletonLine className="h-4 w-2/3" /></div><div className="flex items-center justify-between"><SkeletonLine className="h-4 w-52" /><SkeletonLine className="h-10 w-32 rounded-lg" /></div></div>; }
function UserRowSkeleton() { return <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 animate-pulse"><div className="flex items-center gap-3 min-w-0"><SkeletonLine className="w-8 h-4" /><SkeletonLine className="h-4 w-32" /></div><SkeletonLine className="h-4 w-16" /></div>; }
function getInitials(name: string) { return name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").toUpperCase().slice(0, 2); }
function Avatar({ name, avatar_url }: { name: string; avatar_url: string | null }) { return <div className="w-8 h-8 rounded-full overflow-hidden bg-[#242424] border border-white/10 flex items-center justify-center shrink-0">{avatar_url ? <img src={avatar_url} className="w-full h-full object-cover" /> : <span className="text-[10px] text-white/70 font-semibold">{getInitials(name)}</span>}</div>; }
function StatusBadge({ status }: { status: string }) { const running = status === "running"; return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${running ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20" : "bg-white/8 text-white/45 border border-white/10"}`}>{running ? "Running" : "Over"}</span>; }

export default function Contests() {
  const [, setLocation] = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);
  const [contests, setContests] = useState<any[]>([]);
  const [toast, setToast] = useState("");
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusChangingId, setStatusChangingId] = useState<string | null>(null);
  const [leaderboardOpenId, setLeaderboardOpenId] = useState<string | null>(null);
  const [leaderboardData, setLeaderboardData] = useState<Record<string, any>>({});
  const [leaderboardLoadingId, setLeaderboardLoadingId] = useState<string | null>(null);
  const [imageModalUrl, setImageModalUrl] = useState<string | null>(null);

  const refresh = async () => { const res = await fetch("/api/contests", { credentials: "include" }); const data = await res.json(); setContests(data.contests || []); };
  const showToast = (msg: string, duration = 3000) => { setToast(msg); setTimeout(() => setToast(""), duration); };

  const handleAddContest = async () => {
    const res = await fetch("/api/contests/running");
    const data = await res.json();
    if (data.contest) {
      showToast("A contest is already running, stop that to create a new contest");
      return;
    }
    setLocation("/admin/addContest");
  };
  useEffect(() => { apiIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false)); refresh(); }, []);

  const participate = async (contestId: string, alreadyJoined: boolean) => { if (alreadyJoined) { setToast("You have already participated in the contest"); setTimeout(() => setToast(""), 2500); return; } setJoiningId(contestId); try { const res = await fetch(`/api/contests/${contestId}/participate`, { method: "POST", credentials: "include" }); const data = await res.json(); if (!res.ok) { setToast(data.error || "Failed to join contest"); setTimeout(() => setToast(""), 2500); return; } setToast("You have successfully participated in the contest"); refresh(); setTimeout(() => setToast(""), 2500); } finally { setJoiningId(null); } };
  const deleteContest = async (contestId: string) => { if (deletingId) return; setDeletingId(contestId); try { const res = await fetch(`/api/admin/contests/${contestId}`, { method: "DELETE", credentials: "include" }); const data = await res.json(); if (!res.ok) { setToast(data.error || "Failed to delete contest"); setTimeout(() => setToast(""), 2500); return; } setToast("Contest deleted"); setOpenMenuId(null); await refresh(); setTimeout(() => setToast(""), 2000); } finally { setDeletingId(null); } };
  const changeContestStatus = async (contestId: string, nextStatus: "running" | "over") => { if (statusChangingId) return; setStatusChangingId(contestId); try { const res = await fetch(`/api/admin/contests/${contestId}/${nextStatus === "running" ? "start" : "stop"}`, { method: "POST", credentials: "include" }); const data = await res.json(); if (!res.ok) { setToast(data.error || "Failed to update contest status"); setTimeout(() => setToast(""), 2500); return; } setToast(nextStatus === "running" ? "Contest started" : "Contest stopped"); setOpenMenuId(null); await refresh(); setTimeout(() => setToast(""), 2000); } finally { setStatusChangingId(null); } };
  const openLeaderboard = async (contestId: string) => { setLeaderboardOpenId(contestId); if (leaderboardData[contestId]) return; setLeaderboardLoadingId(contestId); try { const res = await fetch(`/api/contests/${contestId}/leaderboard`); const data = await res.json(); setLeaderboardData((prev) => ({ ...prev, [contestId]: data })); } finally { setLeaderboardLoadingId(null); } };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col">
      <Navbar />
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-white text-black px-5 py-3 text-sm font-medium shadow-lg">{toast}</div>}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex items-center justify-between mb-8">
          <div><h1 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Syne', sans-serif" }}>Contests</h1><p className="text-white/40 text-sm">Running contests appear here.</p></div>
          {isAdmin && <button onClick={handleAddContest} className="px-4 py-2 rounded-lg bg-[#00C8C8] text-black font-semibold cursor-pointer">Add Contest</button>}
        </div>
        {contests.length === 0 ? <div className="space-y-6"><ContestSkeleton /><ContestSkeleton /><ContestSkeleton /></div> : <div className="space-y-6">{contests.map((contest) => { const joined = contest.user?.activeContestId === contest.id; const loadingJoin = joiningId === contest.id; const loadingDelete = deletingId === contest.id; return <div key={contest.id} className="relative rounded-2xl border border-white/10 bg-[#171717] p-5">{isAdmin && <div className="absolute top-4 right-4 z-20"><button onClick={() => setOpenMenuId(openMenuId === contest.id ? null : contest.id)} className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/80 cursor-pointer"><DotsIcon /></button>{openMenuId === contest.id && <div className="absolute right-0 mt-2 w-44 rounded-xl border border-white/10 bg-[#1d1d1d] shadow-2xl overflow-hidden">{contest.status === "running" ? <button onClick={() => changeContestStatus(contest.id, "over")} disabled={statusChangingId === contest.id} className="w-full px-4 py-3 flex items-center gap-2 text-sm text-white hover:bg-white/5 disabled:opacity-60 disabled:cursor-not-allowed">{statusChangingId === contest.id ? <Spinner /> : null}{statusChangingId === contest.id ? "Stopping..." : "Stop contest"}</button> : <button onClick={() => changeContestStatus(contest.id, "running")} disabled={statusChangingId === contest.id} className="w-full px-4 py-3 flex items-center gap-2 text-sm text-white hover:bg-white/5 disabled:opacity-60 disabled:cursor-not-allowed">{statusChangingId === contest.id ? <Spinner /> : null}{statusChangingId === contest.id ? "Starting..." : "Start contest"}</button>}<button onClick={() => { setOpenMenuId(null); setLocation(`/admin/editContest/${contest.id}`); }} className="w-full px-4 py-3 flex items-center gap-2 text-sm text-white hover:bg-white/5"><EditIcon />Edit</button><button onClick={() => deleteContest(contest.id)} disabled={loadingDelete || statusChangingId === contest.id} className="w-full px-4 py-3 flex items-center gap-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-60 disabled:cursor-not-allowed">{loadingDelete ? <Spinner /> : <TrashIcon />}{loadingDelete ? "Deleting..." : "Delete"}</button></div>}</div>}
        <div className="flex items-center justify-between gap-4 mb-4 pr-10"><div className="flex items-center gap-3 min-w-0"><div className="w-9 h-9 rounded-full overflow-hidden bg-[#242424] border border-white/10 flex items-center justify-center shrink-0">{contest.user?.avatar_url ? <img src={contest.user.avatar_url} className="w-full h-full object-cover" /> : <DefaultAvatar />}</div><span className="text-sm sm:text-base font-medium text-white/85 truncate">{contest.user?.username ?? "Unknown"}</span><a href={contest.xUrl} target="_blank" rel="noreferrer noopener" className="text-white/70 hover:text-white transition-colors shrink-0"><XIcon /></a><span className="text-xs text-white/35 whitespace-nowrap">{new Date(contest.created_at).toLocaleDateString()}</span><StatusBadge status={contest.status} /></div><div className="text-sm sm:text-base text-white/80 font-medium whitespace-nowrap text-right">{contest.startDate ? `Starts ${formatDateTime(contest.startDate)}` : ""}{contest.startDate && contest.endDate ? " · " : ""}{contest.endDate ? `Ends ${formatDateTime(contest.endDate)}` : ""}</div></div><div className="rounded-xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center" style={{ minHeight: 280 }}><img src={contest.imageUrl} alt="contest" className="w-full h-full object-contain" /></div><p className="mt-4 text-white/70 leading-7">{contest.description}</p><p className="mt-3 text-white/55 leading-7 text-sm">Rules: {contest.rules}</p><div className="mt-4 flex items-center justify-between gap-3"><div className="text-white/45 text-sm">Participants: {contest.participants ?? 0} · Max project per user: {contest.maxProjectsPerUser ?? 1}</div><div className="flex items-center gap-3"><Link href={`/projects/${contest.id}`} className="px-4 py-2 rounded-lg bg-white/8 hover:bg-white/12 text-white font-semibold cursor-pointer transition-colors">View Projects</Link><button onClick={() => openLeaderboard(contest.id)} className="px-4 py-2 rounded-lg bg-white/8 hover:bg-white/12 text-white font-semibold cursor-pointer transition-colors">Leaderboard</button><button onClick={() => participate(contest.id, joined)} disabled={loadingJoin} className="px-4 py-2 rounded-lg bg-[#00C8C8] text-black font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">{loadingJoin ? "Joining..." : joined ? "Joined" : "Participate"}</button></div></div><div className="mt-5 rounded-xl border border-white/10 bg-[#151515] p-4"><div className="text-white/60 text-sm">Upvoting</div><div className="text-white text-lg font-semibold">Votes are handled on the Projects page</div></div></div>;})}</div>}
      </main>
      {imageModalUrl && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setImageModalUrl(null)}>
          <div className="max-w-[92vw] max-h-[92vh]" onClick={(e) => e.stopPropagation()}>
            <img src={imageModalUrl} alt="contest preview" className="max-w-[92vw] max-h-[92vh] object-contain rounded-2xl shadow-2xl border border-white/10" />
          </div>
        </div>
      )}

      {leaderboardOpenId && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={() => setLeaderboardOpenId(null)}>
          <div className="w-full max-w-2xl rounded-2xl bg-[#171717] border border-white/10 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Leaderboard</h2>
                <p className="text-sm text-white/40">Contest participants sorted by votes</p>
              </div>
              <button onClick={() => setLeaderboardOpenId(null)} className="text-white/50 hover:text-white text-sm">Close</button>
            </div>
            <div className="p-5 max-h-[70vh] overflow-auto space-y-3">
              {leaderboardLoadingId === leaderboardOpenId ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="rounded-lg bg-white/[0.03] px-3 py-2 animate-pulse flex items-center justify-between"><div className="flex items-center gap-3"><SkeletonLine className="h-4 w-8" /><SkeletonLine className="h-4 w-40" /></div><SkeletonLine className="h-4 w-16" /></div>)}</div>
              ) : leaderboardData[leaderboardOpenId]?.entries?.length ? (
                <>
                  <div className="mb-4 text-sm uppercase tracking-[0.2em] text-white/35">{leaderboardData[leaderboardOpenId].contest.contestName}</div>
                  <div className="space-y-2">
                    {leaderboardData[leaderboardOpenId].entries.map((entry: any) => (
                      <div key={entry.userId} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 border border-white/5">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 text-white/60 font-semibold">#{entry.rank}</span>
                          <Avatar name={entry.username} avatar_url={entry.avatar_url} />
                          <span className="text-white font-medium truncate">{entry.username}</span>
                        </div>
                        <div className="text-white/60 text-sm whitespace-nowrap">{entry.votes.toLocaleString()} votes</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-white/30">No participants yet.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
