import { ArrowRight } from "lucide-react";

const issuances = [
  {
    title: "City Ordinance No. 2026-045",
    category: "Traffic & Transport",
    date: "April 10, 2026",
    summary: "An ordinance regulating parking zones and establishing designated loading areas in the Butuan City center.",
  },
  {
    title: "Executive Order No. 2026-012",
    category: "Public Safety",
    date: "April 5, 2026",
    summary: "Directing all barangays to implement updated disaster risk reduction protocols during the rainy season.",
  },
  {
    title: "Resolution No. 2026-088",
    category: "Business & Permits",
    date: "March 28, 2026",
    summary: "Approving the revised schedule of fees for new business permit applications in the commercial district.",
  },
  {
    title: "Memorandum Circular No. 2026-003",
    category: "Environment",
    date: "March 20, 2026",
    summary: "Guidelines on the implementation of the city-wide single-use plastic reduction program.",
  },
];

const IssuancesSection = () => {
  return (
    <section id="issuances" className="py-24 lg:py-32 bg-section-gradient relative">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sky text-sm font-semibold tracking-widest uppercase mb-3">Recent Issuances</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Featured Local Issuances
          </h2>
          <p className="text-muted-foreground text-lg">
            Stay informed with the latest ordinances, orders, and resolutions from the City Government of Butuan.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {issuances.map((item, i) => (
            <div
              key={item.title}
              className="bg-card rounded-2xl p-6 shadow-card border border-border hover:shadow-card-hover transition-all duration-300 group"
              style={{ animation: `fade-in-up 0.6s ease-out ${i * 0.1}s both` }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold text-sky bg-sky/10 px-3 py-1 rounded-full">
                  {item.category}
                </span>
                <span className="text-xs text-muted-foreground">{item.date}</span>
              </div>
              <h3 className="font-bold text-foreground mb-2 text-lg">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">{item.summary}</p>
              <div className="flex gap-3">
                <button className="text-sm font-semibold text-royal hover:text-sky transition-colors flex items-center gap-1">
                  Read <ArrowRight className="w-4 h-4" />
                </button>
                <button className="text-sm font-semibold text-green-accent hover:text-green-light transition-colors flex items-center gap-1">
                  Ask AI <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default IssuancesSection;
