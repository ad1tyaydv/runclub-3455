import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import Navbar from "../components/Navbar";

function toDatetimeLocal(val: string | null | undefined): string {
  if (!val) return "";
  try {
    const d = new Date(val);
    // format: YYYY-MM-DDTHH:mm
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return ""; }
}

export default function AdminAddContest() {
  const [, setLocation] = useLocation();
  const [editMatch, editParams] = useRoute("/admin/editContest/:id");
  const editId = editMatch ? editParams?.id : null;
  const isEdit = !!editId;

  const [contestName, setContestName] = useState("");
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");
  const [maxProjectsPerUser, setMaxProjectsPerUser] = useState(1);
  const [xUrl, setXUrl] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [votingStartDate, setVotingStartDate] = useState("");
  const [votingEndDate, setVotingEndDate] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [existingImageUrl, setExistingImageUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [fetchingContest, setFetchingContest] = useState(isEdit);
  const [error, setError] = useState("");

  // Pre-fill data in edit mode
  useEffect(() => {
    if (!editId) return;
    setFetchingContest(true);
    fetch("/api/contests", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        const contest = (data.contests || []).find((c: any) => c.id === editId);
        if (!contest) { setError("Contest not found"); return; }
        setContestName(contest.contestName || "");
        setDescription(contest.description || "");
        setRules(contest.rules || "");
        setMaxProjectsPerUser(contest.maxProjectsPerUser ?? 1);
        setXUrl(contest.xUrl || "");
        setStartDate(toDatetimeLocal(contest.startDate));
        setEndDate(toDatetimeLocal(contest.endDate));
        setVotingStartDate(toDatetimeLocal(contest.votingStartDate));
        setVotingEndDate(toDatetimeLocal(contest.votingEndDate));
        setExistingImageUrl(contest.imageUrl || "");
        setPreview(contest.imageUrl || "");
      })
      .catch(() => setError("Failed to load contest"))
      .finally(() => setFetchingContest(false));
  }, [editId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!contestName.trim() || !description.trim() || !rules.trim() || !xUrl.trim() || !startDate || !endDate) return setError("Fill all required fields");
    if (!isEdit && !photo) return setError("Choose a contest image");
    setLoading(true);
    try {
      let imageUrl = existingImageUrl;

      // Upload new image if selected
      if (photo) {
        const form = new FormData();
        form.append("file", photo);
        const uploadRes = await fetch("/api/projects/upload-photo", { method: "POST", credentials: "include", body: form });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || "Image upload failed");
        imageUrl = uploadData.url;
      }

      if (isEdit) {
        const res = await fetch(`/api/admin/contests/${editId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contestName, description, rules, maxProjectsPerUser, imageUrl, xUrl, startDate, endDate, votingStartDate: votingStartDate || undefined, votingEndDate: votingEndDate || undefined }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
      } else {
        const res = await fetch("/api/admin/contests", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contestName, description, rules, maxProjectsPerUser, imageUrl, xUrl, startDate, endDate, votingStartDate: votingStartDate || undefined, votingEndDate: votingEndDate || undefined }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Contest creation failed");
      }

      setLocation("/contests");
    } catch (err: any) {
      setError(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingContest) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <span className="inline-block h-8 w-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <form onSubmit={submit} className="w-full max-w-2xl flex flex-col gap-6">
          <div>
            <h1 className="text-5xl font-normal text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
              {isEdit ? "Edit Contest" : "Add Contest"}
            </h1>
            <p className="text-white/40 text-sm">Admin only</p>
          </div>
          {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}
          <input className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" placeholder="Contest name" value={contestName} onChange={(e) => setContestName(e.target.value)} />
          <textarea className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 min-h-40 cursor-pointer" placeholder="Contest description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <textarea className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 min-h-32 cursor-pointer" placeholder="Contest rules" value={rules} onChange={(e) => setRules(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="number" min={1} className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" value={maxProjectsPerUser} onChange={(e) => setMaxProjectsPerUser(parseInt(e.target.value || "1"))} placeholder="Max projects per user" />
            <input className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" placeholder="X post link" value={xUrl} onChange={(e) => setXUrl(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/40 px-1">Contest starts</label>
              <input type="datetime-local" className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/40 px-1">Contest ends</label>
              <input type="datetime-local" className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/40 px-1">Voting starts</label>
              <input type="datetime-local" className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" value={votingStartDate} onChange={(e) => setVotingStartDate(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/40 px-1">Voting ends</label>
              <input type="datetime-local" className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" value={votingEndDate} onChange={(e) => setVotingEndDate(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/40 px-1">{isEdit ? "Replace image (optional)" : "Contest image"}</label>
            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0] ?? null; setPhoto(f); if (f) setPreview(URL.createObjectURL(f)); }} className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" />
          </div>
          {preview && <img src={preview} alt="preview" className="w-full max-w-md rounded-xl border border-white/10" />}
          <button disabled={loading} className="rounded-xl bg-[#00C8C8] text-black font-semibold px-5 py-3 disabled:opacity-50 cursor-pointer">
            {loading ? (isEdit ? "Updating..." : "Uploading...") : (isEdit ? "Update Contest" : "Upload Contest")}
          </button>
        </form>
      </div>
    </div>
  );
}
