import { Hono } from "hono";
import { cors } from "hono/cors";
import { setCookie, deleteCookie, getCookie } from "hono/cookie";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq, or, desc } from "drizzle-orm";
import { database } from "./database/index";
import { users, projects, images, contests, contestParticipants, contestProjectVotes } from "./database/schema";
import { createId } from "@paralleldrive/cuid2";

const app = new Hono().basePath("api");
app.use(cors({ origin: "*", credentials: true }));
const COOKIE_NAME = "rc_token";
const COOKIE_OPTS = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "Lax" as const, path: "/", maxAge: 60 * 60 * 24 * 30 };
async function authMiddleware(c: any, next: any) { const token = getCookie(c, COOKIE_NAME); if (!token) return c.json({ error: "Unauthorized" }, 401); try { const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }; c.set("userId", payload.id); await next(); } catch { return c.json({ error: "Invalid token" }, 401); } }
async function adminMiddleware(c: any, next: any) { const token = getCookie(c, COOKIE_NAME); if (!token) return c.json({ error: "Unauthorized" }, 401); try { const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }; const rows = await database.select({ role: users.role }).from(users).where(eq(users.id, payload.id)); if (!rows[0] || rows[0].role !== "ADMIN") return c.json({ error: "Forbidden" }, 403); c.set("userId", payload.id); await next(); } catch { return c.json({ error: "Invalid token" }, 401); } }
async function storeImage(file: File, maxBytes: number): Promise<string> { if (file.size > maxBytes) throw new Error(`Image must be under ${Math.round(maxBytes / 1024)}KB`); const buffer = Buffer.from(await file.arrayBuffer()); const id = createId(); await database.insert(images).values({ id, data: buffer.toString("base64"), content_type: file.type }); return `/api/images/${id}`; }
app.get("/images/:id", async (c) => { const id = c.req.param("id"); const rows = await database.select().from(images).where(eq(images.id, id)); const img = rows[0]; if (!img) return c.text("Not found", 404); return new Response(Buffer.from(img.data, "base64"), { headers: { "Content-Type": img.content_type, "Cache-Control": "public, max-age=86400" } }); });
app.post("/auth/signup", async (c) => { const { username, email, password } = await c.req.json(); if (!username || !email || !password) return c.json({ error: "All fields required" }, 400); const existing = await database.select().from(users).where(or(eq(users.email, email), eq(users.username, username))); if (existing.length) return c.json({ error: existing[0].email === email ? "Email already in use" : "Username already taken" }, 400); const id = createId(); const hashed = await bcrypt.hash(password, 10); const inserted = await database.insert(users).values({ id, username, email, password: hashed, role: "USER" }).returning(); const user = inserted[0]; const token = jwt.sign({ id }, process.env.JWT_SECRET!, { expiresIn: "30d" }); setCookie(c, COOKIE_NAME, token, COOKIE_OPTS); return c.json({ user: { id: user.id, username: user.username, email: user.email, avatar_url: user.avatar_url, role: user.role, activeContestId: user.activeContestId } }, 200); });
app.post("/auth/signin", async (c) => { const { email, password } = await c.req.json(); const rows = await database.select().from(users).where(eq(users.email, email)); const user = rows[0]; if (!user) return c.json({ error: "Invalid email or password" }, 401); if (!(await bcrypt.compare(password, user.password))) return c.json({ error: "Invalid email or password" }, 401); const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: "30d" }); setCookie(c, COOKIE_NAME, token, COOKIE_OPTS); return c.json({ user: { id: user.id, username: user.username, email: user.email, avatar_url: user.avatar_url, role: user.role, activeContestId: user.activeContestId } }, 200); });
app.post("/auth/signout", (c) => { deleteCookie(c, COOKIE_NAME, { path: "/" }); return c.json({ success: true }, 200); });
app.get("/auth/me", authMiddleware, async (c) => { const userId = c.get("userId"); const rows = await database.select().from(users).where(eq(users.id, userId)); const user = rows[0]; if (!user) return c.json({ error: "User not found" }, 404); return c.json({ id: user.id, username: user.username, email: user.email, avatar_url: user.avatar_url, role: user.role, activeContestId: user.activeContestId, created_at: user.created_at }, 200); });
app.post("/auth/avatar", authMiddleware, async (c) => { const userId = c.get("userId"); const formData = await c.req.formData(); const file = formData.get("avatar") as File | null; if (!file) return c.json({ error: "No file provided" }, 400); const row = await database.select({ avatar_url: users.avatar_url }).from(users).where(eq(users.id, userId)); const old = row[0]?.avatar_url; if (old?.startsWith("/api/images/")) await database.delete(images).where(eq(images.id, old.replace("/api/images/", "").split("?")[0])).catch(() => {}); const proxyUrl = await storeImage(file, 2 * 1024 * 1024); await database.update(users).set({ avatar_url: proxyUrl }).where(eq(users.id, userId)); return c.json({ avatar_url: proxyUrl }, 200); });
app.delete("/auth/account", authMiddleware, async (c) => { const userId = c.get("userId"); const rows = await database.select().from(users).where(eq(users.id, userId)); const user = rows[0]; if (!user) return c.json({ error: "User not found" }, 404); if (user.avatar_url?.startsWith("/api/images/")) await database.delete(images).where(eq(images.id, user.avatar_url.replace("/api/images/", "").split("?")[0])).catch(() => {}); await database.delete(users).where(eq(users.id, userId)); deleteCookie(c, COOKIE_NAME, { path: "/" }); return c.json({ success: true }, 200); });
app.get("/admin/me", adminMiddleware, async (c) => c.json({ isAdmin: true }, 200));
app.post("/projects/upload-photo", authMiddleware, async (c) => { const formData = await c.req.formData(); const file = formData.get("file") as File | null; if (!file) return c.json({ error: "No file provided" }, 400); return c.json({ url: await storeImage(file, 5 * 1024 * 1024) }, 200); });
app.post("/projects", authMiddleware, async (c) => { const userId = c.get("userId"); const { name, description, photoUrls, xUrl } = await c.req.json(); if (!name || !description || !photoUrls || !xUrl) return c.json({ error: "Missing required fields" }, 400); const id = createId(); const inserted = await database.insert(projects).values({ id, userId, name, description, photoUrls: JSON.stringify(photoUrls), xUrl }).returning(); const project = inserted[0]; const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url, role: users.role }).from(users).where(eq(users.id, userId)); const user = userRows[0]; return c.json({ ...project, photoUrls, user }, 200); });
app.post("/admin/contests", adminMiddleware, async (c) => { const userId = c.get("userId"); const { contestName, description, rules, maxProjectsPerUser, imageUrl, xUrl, startDate, endDate, votingStartDate, votingEndDate, status } = await c.req.json(); if (!contestName || !description || !rules || !imageUrl || !xUrl || !startDate || !endDate) return c.json({ error: "Missing required fields" }, 400); const id = createId(); const inserted = await database.insert(contests).values({ id, userId, contestName, description, rules, imageUrl, xUrl, startDate: new Date(startDate), endDate: new Date(endDate), votingStartDate: votingStartDate ? new Date(votingStartDate) : null, votingEndDate: votingEndDate ? new Date(votingEndDate) : null, status: status || "running", maxProjectsPerUser: Number(maxProjectsPerUser || 1) }).returning(); return c.json(inserted[0], 200); });
app.get("/contests", async (c) => { const rows = await database.select().from(contests).orderBy(desc(contests.created_at)); const enriched = await Promise.all(rows.map(async (contest) => { const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url, role: users.role, activeContestId: users.activeContestId }).from(users).where(eq(users.id, contest.userId)); const partRows = await database.select({ id: contestParticipants.id }).from(contestParticipants).where(eq(contestParticipants.contestId, contest.id)); return { ...contest, participants: partRows.length, user: userRows[0] ?? null }; })); return c.json({ contests: enriched }, 200); });
app.get("/contests/running", async (c) => { const rows = await database.select().from(contests).orderBy(desc(contests.created_at)); const running = rows.find((contest) => contest.status === "running") ?? null; return c.json({ contest: running }, 200); });
app.get("/contests/previous", async (c) => { const rows = await database.select().from(contests).orderBy(desc(contests.created_at)); const prev = rows.find((contest) => contest.status === "over") ?? rows[0] ?? null; return c.json({ contest: prev }, 200); });
app.post("/contests/:id/participate", authMiddleware, async (c) => { const userId = c.get("userId"); const contestId = c.req.param("id"); const contestRows = await database.select().from(contests).where(eq(contests.id, contestId)); const contest = contestRows[0]; if (!contest) return c.json({ error: "Contest not found" }, 404); const userRows = await database.select().from(users).where(eq(users.id, userId)); const user = userRows[0]; if (user?.activeContestId) { if (user.activeContestId === contestId) return c.json({ error: "You have already participated in the contest" }, 400); const activeContestRows = await database.select().from(contests).where(eq(contests.id, user.activeContestId)); const activeContest = activeContestRows[0]; if (activeContest && new Date(activeContest.endDate).getTime() > Date.now()) return c.json({ error: "You are already participating in an active contest" }, 400); }
  await database.update(users).set({ activeContestId: contestId }).where(eq(users.id, userId));
  const existing = await database.select().from(contestParticipants).where(eq(contestParticipants.userId, userId));
  if (existing.length) await database.delete(contestParticipants).where(eq(contestParticipants.userId, userId));
  const id = createId();
  await database.insert(contestParticipants).values({ id, contestId, userId });
  return c.json({ success: true }, 200);
});
app.post("/contests/:contestId/projects/:projectId/vote", authMiddleware, async (c) => { const userId = c.get("userId"); const contestId = c.req.param("contestId"); const projectId = c.req.param("projectId"); const projectRows = await database.select().from(projects).where(eq(projects.id, projectId)); const project = projectRows[0]; if (!project) return c.json({ error: "Project not found" }, 404); const existingVote = await database.select().from(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); const myVote = existingVote.find((v) => v.contestId === contestId); if (myVote && myVote.projectId === projectId) { await database.delete(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); const newCount = Math.max(0, project.upvotes - 1); await database.update(projects).set({ upvotes: newCount }).where(eq(projects.id, projectId)); return c.json({ voted: false, upvotes: newCount }, 200); } if (myVote && myVote.projectId !== projectId) return c.json({ error: "You can only upvote one project in this contest" }, 400); const id = createId(); await database.insert(contestProjectVotes).values({ id, contestId, projectId, userId }); const newCount = project.upvotes + 1; await database.update(projects).set({ upvotes: newCount }).where(eq(projects.id, projectId)); return c.json({ voted: true, upvotes: newCount }, 200); });
app.get("/contests/:contestId/projects/:projectId/vote", authMiddleware, async (c) => { const userId = c.get("userId"); const contestId = c.req.param("contestId"); const projectId = c.req.param("projectId"); const rows = await database.select().from(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); return c.json({ voted: rows.some((r) => r.contestId === contestId && r.projectId === projectId) }, 200); });
app.get("/contests/:id/participation", authMiddleware, async (c) => { const userId = c.get("userId"); const contestId = c.req.param("id"); const rows = await database.select().from(contestParticipants).where(eq(contestParticipants.userId, userId)); return c.json({ participating: rows.some((r) => r.contestId === contestId) }, 200); });
app.delete("/admin/projects/:id", adminMiddleware, async (c) => { const id = c.req.param("id"); await database.delete(projects).where(eq(projects.id, id)); return c.json({ success: true }, 200); });
app.put("/admin/contests/:id", adminMiddleware, async (c) => { const id = c.req.param("id"); const { contestName, description, rules, maxProjectsPerUser, imageUrl, xUrl, startDate, endDate, votingStartDate, votingEndDate } = await c.req.json(); if (!contestName || !description || !rules || !imageUrl || !xUrl || !startDate || !endDate) return c.json({ error: "Missing required fields" }, 400); const updated = await database.update(contests).set({ contestName, description, rules, imageUrl, xUrl, startDate: new Date(startDate), endDate: new Date(endDate), votingStartDate: votingStartDate ? new Date(votingStartDate) : null, votingEndDate: votingEndDate ? new Date(votingEndDate) : null, maxProjectsPerUser: Number(maxProjectsPerUser || 1) }).where(eq(contests.id, id)).returning(); return c.json(updated[0], 200); });
app.delete("/admin/contests/:id", adminMiddleware, async (c) => { const id = c.req.param("id"); await database.delete(contests).where(eq(contests.id, id)); return c.json({ success: true }, 200); });
app.post("/admin/contests/:id/start", adminMiddleware, async (c) => { const id = c.req.param("id"); const runningRows = await database.select().from(contests).where(eq(contests.status, "running")); const anotherRunning = runningRows.find((ct) => ct.id !== id); if (anotherRunning) return c.json({ error: "Another contest is still running, stop that to start this contest" }, 400); await database.update(contests).set({ status: "running" }).where(eq(contests.id, id)); return c.json({ success: true }, 200); });
app.post("/admin/contests/:id/stop", adminMiddleware, async (c) => { const id = c.req.param("id"); await database.update(contests).set({ status: "over" }).where(eq(contests.id, id)); return c.json({ success: true }, 200); });
app.get("/projects", async (c) => { const page = parseInt(c.req.query("page") ?? "1"); const limit = parseInt(c.req.query("limit") ?? "15"); const contestId = c.req.query("contestId"); const offset = (page - 1) * limit; const allProjects = await database.select().from(projects).orderBy(desc(projects.created_at)); const contestParticipantRows = contestId ? await database.select({ userId: contestParticipants.userId }).from(contestParticipants).where(eq(contestParticipants.contestId, contestId)) : []; const allowedUserIds = contestId ? new Set(contestParticipantRows.map((p) => p.userId)) : null; const filtered = contestId ? allProjects.filter((project) => allowedUserIds?.has(project.userId)) : allProjects; const total = filtered.length; const pagedProjects = contestId ? filtered : filtered.slice(offset, offset + limit); const projectsWithUsers = await Promise.all(pagedProjects.map(async (project) => { const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url, role: users.role }).from(users).where(eq(users.id, project.userId)); const contestRows = await database.select({ contestName: contests.contestName }).from(contests).where(eq(contests.userId, project.userId)).orderBy(desc(contests.created_at)).limit(1); return { ...project, contestName: contestRows[0]?.contestName ?? null, photoUrls: JSON.parse(project.photoUrls || "[]"), user: userRows[0] ?? null }; })); return c.json({ projects: projectsWithUsers, total }, 200); });
app.post("/projects/:id/vote", authMiddleware, async (c) => { const userId = c.get("userId"); const projectId = c.req.param("id"); const projectRows = await database.select().from(projects).where(eq(projects.id, projectId)); const project = projectRows[0]; if (!project) return c.json({ error: "Project not found" }, 404); const contestRows = await database.select().from(contestParticipants).where(eq(contestParticipants.userId, userId)); if (!contestRows.length) return c.json({ error: "You must participate in a contest to vote" }, 400); const contestId = contestRows[0].contestId; const existingVote = await database.select().from(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); const sameProjectVote = existingVote.find((v) => v.projectId === projectId); if (sameProjectVote) { await database.delete(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); const newCount = Math.max(0, project.upvotes - 1); await database.update(projects).set({ upvotes: newCount }).where(eq(projects.id, projectId)); return c.json({ voted: false, upvotes: newCount }, 200); } if (existingVote.length && existingVote.some((v) => v.contestId === contestId && v.projectId !== projectId)) return c.json({ error: "You can only upvote one project in this contest" }, 400); const id = createId(); await database.insert(contestProjectVotes).values({ id, contestId, projectId, userId }); const newCount = project.upvotes + 1; await database.update(projects).set({ upvotes: newCount }).where(eq(projects.id, projectId)); return c.json({ voted: true, upvotes: newCount }, 200); });
app.get("/projects/:id/vote", authMiddleware, async (c) => { const userId = c.get("userId"); const projectId = c.req.param("id"); const rows = await database.select().from(contestProjectVotes).where(eq(contestProjectVotes.userId, userId)); return c.json({ voted: rows.some((r) => r.projectId === projectId) }, 200); });
app.get("/projects/:id/votes", async (c) => {
  const projectId = c.req.param("id");
  const voteRows = await database.select({ userId: contestProjectVotes.userId, created_at: contestProjectVotes.created_at, projectId: contestProjectVotes.projectId }).from(contestProjectVotes).where(eq(contestProjectVotes.projectId, projectId));
  const usersWithMeta = await Promise.all(voteRows.map(async (vote) => {
    const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url }).from(users).where(eq(users.id, vote.userId));
    const user = userRows[0];
    return { userId: vote.userId, username: user?.username ?? "Unknown", avatar_url: user?.avatar_url ?? null, voted_at: vote.created_at };
  }));
  return c.json({ votes: usersWithMeta }, 200);
});
app.get("/uploads/eligibility", authMiddleware, async (c) => {
  const userId = c.get("userId");
  const participantRows = await database.select().from(contestParticipants).where(eq(contestParticipants.userId, userId));
  if (!participantRows.length) return c.json({ eligible: false, reason: "no_contest" }, 200);
  const contestId = participantRows[0].contestId;
  const contestRows = await database.select().from(contests).where(eq(contests.id, contestId));
  const contest = contestRows[0];
  if (!contest) return c.json({ eligible: false, reason: "no_contest" }, 200);
  const projectRows = await database.select({ id: projects.id }).from(projects).where(eq(projects.userId, userId));
  const allowed = contest.maxProjectsPerUser ?? 1;
  if (projectRows.length >= allowed) return c.json({ eligible: false, reason: "maxed_out", contestId, maxProjectsPerUser: allowed }, 200);
  return c.json({ eligible: true, contestId, maxProjectsPerUser: allowed }, 200);
});
app.get("/leaderboard", async (c) => {
  const now = Date.now();
  const allContests = await database.select().from(contests).orderBy(desc(contests.created_at));
  const activeContest = allContests.find((ct) => new Date(ct.startDate).getTime() <= now && new Date(ct.endDate).getTime() >= now) ?? allContests[0] ?? null;
  if (!activeContest) return c.json({ contest: null, entries: [] }, 200);

  const participants = await database.select({ userId: contestParticipants.userId }).from(contestParticipants).where(eq(contestParticipants.contestId, activeContest.id));
  const participantUserIds = participants.map((p) => p.userId);
  if (!participantUserIds.length) return c.json({ contest: { id: activeContest.id, contestName: activeContest.contestName }, entries: [] }, 200);

  const votesRows = await database.select({ userId: contestProjectVotes.userId, projectId: contestProjectVotes.projectId }).from(contestProjectVotes).where(eq(contestProjectVotes.contestId, activeContest.id));
  const projectRows = await database.select({ id: projects.id, userId: projects.userId }).from(projects);
  const projectMap = new Map(projectRows.map((p) => [p.id, p]));

  const voteTotals = new Map<string, number>();
  for (const v of votesRows) {
    const project = projectMap.get(v.projectId);
    if (!project) continue;
    voteTotals.set(project.userId, (voteTotals.get(project.userId) ?? 0) + 1);
  }

  const entries = await Promise.all(participantUserIds.map(async (userId) => {
    const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url }).from(users).where(eq(users.id, userId));
    const user = userRows[0];
    return { userId, username: user?.username ?? "Unknown", avatar_url: user?.avatar_url ?? null, votes: voteTotals.get(userId) ?? 0 };
  }));

  entries.sort((a, b) => b.votes - a.votes || a.username.localeCompare(b.username));
  const ranked = entries.map((e, i) => ({ ...e, rank: i + 1 }));
  return c.json({ contest: { id: activeContest.id, contestName: activeContest.contestName }, entries: ranked }, 200);
});

app.get("/contests/:id/leaderboard", async (c) => {
  const contestId = c.req.param("id");
  const contestRows = await database.select().from(contests).where(eq(contests.id, contestId));
  const contest = contestRows[0];
  if (!contest) return c.json({ contest: null, entries: [] }, 404);

  const participants = await database.select({ userId: contestParticipants.userId }).from(contestParticipants).where(eq(contestParticipants.contestId, contestId));
  const participantUserIds = participants.map((p) => p.userId);
  const votesRows = await database.select({ projectId: contestProjectVotes.projectId }).from(contestProjectVotes).where(eq(contestProjectVotes.contestId, contestId));
  const projectRows = await database.select({ id: projects.id, userId: projects.userId }).from(projects);
  const projectMap = new Map(projectRows.map((p) => [p.id, p]));
  const voteTotals = new Map<string, number>();
  for (const v of votesRows) {
    const project = projectMap.get(v.projectId);
    if (!project) continue;
    voteTotals.set(project.userId, (voteTotals.get(project.userId) ?? 0) + 1);
  }

  const entries = await Promise.all(participantUserIds.map(async (userId) => {
    const userRows = await database.select({ username: users.username, avatar_url: users.avatar_url }).from(users).where(eq(users.id, userId));
    const user = userRows[0];
    return { userId, username: user?.username ?? "Unknown", avatar_url: user?.avatar_url ?? null, votes: voteTotals.get(userId) ?? 0 };
  }));

  entries.sort((a, b) => b.votes - a.votes || a.username.localeCompare(b.username));
  return c.json({ contest: { id: contest.id, contestName: contest.contestName }, entries: entries.map((e, i) => ({ ...e, rank: i + 1 })) }, 200);
});

app.get("/past-winners", async (c) => {
  const contestsRows = await database.select().from(contests).orderBy(desc(contests.created_at)).limit(10);
  const result = await Promise.all(contestsRows.map(async (contest) => {
    const participantRows = await database.select({ userId: contestParticipants.userId }).from(contestParticipants).where(eq(contestParticipants.contestId, contest.id));
    const participantUserIds = participantRows.map((p) => p.userId);
    const votesRows = await database.select({ projectId: contestProjectVotes.projectId }).from(contestProjectVotes).where(eq(contestProjectVotes.contestId, contest.id));
    const projectRows = await database.select({ id: projects.id, userId: projects.userId }).from(projects);
    const projectMap = new Map(projectRows.map((p) => [p.id, p]));
    const voteTotals = new Map<string, number>();
    for (const v of votesRows) {
      const project = projectMap.get(v.projectId);
      if (!project) continue;
      voteTotals.set(project.userId, (voteTotals.get(project.userId) ?? 0) + 1);
    }
    const entries = await Promise.all(participantUserIds.map(async (userId) => {
      const userRows = await database.select({ username: users.username }).from(users).where(eq(users.id, userId));
      return { userId, username: userRows[0]?.username ?? "Unknown", votes: voteTotals.get(userId) ?? 0 };
    }));
    entries.sort((a, b) => b.votes - a.votes || a.username.localeCompare(b.username));
    return { contestName: contest.contestName, winners: entries.slice(0, 3).map((e, i) => ({ rank: i + 1, username: e.username, votes: e.votes })) };
  }));
  return c.json({ contests: result }, 200);
});

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200));
export default app;
export type AppType = typeof app;
