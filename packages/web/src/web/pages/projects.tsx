import { useState, useEffect, useMemo } from "react";
import { useLocation, useRoute } from "wouter";
import Navbar from "../components/Navbar";
import { apiIsAdmin } from "../lib/api";

function DotsIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>;
}

function TrashIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>;
}

function Spinner() {
  return <span className="inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />;
}
function SkeletonLine({ className = "" }: { className?: string }) { return <div className={`animate-pulse rounded-lg bg-white/10 ${className}`} />; }
function ProjectSkeleton() { return <div className="relative w-full rounded-2xl border border-white/15 bg-[#171717] px-4 py-5 sm:px-5 sm:py-6 min-h-[240px] overflow-hidden"><div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent animate-pulse" /><div className="relative z-10 mb-3"><SkeletonLine className="h-3 w-28" /></div><div className="relative z-10 grid grid-cols-[120px_1fr_92px] sm:grid-cols-[190px_1fr_100px] gap-5 items-stretch h-full"><SkeletonLine className="w-[120px] sm:w-[190px] h-[170px] sm:h-[180px] rounded-xl shrink-0 self-center" /><div className="min-w-0 flex flex-col justify-center pr-2 space-y-3"><div className="flex items-center gap-3 mb-3 min-w-0"><SkeletonLine className="w-9 h-9 rounded-full shrink-0" /><div className="space-y-2 flex-1 min-w-0"><SkeletonLine className="h-4 w-40" /><SkeletonLine className="h-3 w-24" /></div></div><SkeletonLine className="h-6 w-3/4" /><SkeletonLine className="h-4 w-full" /><SkeletonLine className="h-4 w-5/6" /></div><div className="justify-self-end flex flex-col items-center justify-center h-full"><SkeletonLine className="w-[78px] h-[78px] rounded-full" /><SkeletonLine className="h-4 w-8 mt-3" /><SkeletonLine className="h-3 w-14 mt-2" /></div></div></div>; }

const PROJECTS_PER_PAGE = 15;

interface Project {
  id: string;
  name: string;
  description: string;
  photoUrls: string[];
  xUrl: string;
  contestName: string | null;
  upvotes?: number;
  created_at: string;
  user: { username: string; avatar_url: string | null };
}

function DefaultAvatar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.9 3H22l-6.76 7.72L23.2 21h-6.68l-5.23-6.64L5.5 21H2.4l7.27-8.31L.8 3h6.84l4.75 6.03L18.9 3Zm-1.17 16h1.72L6.67 4.9H4.83L17.73 19Z" />
    </svg>
  );
}

function UpvoteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </svg>
  );
}

export default function Projects() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/projects/:contestId");
  const contestId = params?.contestId ?? null;
  const [showPreviousPrompt, setShowPreviousPrompt] = useState(false);
  const [previousContestId, setPreviousContestId] = useState<string | null>(null);
  const [promptText, setPromptText] = useState<string | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [votingId, setVotingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [activeContestName, setActiveContestName] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [votesModalProject, setVotesModalProject] = useState<Project | null>(null);
  const [projectVotes, setProjectVotes] = useState<Record<string, any[]>>({});
  const [votesLoadingId, setVotesLoadingId] = useState<string | null>(null);
  const [votingStartDate, setVotingStartDate] = useState<Date | null>(null);

  useEffect(() => {
    apiIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false));
    fetchActiveContestName();
    // fetch running contest voting dates
    fetch("/api/contests/running")
      .then((r) => r.json())
      .then((d) => {
        if (d.contest?.votingStartDate) setVotingStartDate(new Date(d.contest.votingStartDate));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!contestId) {
      const go = async () => {
        try {
          const res = await fetch("/api/contests/running");
          const data = await res.json();
          if (data.contest?.id) {
            setLocation(`/projects/${data.contest.id}`);
            return;
          }
          const prevRes = await fetch("/api/contests/previous");
          const prevData = await prevRes.json();
          if (prevData.contest?.id) {
            setPreviousContestId(prevData.contest.id);
            setPromptText("Currently no contest is running, View Previous contest projects");
            setShowPreviousPrompt(true);
            setLoading(false);
          }
        } catch {}
      };
      go();
      return;
    }
    fetchProjects(currentPage);
  }, [currentPage, contestId]);

  const fetchActiveContestName = async () => {
    try {
      const res = await fetch("/api/contests");
      const data = await res.json();
      const contestList: { contestName: string; startDate: string; endDate: string }[] = data.contests || [];
      const now = Date.now();
      const active = contestList.find(
        (c) => new Date(c.startDate).getTime() <= now && new Date(c.endDate).getTime() >= now
      );
      if (active) {
        setActiveContestName(active.contestName);
      } else if (contestList.length > 0) {
        setActiveContestName(contestList[0].contestName);
      }
    } catch {}
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const fetchProjects = async (page: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects${contestId ? `?contestId=${contestId}` : ""}&page=${page}&limit=${PROJECTS_PER_PAGE}`);
      const data = await res.json();
      const sorted = [...(data.projects || [])].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setProjects(sorted);
      setTotalPages(Math.max(1, Math.ceil(data.total / PROJECTS_PER_PAGE)));
      fetchVoteStatuses(sorted.map((p: Project) => p.id));
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      window.requestAnimationFrame(() => setLoading(false));
    }
  };

  const fetchVoteStatuses = async (projectIds: string[]) => {
    try {
      const results = await Promise.all(projectIds.map((id) => fetch(`/api/projects/${id}/vote`, { credentials: "include" }).then((r) => r.json()).then((d) => ({ id, voted: !!d.voted })).catch(() => ({ id, voted: false }))));
      setVotedIds(new Set(results.filter((r) => r.voted).map((r) => r.id)));
    } catch {}
  };

  const openVotes = async (project: Project) => {
    setVotesModalProject(project);
    if (projectVotes[project.id]) return;
    setVotesLoadingId(project.id);
    try {
      const res = await fetch(`/api/projects/${project.id}/votes`);
      const data = await res.json();
      setProjectVotes((prev) => ({ ...prev, [project.id]: data.votes || [] }));
    } finally {
      setVotesLoadingId(null);
    }
  };

  const closeVotes = () => setVotesModalProject(null);

  const deleteProject = async (projectId: string) => {
    if (deletingId) return;
    setDeletingId(projectId);
    try {
      const res = await fetch(`/api/admin/projects/${projectId}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to delete project");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setOpenMenuId(null);
      showToast("Project deleted");
    } catch {
      showToast("Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  };

  const handleVote = async (projectId: string) => {
    if (votingId) return;
    if (votingStartDate && new Date() < votingStartDate) {
      showToast("Voting hasn't started yet");
      return;
    }
    const wasVoted = votedIds.has(projectId);
    if (!wasVoted && votedIds.size > 0) {
      showToast("You have already upvoted another project");
      return;
    }
    setVotingId(projectId);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, upvotes: (p.upvotes ?? 0) + (wasVoted ? -1 : 1) } : p)));
    setVotedIds((prev) => { const next = new Set(prev); wasVoted ? next.delete(projectId) : next.add(projectId); return next; });
    try {
      const res = await fetch(`/api/projects/${projectId}/vote`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (!res.ok) {
        setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, upvotes: (p.upvotes ?? 0) + (wasVoted ? 1 : -1) } : p)));
        setVotedIds((prev) => { const next = new Set(prev); wasVoted ? next.add(projectId) : next.delete(projectId); return next; });
        showToast(data.error || "Vote failed");
      } else {
        setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, upvotes: data.upvotes } : p)));
        setVotedIds((prev) => { const next = new Set(prev); data.voted ? next.add(projectId) : next.delete(projectId); return next; });
      }
    } catch {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, upvotes: (p.upvotes ?? 0) + (wasVoted ? 1 : -1) } : p)));
      setVotedIds((prev) => { const next = new Set(prev); wasVoted ? next.add(projectId) : next.delete(projectId); return next; });
      showToast("Vote failed");
    } finally {
      setVotingId(null);
    }
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((project) => project.name.toLowerCase().includes(q) || project.user.username.toLowerCase().includes(q));
  }, [projects, search]);

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full bg-white text-black px-5 py-3 text-sm font-medium shadow-lg">{toast}</div>}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8 sm:mb-10">
          <div className="flex items-end gap-3 flex-wrap">
            <h1 className="text-4xl sm:text-5xl font-normal text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              {contestId ? <>Projects{activeContestName ? <span className="text-white"> for {activeContestName}</span> : null}</> : <>Projects</>}
            </h1>
          </div>
          <div className="max-w-xl mt-5">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username or project name" className="w-full rounded-xl border border-white/10 bg-[#171717] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-white/25" />
          </div>
        </div>
        {showPreviousPrompt ? (
          <div className="min-h-[40vh] flex flex-col items-center justify-center text-center px-4">
            <div className="text-white text-lg sm:text-xl font-medium max-w-2xl">Currently no contest is running, View all the previous contest projects from the Contests page</div>
            <button
              onClick={() => setLocation("/contests")}
              className="mt-5 px-5 py-2 rounded-lg bg-[#00C8C8] text-black font-semibold cursor-pointer hover:bg-[#00b0b0] transition-colors"
            >
              View
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-5 mb-10">
            <ProjectSkeleton />
            <ProjectSkeleton />
            <ProjectSkeleton />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-white/30">No projects found</div>
        ) : (
          <div className="space-y-5 mb-10">
            {filteredProjects.map((project) => (
              <div key={project.id} className="relative w-full rounded-2xl border border-white/15 bg-[#171717] px-4 py-5 sm:px-5 sm:py-6 min-h-[220px]">
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-20">
                    <button type="button" onClick={() => setOpenMenuId(openMenuId === project.id ? null : project.id)} className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/80 cursor-pointer">
                      <DotsIcon />
                    </button>
                    {openMenuId === project.id && (
                      <div className="absolute right-0 mt-2 w-40 rounded-xl border border-white/10 bg-[#1d1d1d] shadow-2xl overflow-hidden">
                        <button type="button" onClick={() => deleteProject(project.id)} disabled={deletingId === project.id} className="w-full px-4 py-3 flex items-center gap-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-60 disabled:cursor-not-allowed">
                          {deletingId === project.id ? <Spinner /> : <TrashIcon />}
                          {deletingId === project.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {project.contestName && <div className="mb-3 text-xs uppercase tracking-[0.25em] text-white/35 pr-10">{project.contestName}</div>}
                <div className="grid grid-cols-[120px_1fr_92px] sm:grid-cols-[190px_1fr_100px] gap-5 items-stretch h-full">
                  <div className="w-[120px] sm:w-[190px] h-[170px] sm:h-[180px] rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0 self-center">{project.photoUrls[0] ? <img src={project.photoUrls[0]} alt={project.name} className="w-full h-full object-cover" /> : null}</div>
                  <div className="min-w-0 flex flex-col justify-center pr-2">
                    <div className="flex items-center gap-3 mb-3 min-w-0">
                      <div className="w-9 h-9 rounded-full overflow-hidden bg-[#242424] border border-white/10 flex items-center justify-center shrink-0">{project.user.avatar_url ? <img src={project.user.avatar_url} alt={project.user.username} className="w-full h-full object-cover" /> : <DefaultAvatar />}</div>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg sm:text-xl font-medium text-white truncate">{project.user.username}</span>
                        <a href={project.xUrl} target="_blank" rel="noreferrer noopener" className="text-white/75 hover:text-white transition-colors shrink-0" aria-label={`Open ${project.user.username}'s X link`} onClick={(e) => e.stopPropagation()}><XIcon /></a>
                        <span className="text-xs text-white/35 whitespace-nowrap">{new Date(project.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-white mb-3">{project.name}</h3>
                    <p className="text-sm sm:text-[15px] leading-6 text-white/65 max-w-3xl">{project.description}</p>
                  </div>
                  <div className="justify-self-end flex flex-col items-center justify-center h-full">
                    <button type="button" onClick={() => handleVote(project.id)} disabled={votingId === project.id} className={`w-[78px] h-[78px] rounded-full border transition-colors flex items-center justify-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${votedIds.has(project.id) ? "border-white/60 bg-white text-[#111]" : "border-white/20 bg-[#1d1d1d] hover:bg-white/6 text-white"}`} aria-label={votedIds.has(project.id) ? "Remove upvote" : "Upvote project"}><UpvoteIcon /></button>
                    <div className="mt-3 text-center space-y-2">
                      <div className="text-base font-semibold text-white">{project.upvotes ?? 0}</div>
                      <div className="text-[11px] uppercase tracking-[0.2em] text-white/35">upvotes</div>
                      <button onClick={() => openVotes(project)} className="px-4 py-2 rounded-lg bg-[#00C8C8] text-black text-sm font-semibold cursor-pointer hover:bg-[#00b0b0] transition-colors">View Upvotes</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-4 py-2 rounded-lg text-sm font-medium bg-white/8 hover:bg-white/12 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">← Prev</button>
            <span className="text-white/50 text-sm">Page {currentPage} of {totalPages}</span>
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-4 py-2 rounded-lg text-sm font-medium bg-white/8 hover:bg-white/12 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">Next →</button>
          </div>
        )}
      </main>
      {votesModalProject && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={() => setVotesModalProject(null)}>
          <div className="w-full max-w-xl rounded-2xl bg-[#171717] border border-white/10 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">{votesModalProject.name}</h2>
                <p className="text-sm text-white/40">All votes for this project</p>
              </div>
              <button onClick={() => setVotesModalProject(null)} className="text-white/50 hover:text-white text-sm">Close</button>
            </div>
            <div className="p-5 max-h-[70vh] overflow-auto space-y-3">
              {votesLoadingId === votesModalProject.id ? (
                <div className="space-y-3">
                  <ProjectSkeleton />
                </div>
              ) : (projectVotes[votesModalProject.id] || []).length ? (
                projectVotes[votesModalProject.id].map((vote: any, idx: number) => (
                  <div key={`${vote.userId}-${idx}`} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#242424] border border-white/10 flex items-center justify-center shrink-0">
                      {vote.avatar_url ? <img src={vote.avatar_url} alt={vote.username} className="w-full h-full object-cover" /> : <DefaultAvatar />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-white font-medium truncate">{vote.username}</div>
                      <div className="text-white/40 text-xs">{new Date(vote.voted_at).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-white/30">No votes yet.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
