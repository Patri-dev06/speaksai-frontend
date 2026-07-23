import { Scale, FileCheck, ShieldCheck, FileText, Siren, Briefcase, TreePine, Car } from "lucide-react";

const categories = [
  { icon: Scale, title: "Ordinances", desc: "City laws enacted by the Sangguniang Panlungsod" },
  { icon: FileCheck, title: "Resolutions", desc: "Official decisions on city matters and policies" },
  { icon: ShieldCheck, title: "Executive Orders", desc: "Directives from the City Mayor's office" },
  { icon: FileText, title: "Memoranda", desc: "Internal city government communications" },
  { icon: Siren, title: "Public Safety", desc: "Laws on peace, order, and disaster preparedness" },
  { icon: Briefcase, title: "Business & Permits", desc: "Regulations on business operations and licensing" },
  { icon: TreePine, title: "Environment", desc: "Environmental protection and management issuances" },
  { icon: Car, title: "Traffic & Transport", desc: "Road rules, parking, and transport regulations" },
];

const CategoriesSection = () => {
  return (
    <section id="categories" className="py-24 lg:py-32 bg-background relative">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sky text-sm font-semibold tracking-widest uppercase mb-3">Categories</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Browse by Category
          </h2>
          <p className="text-muted-foreground text-lg">
            Explore Butuan City's official documents organized by type and subject area.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {categories.map((cat, i) => (
            <div
              key={cat.title}
              className="bg-card rounded-2xl p-6 shadow-card border border-border hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
              style={{ animation: `fade-in-up 0.6s ease-out ${i * 0.08}s both` }}
            >
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-4 group-hover:bg-sky/20 transition-colors duration-300">
                <cat.icon className="w-6 h-6 text-royal" />
              </div>
              <h3 className="font-bold text-foreground mb-2">{cat.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{cat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
