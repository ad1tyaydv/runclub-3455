import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Navbar from "../components/Navbar";

const words = ["Coding", "Community", "Contests", "Voting", "Learning", "Hackathons", "Networking"];

export default function Index() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setVisible(true);
      }, 400);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white font-sans flex flex-col">
      <Navbar />

      {/* Banner */}
      <div className="w-full overflow-hidden" style={{ maxHeight: "280px" }}>
        <img
          src="/handshake.png"
          alt="Community handshake"
          className="w-full object-cover"
          style={{ height: "280px", objectPosition: "center" }}
        />
      </div>

      {/* Hero */}
      <div className="flex flex-col justify-center items-center py-16 px-4 gap-2">
        <h1
          className="text-4xl md:text-5xl font-bold text-white text-center"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          Welcome to Runclub
        </h1>
        <p
          className="text-xl md:text-2xl text-white/70 text-center"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          All-in-one Platform for{" "}
          <span
            className="font-semibold text-[#00C8C8]"
            style={{
              transition: "opacity 0.4s ease, transform 0.4s ease",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0px)" : "translateY(8px)",
              minWidth: "160px",
              display: "inline-block",
            }}
          >
            {words[index]}
          </span>
        </p>
      </div>

      {/* Body copy */}
      <div className="max-w-3xl mx-auto px-6 pb-24 flex flex-col gap-16">

        {/* Intro */}
        <p
          className="text-lg md:text-xl text-white/60 leading-8 text-center"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Runclub is where builders come to compete, grow, and get recognized.
          Join contests, submit your projects, earn votes from the community,
          and climb the leaderboard.
        </p>

        {/* Three sections */}
        <div className="flex flex-col gap-12">

          <div className="flex flex-col gap-3 border-l-2 border-[#00C8C8]/40 pl-6">
            <div className="text-xs uppercase tracking-[0.25em] text-[#00C8C8]/70" style={{ fontFamily: "'DM Sans', sans-serif" }}>Compete</div>
            <h2 className="text-2xl md:text-3xl font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              Build something people actually vote for.
            </h2>
            <p className="text-white/50 leading-7" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Every contest has a prompt, a deadline, and real stakes. Ship your project,
              post it here, and let the community decide who's on top. No gatekeeping —
              just code, creativity, and votes.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-l-2 border-white/10 pl-6">
            <div className="text-xs uppercase tracking-[0.25em] text-white/30" style={{ fontFamily: "'DM Sans', sans-serif" }}>Community</div>
            <h2 className="text-2xl md:text-3xl font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              A leaderboard that actually means something.
            </h2>
            <p className="text-white/50 leading-7" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Votes come from real members, not algorithms. The leaderboard reflects
              genuine community recognition — earn your spot by building things
              people find useful, interesting, or just impressive.
            </p>
          </div>

          <div className="flex flex-col gap-3 border-l-2 border-white/10 pl-6">
            <div className="text-xs uppercase tracking-[0.25em] text-white/30" style={{ fontFamily: "'DM Sans', sans-serif" }}>Grow</div>
            <h2 className="text-2xl md:text-3xl font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              Every contest is a chance to level up.
            </h2>
            <p className="text-white/50 leading-7" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Whether you're a first-time builder or a seasoned dev, the best way to
              improve is to ship under pressure. Runclub keeps the bar high and
              the feedback real.
            </p>
          </div>

        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-4 pt-4">
          <p className="text-white/35 text-sm text-center" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Ready to compete?
          </p>
          <button
            onClick={() => setLocation("/contests")}
            className="px-8 py-3 rounded-xl bg-[#00C8C8] text-black font-semibold text-base hover:bg-[#00b0b0] transition-colors cursor-pointer"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            View Contests
          </button>
        </div>

      </div>
    </div>
  );
}
