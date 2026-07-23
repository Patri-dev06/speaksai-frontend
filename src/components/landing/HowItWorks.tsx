import { HelpCircle, Search, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: HelpCircle,
    step: "01",
    title: "Ask Your Question",
    desc: "Type your question in plain language — no legal jargon needed.",
  },
  {
    icon: Search,
    step: "02",
    title: "AI Finds Official Issuances",
    desc: "The assistant searches through Butuan City's official documents to find relevant matches.",
  },
  {
    icon: CheckCircle,
    step: "03",
    title: "Get Simplified Answers",
    desc: "Receive clear, sourced answers with references to the original official documents.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 lg:py-32 bg-background relative">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sky text-sm font-semibold tracking-widest uppercase mb-3">How It Works</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Three Simple Steps
          </h2>
          <p className="text-muted-foreground text-lg">
            Getting answers about Butuan City's laws and issuances has never been easier.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((s, i) => (
            <div
              key={s.step}
              className="text-center space-y-4"
              style={{ animation: `fade-in-up 0.6s ease-out ${i * 0.15}s both` }}
            >
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                <s.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <span className="text-xs font-bold text-sky tracking-widest">STEP {s.step}</span>
              <h3 className="text-xl font-bold text-foreground">{s.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
