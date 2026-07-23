import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import speaksAiLogo from "@/assets/speaks-ai-logo.png";
import WaveBackground from "./WaveBackground";

const chips = [
  "Latest Ordinances",
  "Executive Orders",
  "Traffic Rules",
  "Business Permits",
  "Environmental Policies",
  "City Resolutions",
];

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const [scrollY, setScrollY] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = () => {
    if (query.trim()) {
      navigate(`/conversation?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center bg-hero-gradient overflow-hidden">
      <WaveBackground variant="hero" />

      <div className="container mx-auto px-4 lg:px-8 pt-20 pb-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Text side */}
          <div className="space-y-8" style={{ animation: "fade-in-left 1s ease-out forwards" }}>
            <div>
              <p className="text-cyan text-sm font-semibold tracking-widest uppercase mb-4">
                City Government of Butuan · AI Public Service
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-primary-foreground">
                Ask speaks.AI About{" "}
                <span className="text-gradient-hero">Laws and Local Issuances</span>
              </h1>
            </div>

            <p className="text-lg text-primary-foreground/70 max-w-xl leading-relaxed">
              Search official ordinances, resolutions, executive orders, memoranda, and other local
              issuances of Butuan City through an intelligent assistant designed for faster public
              access to information.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate("/conversation")}
                className="bg-cta-gradient text-primary-foreground px-8 py-3.5 rounded-xl text-base font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                Start Asking
              </button>
              <button className="glass-surface text-primary-foreground px-8 py-3.5 rounded-xl text-base font-semibold hover:bg-primary-foreground/10 transition-all duration-300">
                Browse Issuances
              </button>
            </div>

            {/* Search preview */}
            <div className="relative max-w-xl">
              <div className="glass-surface rounded-2xl p-1">
                <form
                  onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
                  className="flex items-center gap-3 bg-primary-foreground/5 rounded-xl px-4 py-3.5"
                >
                  <Search className="text-cyan w-5 h-5 flex-shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask about a city ordinance, executive order, or local issuance..."
                    className="flex-1 bg-transparent text-primary-foreground text-sm placeholder:text-primary-foreground/40 outline-none"
                  />
                  <button type="submit" className="bg-cta-gradient text-primary-foreground px-4 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
                    Ask
                  </button>
                </form>
              </div>
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-2">
              {chips.map((chip, i) => (
                <span
                  key={chip}
                  className="glass-surface text-primary-foreground/70 text-xs font-medium px-4 py-2 rounded-full cursor-pointer hover:bg-primary-foreground/10 transition-all duration-200"
                  style={{ animation: `chip-bounce 3s ease-in-out ${i * 0.3}s infinite` }}
                  onClick={() => navigate(`/conversation?q=${encodeURIComponent(chip)}`)}
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {/* Logo side */}
          <div
            className="flex items-center justify-center"
            style={{ animation: "fade-in-right 1s ease-out 0.3s both" }}
          >
            <div
              className="relative flex flex-col items-center w-full"
              style={{
                transform: `translateY(${scrollY * 0.25}px)`,
                transition: "transform 0.1s linear",
                willChange: "transform",
              }}
            >
              {/* Speaks.AI Logo — pure transparent floating mark, no glow, no wrapper styling */}
              <div className="relative z-10 animate-float flex flex-col items-center w-full">
                <img
                  src={speaksAiLogo}
                  alt="speaks.AI — Empowerment, Advocacy, Knowledge, Services"
                  className="block w-full max-w-[34rem] md:max-w-[40rem] lg:max-w-[46rem] h-auto select-none pointer-events-none"
                  style={{
                    background: "none",
                    backgroundColor: "transparent",
                  }}
                  width={1920}
                  height={711}
                  draggable={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
