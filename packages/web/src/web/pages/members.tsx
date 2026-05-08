import { useState } from "react";
import Navbar from "../components/Navbar";

const members = [
  { name: "Runable", handle: "runable_hq", admin: true },
  { name: "Prasanjit Dey", handle: "Prasanjit_ui", admin: true },
  { name: "Humi", handle: "byteHum", admin: true },
  { name: "D4rsh", handle: "d4rsh_tw", admin: true },
  { name: "Aditya", handle: "adityadotdev", admin: false },
  { name: "eshaan pawan", handle: "eshaanpawan", admin: false },
  { name: "Dhruv", handle: "dhruvtwt_", admin: false },
  { name: "Tamo", handle: "tomcide", admin: false },
  { name: "Arun", handle: "hiarun02", admin: false },
  { name: "raghav (defi/acc)", handle: "raghavdotsol", admin: false },
  { name: "Kroszborg", handle: "kroszborgg", admin: false },
  { name: "Pratik", handle: "PratikSinhatwt", admin: false },
  { name: "Arnab D. Saha", handle: "TheArnabSaha", admin: false },
  { name: "Giyu", handle: "rutu_3", admin: false },
  { name: "Krutik (UI Critic)", handle: "krutikkkkkkkkk", admin: false },
  { name: "Tanay", handle: "TanayVasishtha", admin: false },
  { name: "Aditya", handle: "adityawaslost", admin: false },
  { name: "Krishna Lahoti", handle: "avgphoenixguy", admin: false },
  { name: "Vishal", handle: "Vixhal", admin: false },
  { name: "Abi", handle: "Friis25", admin: false },
  { name: "Pratik Kale", handle: "PratikKale26", admin: false },
  { name: "Ishan", handle: "ishanxtwt", admin: false },
  { name: "kshitij vaze", handle: "VazeKshitij", admin: false },
  { name: "Sahil", handle: "sahilcodex", admin: false },
  { name: "Ojas Sharma", handle: "OjasSharma276", admin: false },
  { name: "rayhana", handle: "raydotsh", admin: false },
  { name: "Dishant Miyani", handle: "dishantwt_", admin: false },
  { name: "saksham", handle: "sakshamred", admin: false },
  { name: "Shravani", handle: "shrav_10", admin: false },
  { name: "Atharva", handle: "AtharvaXDevs", admin: false },
  { name: "Khushi", handle: "_khusheyyy", admin: false },
  { name: "sankit", handle: "sankitdev", admin: false },
  { name: "Asmit", handle: "coolcoder5", admin: false },
  { name: "Sarabjeet singh", handle: "Sarabjeet___", admin: false },
  { name: "Ankit Kumar", handle: "Shinchan3102", admin: false },
  { name: "Akshat Mistry", handle: "the_akx", admin: false },
  { name: "Ram", handle: "ramxcodes", admin: false },
  { name: "Anshu", handle: "101xanshu", admin: false },
  { name: "abhinav", handle: "AbhinavXJ", admin: false },
  { name: "Tanishq.toml", handle: "Tanishqstwt", admin: false },
  { name: "Rohit", handle: "rohitdoesdev", admin: false },
  { name: "Abhay", handle: "abhxy03", admin: false },
  { name: "khushi.vy", handle: "khushiirl", admin: false },
  { name: "monis", handle: "SMSarwar47", admin: false },
  { name: "Akansha", handle: "clumsyaf222", admin: false },
  { name: "Vedant", handle: "vedantdotrpm", admin: false },
  { name: "Manish Kumar", handle: "Manixh02", admin: false },
  { name: "deep", handle: "deepp2108", admin: false },
  { name: "Sandipan", handle: "futurebeast_04", admin: false },
  { name: "arnav sonavane", handle: "w2sgarnav", admin: false },
  { name: "Chiraag", handle: "0xChiraag", admin: false },
  { name: "Palak", handle: "Palakonweb", admin: false },
  { name: "VG", handle: "HelloVyom", admin: false },
  { name: "Athrix", handle: "athrix_codes", admin: false },
  { name: "Bhavya", handle: "Bhavyaztwt", admin: false },
  { name: "nikhil · sys/quests", handle: "nick_realm_01", admin: false },
  { name: "Pratyush", handle: "dpratyush02", admin: false },
  { name: "Bhavani.py", handle: "Bhavani_00007", admin: false },
  { name: "Sam", handle: "samirande_", admin: false },
  { name: "OPM", handle: "mihirtwt", admin: false },
  { name: "Lakshy Choudhary", handle: "Lakxhyy", admin: false },
  { name: "Sonu Singha", handle: "Sonu_Singha_", admin: false },
  { name: "Devster", handle: "devsterxyz", admin: false },
  { name: "Monty", handle: "mntxaihq", admin: false },
  { name: "Adit_Yah", handle: "Adidotdev", admin: false },
  { name: "Pritam", handle: "Pritam_P20", admin: false },
  { name: "Sparkle", handle: "sparklecodes", admin: false },
  { name: "Abhijitam Dubey", handle: "abhijitam_tw", admin: false },
  { name: "AADITYANSHA", handle: "aadityansha_06", admin: false },
  { name: "parth", handle: "prthkys", admin: false },
  { name: "marchiee", handle: "skylane0_0", admin: false },
  { name: "Deep", handle: "NehraWorkss", admin: false },
  { name: "savy", handle: "SatyamVyas04", admin: false },
  { name: "Rakhshan", handle: "specsdotdesign", admin: false },
  { name: "baba yaga", handle: "S_N_SH_E_", admin: false },
  { name: "Zero Latency", handle: "zerolatency_", admin: false },
  { name: "hitorii", handle: "PanicCoder", admin: false },
  { name: "cheesecake", handle: "cheese_cakee_9", admin: false },
  { name: "Sushil", handle: "sushilwtf", admin: false },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const avatarColors = [
  "#00C8C8", "#4f6ef7", "#a78bfa", "#34d399", "#fbbf24",
  "#f87171", "#60a5fa", "#fb923c", "#e879f9", "#2dd4bf",
];

export default function Members() {
  const [query, setQuery] = useState("");

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.handle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />

      <main className="flex-1 px-4 py-12 max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="mb-10">
          <h1
            className="text-5xl font-normal text-white mb-2"
            style={{ fontFamily: "'Syne', sans-serif", fontWeight: 400 }}
          >
            Members
          </h1>
          <p className="text-white/40 text-sm">{members.length} members in the club</p>
        </div>

        {/* Search bar */}
        <div className="mb-8 relative max-w-md">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or @handle..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: "100%",
              background: "#3a3a3a",
              border: "none",
              borderRadius: "12px",
              padding: "12px 16px 12px 42px",
              color: "#fff",
              fontSize: "15px",
              outline: "none",
              transition: "background 0.2s",
              fontFamily: "'DM Sans', sans-serif",
            }}
            onFocus={(e) => (e.target.style.background = "#454545")}
            onBlur={(e) => (e.target.style.background = "#3a3a3a")}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 cursor-pointer transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        {/* Members List */}
        <div className="space-y-2">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-white/30 text-sm">
              No members found for "{query}"
            </div>
          )}
          {filtered.map((m, i) => {
            const color = avatarColors[i % avatarColors.length];
            return (
              <a
                key={m.handle}
                href={`https://x.com/${m.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  background: "#3a3a3a",
                  transition: "background 0.2s",
                  cursor: "pointer",
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "#454545")}
                onMouseOut={(e) => (e.currentTarget.style.background = "#3a3a3a")}
              >
                {/* Left: Avatar + Name + Handle */}
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: color + "15",
                      border: `1px solid ${color}33`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: 700,
                      color: color + "88",
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(m.name)}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white font-medium">{m.name}</span>
                      {m.admin && (
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 600,
                            color: "#00C8C8",
                            background: "rgba(0,200,200,0.1)",
                            borderRadius: "4px",
                            padding: "2px 6px",
                            letterSpacing: "0.05em",
                          }}
                        >
                          Admin
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-white/40">@{m.handle}</span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </main>
    </div>
  );
}
