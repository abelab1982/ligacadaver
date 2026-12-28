import liga1Logo from "@/assets/liga1-logo.png";
import { Link, useLocation } from "react-router-dom";
import { PenTool, Trophy } from "lucide-react";

export const Header = () => {
  const location = useLocation();
  const isPizarra = location.pathname === "/pizarra";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 md:h-16 items-center justify-between px-2 sm:px-4">
        <Link to="/" className="flex items-center gap-1 sm:gap-3">
          <div className="hidden sm:flex w-10 h-10 rounded-xl items-center justify-center overflow-hidden">
            <img src={liga1Logo} alt="Liga 1" className="w-8 h-8 object-contain" />
          </div>
          <div>
            {/* Site-wide branding, not the page heading: using <h1> here gave every
                page two h1s and pushed the real one down the outline. */}
            <span className="block text-sm sm:text-lg md:text-xl font-bold tracking-tight">
              Calculadora <span className="text-primary">Liga 1</span>
            </span>
            <p className="text-xs text-muted-foreground hidden md:block">{location.pathname === "/" || location.pathname.startsWith("/2027") ? "Temporada 2027" : "Temporada 2026"}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/2027" className="text-xs md:text-sm font-bold py-3 text-primary">2027</Link>
          <Link to="/historico/2026" className="text-xs md:text-sm font-semibold text-primary py-3">Histórico</Link>
          <Link
            aria-label="Goleadores"
            to="/goleadores"
            className="flex items-center gap-1.5 text-xs md:text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <Trophy className="w-4 h-4" />
            <span className="hidden sm:inline">Goleadores</span>
          </Link>
          <Link
            aria-label={isPizarra ? "Calculadora" : "Pizarra"}
            to={isPizarra ? "/" : "/pizarra"}
            className="flex items-center gap-1.5 text-xs md:text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <PenTool className="w-4 h-4" />
            <span className="hidden sm:inline">{isPizarra ? "Calculadora" : "Pizarra"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
