const BASE = "/api";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  role?: string;
  created_at?: string;
}

const opts: RequestInit = { credentials: "include" };

export async function apiSignup(username: string, email: string, password: string) {
  const res = await fetch(`${BASE}/auth/signup`, { ...opts, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Signup failed");
  return data as { user: UserProfile };
}

export async function apiSignin(email: string, password: string) {
  const res = await fetch(`${BASE}/auth/signin`, { ...opts, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Signin failed");
  return data as { user: UserProfile };
}

export async function apiSignout() { await fetch(`${BASE}/auth/signout`, { ...opts, method: "POST" }); }
export async function apiGetMe(): Promise<UserProfile> { const res = await fetch(`${BASE}/auth/me`, opts); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Unauthorized"); return data as UserProfile; }
export async function apiUploadAvatar(file: File): Promise<string> { const form = new FormData(); form.append("avatar", file); const res = await fetch(`${BASE}/auth/avatar`, { ...opts, method: "POST", body: form }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Upload failed"); return data.avatar_url as string; }
export async function apiDeleteAccount() { const res = await fetch(`${BASE}/auth/account`, { ...opts, method: "DELETE" }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Delete failed"); }
export async function apiIsAdmin() { const res = await fetch(`${BASE}/admin/me`, opts); return res.ok; }
