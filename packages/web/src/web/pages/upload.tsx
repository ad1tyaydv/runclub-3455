import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import Navbar from "../components/Navbar";

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function Upload() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [xUrl, setXUrl] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [eligibleChecked, setEligibleChecked] = useState(false);

  const onPhotos = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const arr = Array.from(files).slice(0, 1);
    setPhotos(arr);
    setPhotoPreviews(arr.map((f) => URL.createObjectURL(f)));
  };

  useEffect(() => {
    const checkEligibility = async () => {
      try {
        const res = await fetch("/api/uploads/eligibility", { credentials: "include" });
        const data = await res.json();
        if (!data.eligible) {
          if (data.reason === "no_contest") {
            setError("Join a contest first to upload projects");
          } else if (data.reason === "maxed_out") {
            setError("You have already uploaded the maximum number of projects for this contest");
          }
        }
      } catch {
        setError("Join a contest first to upload projects");
      } finally {
        setEligibleChecked(true);
      }
    };
    checkEligibility();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const eligibilityRes = await fetch("/api/uploads/eligibility", { credentials: "include" });
    const eligibility = await eligibilityRes.json();
    if (!eligibility.eligible) {
      setError(
        eligibility.reason === "maxed_out"
          ? "You have already uploaded the maximum number of projects for this contest"
          : "Join a contest first to upload projects"
      );
      return;
    }

    const nameWords = countWords(name);
    const descWords = countWords(description);

    if (!name.trim() || !description.trim() || !xUrl.trim() || photos.length === 0) {
      setError("Please fill all required fields and add exactly one photo");
      return;
    }
    if (nameWords > 20) {
      setError("Project name can be max 20 words");
      return;
    }
    if (descWords < 3) {
      setError("Description must be at least 3 words");
      return;
    }
    if (descWords > 200) {
      setError("Description can be max 200 words");
      return;
    }
    if (!xUrl.includes("x.com") && !xUrl.includes("twitter.com")) {
      setError("Please enter a valid X (Twitter) URL");
      return;
    }

    setLoading(true);
    try {
      const photoUrls: string[] = [];
      for (const photo of photos) {
        const formData = new FormData();
        formData.append("file", photo);
        const uploadRes = await fetch("/api/projects/upload-photo", { method: "POST", credentials: "include", body: formData });
        const raw = await uploadRes.text();
        let data: any = null;
        try { data = raw ? JSON.parse(raw) : null; } catch {}
        if (!uploadRes.ok) throw new Error(data?.error || raw || "Photo upload failed");
        photoUrls.push(data.url);
      }

      const projectRes = await fetch("/api/projects", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), photoUrls, xUrl: xUrl.trim() }),
      });
      const raw = await projectRes.text();
      let data: any = null;
      try { data = raw ? JSON.parse(raw) : null; } catch {}
      if (!projectRes.ok) throw new Error(data?.error || raw || "Project creation failed");

      setSuccess("Project uploaded successfully!");
      setName("");
      setDescription("");
      setPhotos([]);
      setPhotoPreviews([]);
      setXUrl("");
      setTimeout(() => setLocation("/projects"), 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-2xl flex flex-col gap-6">
          <div>
            <h1 className="text-5xl font-normal text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Upload Project</h1>
            <p className="text-white/40 text-sm">Share your latest project with the community</p>
          </div>

          {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div>}
          {success && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{success}</div>}

          <input className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} maxLength={150} disabled={!eligibleChecked || !!error} />
          <textarea className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 min-h-40 cursor-pointer" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} disabled={!eligibleChecked || !!error} />
          <input className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" placeholder="X link" value={xUrl} onChange={(e) => setXUrl(e.target.value)} disabled={!eligibleChecked || !!error} />

          <div className="flex flex-col gap-3">
            <label className="text-sm text-white/60">Choose photo (max 1)</label>
            <input type="file" accept="image/*" onChange={(e) => onPhotos(e.target.files)} className="bg-[#232323] border border-white/10 rounded-xl px-4 py-3 cursor-pointer" disabled={!eligibleChecked || !!error} />
          </div>

          {photoPreviews[0] && <img src={photoPreviews[0]} alt="preview" className="w-full max-w-md rounded-xl border border-white/10" />}

          <button disabled={loading || !eligibleChecked || !!error} className="rounded-xl bg-[#00C8C8] text-black font-semibold px-5 py-3 disabled:opacity-50 cursor-pointer">
            {loading ? "Uploading..." : "Upload Project"}
          </button>
        </form>
      </div>
    </div>
  );
}
