import { FeedbackFooter } from "@/components/FeedbackFooter";
import { useSearchParams } from "react-router-dom";
import { elevens } from "@/components/pizarra/elevens";
import { measure } from "@/lib/measurement";
import { useState } from "react";
import { TacticalBoard } from "@/components/pizarra/TacticalBoard";
import { MarketHeader } from "@/components/MarketHeader";
import { Seo } from "@/components/Seo";
import { staticRoutes } from "@/data/seoRoutes.mjs";
import "./Season2027.css";
import "./Pizarra.css";

const route = staticRoutes.find((r) => r.path === "/pizarra")!;
const key = "liga1calc:favorite";
export default function Pizarra() {
  const [params] = useSearchParams();
  const requested = params.get("club") || "";
  const id = requested === "free" || Object.hasOwn(elevens, requested) ? requested : "";
  const [favorite, setFavorite] = useState(() => {
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  });
  return (
    <div className="season-shell h-full overflow-y-auto custom-scrollbar">
      <Seo title={route.title} description={route.description} path="/pizarra" />
      <MarketHeader
        favorite={favorite}
        save={(id) => {
          setFavorite(id);
          try {
            localStorage.setItem(key, id);
            if (id) measure("save_club", id);
          } catch {
            /* Only in memory when storage is blocked. */
          }
        }}
      />
      <TacticalBoard key={id} draftId={id} />
      <FeedbackFooter section="Pizarra" />
    </div>
  );
}
