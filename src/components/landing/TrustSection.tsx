import { ShieldCheck } from "lucide-react";

const TrustSection = () => {
  return (
    <section className="py-20 bg-section-gradient relative">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="max-w-3xl mx-auto bg-card rounded-2xl p-8 md:p-12 shadow-card border border-border text-center">
          <div className="mx-auto w-14 h-14 rounded-xl bg-primary flex items-center justify-center mb-6">
            <ShieldCheck className="w-7 h-7 text-primary-foreground" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground mb-4">
            Official Notice
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            This platform is designed to improve public access to the laws, ordinances, resolutions,
            executive orders, and other official issuances of the City Government of Butuan. All AI-generated
            responses are grounded in official city documents and should be verified against the original
            source for legal purposes.
          </p>
          <p className="text-sm text-muted-foreground/70">
            For official and binding interpretations, please consult the City Legal Office or the Sangguniang Panlungsod.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
