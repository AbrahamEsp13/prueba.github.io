import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Inicio", path: "/" },
    { name: "Paquetes", path: "/paquetes" },
    { name: "Galería", path: "/galeria" },
    { name: "Reservar", path: "/reservar" },
  ];

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-md"
          : "bg-gray-900/60 backdrop-blur-sm"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <Camera className={cn(
              "h-8 w-8 transition-colors",
              isScrolled ? "text-primary" : "text-white"
            )} />
            <span className={cn(
              "font-serif text-2xl font-bold transition-colors",
              isScrolled ? "text-primary" : "text-white"
            )}>
              Miku Photo Art
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "relative text-sm font-medium transition-colors",
                  location.pathname === link.path
                    ? isScrolled ? "text-primary" : "text-white"
                    : isScrolled
                    ? "text-foreground hover:text-primary"
                    : "text-white/80 hover:text-white"
                )}
              >
                {link.name}
                {location.pathname === link.path && (
                  <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary" />
                )}
              </Link>
            ))}
            <Link to="/auth">
              <Button
                className={cn(
                  "transition-all",
                  isScrolled 
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-white text-gray-900 hover:bg-gray-100"
                )}
              >
                Mi Cuenta
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className={cn("h-6 w-6", isScrolled ? "text-primary" : "text-white")} />
            ) : (
              <Menu className={cn("h-6 w-6", isScrolled ? "text-primary" : "text-white")} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-background border-t animate-fade-in">
          <div className="container mx-auto px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "block py-2 text-sm font-medium transition-colors",
                  location.pathname === link.path
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                )}
              >
                {link.name}
              </Link>
            ))}
            <Link to="/auth" onClick={() => setIsMobileMenuOpen(false)}>
              <Button className="w-full">Mi Cuenta</Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
