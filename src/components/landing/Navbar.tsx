import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import cityLogo from "@/assets/butuan-city-logo.png";
import butuanOnLogo from "@/assets/butuan-on-logo-clean.svg";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Issuances", href: "#issuances" },
  { label: "Categories", href: "#categories" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-navy/95 backdrop-blur-md shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logos: City Seal + Butuan ON */}
          <a href="#home" className="flex items-center gap-3">
            <img
              src={cityLogo}
              alt="City of Butuan Official Seal"
              className="h-10 lg:h-12 rounded-full"
              width={48}
              height={48}
            />
            <div className="hidden sm:block w-px h-8 bg-primary-foreground/20" />
            <img
              src={butuanOnLogo}
              alt="Butuan ON"
              className="h-7 lg:h-9 hidden sm:block"
              width={120}
              height={36}
            />
          </a>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
            <a
              href="conversation"
              className="bg-cta-gradient text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity duration-200 shadow-lg"
            >
              Open AI Assistant
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden text-primary-foreground p-2"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-navy/98 backdrop-blur-md border-t border-sky/10">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-primary-foreground/80 hover:text-primary-foreground py-2 text-sm font-medium transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#about"
              className="bg-cta-gradient text-primary-foreground px-6 py-3 rounded-lg text-sm font-semibold text-center mt-2"
            >
              Open AI Assistant
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
