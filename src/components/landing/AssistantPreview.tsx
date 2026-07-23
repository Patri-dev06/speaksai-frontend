import { MessageSquare, FileText, Lightbulb, Bell } from "lucide-react";

const quickActions = [
  { icon: FileText, label: "Summarize a law", desc: "Get a concise overview of any ordinance" },
  { icon: MessageSquare, label: "Find related issuances", desc: "Discover connected laws and orders" },
  { icon: Lightbulb, label: "Explain in simple terms", desc: "Understand legal documents easily" },
  { icon: Bell, label: "Show latest updates", desc: "See recently published issuances" },
];

const AssistantPreview = () => {
  return (
    <section id="about" className="py-24 lg:py-32 bg-section-gradient relative">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sky text-sm font-semibold tracking-widest uppercase mb-3">Smart Assistant</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Your AI-Powered Legal Research Assistant
          </h2>
          <p className="text-muted-foreground text-lg">
            Designed to help citizens, businesses, and officials quickly find and understand Butuan City's official documents.
          </p>
        </div>

        {/* Chat preview + quick actions */}
        <div className="grid lg:grid-cols-2 gap-10 items-start max-w-5xl mx-auto">
          {/* Chat mockup */}
          <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden">
            <div className="bg-primary px-6 py-4 flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-accent" />
              <span className="text-primary-foreground text-sm font-semibold">Butuan AI Assistant</span>
            </div>
            <div className="p-6 space-y-4">
              {/* Bot message */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-royal" />
                </div>
                <div className="bg-secondary rounded-xl rounded-tl-sm px-4 py-3 max-w-xs">
                  <p className="text-sm text-foreground">
                    Hello! I can help you search ordinances, resolutions, and other local issuances of Butuan City. What would you like to know?
                  </p>
                </div>
              </div>
              {/* User message */}
              <div className="flex gap-3 justify-end">
                <div className="bg-primary rounded-xl rounded-tr-sm px-4 py-3 max-w-xs">
                  <p className="text-sm text-primary-foreground">
                    What are the latest traffic ordinances in Butuan?
                  </p>
                </div>
              </div>
              {/* Bot response */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-royal" />
                </div>
                <div className="bg-secondary rounded-xl rounded-tl-sm px-4 py-3 max-w-xs">
                  <p className="text-sm text-foreground">
                    I found <span className="font-semibold text-royal">3 recent traffic ordinances</span>. The most recent is City Ordinance No. 2026-045 regarding parking regulations in the city center...
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="space-y-4">
            {quickActions.map((action) => (
              <div
                key={action.label}
                className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 group-hover:bg-sky/20 transition-colors">
                    <action.icon className="w-5 h-5 text-royal" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{action.label}</h3>
                    <p className="text-sm text-muted-foreground">{action.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AssistantPreview;
