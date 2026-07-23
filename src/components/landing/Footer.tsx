import butuanLogo from "@/assets/butuan-on-logo-clean.svg";
import cityLogo from "@/assets/butuan-city-logo.png";
import dostAstiLogo from "@/assets/dost-asti-powered-logo.png";
import itanongLogo from "@/assets/itanong-powered-logo.png";
import DOSTLogo from "@/assets/DOST Logo_Inverse.png";

const quickLinks = [
  {
    label: "City Government of Butuan",
    href: "https://www.butuan.gov.ph/",
  },
  {
    label: "Sangguniang Panlungsod ng Butuan",
    href: "https://sp.butuan.gov.ph/",
  },
];

const Footer = () => {
  return (
    <footer id="contact" className="bg-navy text-primary-foreground relative">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={cityLogo} alt="City of Butuan Official Seal" className="h-12 rounded-full" width={48} height={48} loading="lazy" />
              <img src={butuanLogo} alt="Butuan ON" className="h-10" width={130} height={40} loading="lazy" />
            </div>
            <p className="text-sm text-primary-foreground/60 leading-relaxed max-w-xs">
              An AI-powered public service portal for accessing Butuan City's official laws and local issuances.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold mb-4 text-sm tracking-wide uppercase text-primary-foreground/80">Quick Links</h4>
            <div className="space-y-2">
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="block text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 text-sm tracking-wide uppercase text-primary-foreground/80">Contact</h4>
            <div className="space-y-2 text-sm text-primary-foreground/50">
              <p>City Government of Butuan</p>
              <p>J.C. Aquino Avenue, Butuan City</p>
              <p>Agusan del Norte, Philippines</p>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center">
          <p className="text-xs text-primary-foreground/40">
            © 2026 City Government of Butuan. This platform is for informational purposes only. For official
            and binding legal matters, consult the appropriate city offices.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground/45">
              Powered by
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-10">
              <div className="flex h-16 items-center justify-center" aria-label="DOST">
                <img
                  src={DOSTLogo}
                  alt="DOST logo"
                  className="h-12 w-auto max-w-[9rem] object-contain sm:h-14 sm:max-w-[11rem]"
                  width={114}
                  height={64}
                  loading="lazy"
                />
              </div>
              <div className="flex h-16 items-center justify-center" aria-label="DOST-ASTI">
                <img
                  src={dostAstiLogo}
                  alt="DOST-ASTI logo"
                  className="h-12 w-auto max-w-[9rem] object-contain sm:h-14 sm:max-w-[11rem]"
                  width={75}
                  height={64}
                  loading="lazy"
                />
              </div>
              <div className="flex h-16 items-center justify-center" aria-label="iTANONG">
                <img
                  src={itanongLogo}
                  alt="iTANONG logo"
                  className="h-12 w-auto max-w-[9rem] object-contain sm:h-14 sm:max-w-[11rem]"
                  width={114}
                  height={64}
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
