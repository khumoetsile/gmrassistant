import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const [logoIndex, setLogoIndex] = useState(0);
  const logoCandidates = [
    "/images/grm-logo.png",
    "/images/grm-logo.jpg",
    "/images/grm-logo.jpeg",
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsOpen(false);
    }
  };

  const navLinks = [
    { href: "home", label: "Home" },
    { href: "about", label: "About" },
    { href: "services", label: "Services" },
    { href: "how-it-works", label: "How It Works" },
    { href: "faq", label: "FAQ's" },
    { href: "pricing", label: "Pricing" },
    { href: "contact", label: "Contact" },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <a href="#home" className="flex-shrink-0 flex items-center gap-2" aria-label="GMR Solutions Home">
              <img
                src={logoCandidates[logoIndex]}
                onError={() => setLogoIndex((i) => Math.min(i + 1, logoCandidates.length - 1))}
                alt="GMR Solutions logo"
                className="h-16 w-auto md:h-20 object-contain"
              />
              <span className="sr-only">GMR Solutions</span>
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navLinks.map((link, index) => (
                <button
                  key={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className={`px-3 py-2 text-sm font-medium transition-colors hover:text-primary ${
                    index === 0
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                  data-testid={`nav-${link.href}`}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(!isOpen)}
              data-testid="mobile-menu-toggle"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && isMobile && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-card border-t border-border">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`mobile-nav-${link.href}`}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
