import { FeedbackFooter } from "@/components/FeedbackFooter";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Building2, Mountain } from "lucide-react";
import { getTeamIdFromSlug, teamIdToSlug } from "@/data/teamSlugs";
import { initialTeams } from "@/data/teams";
import { TeamLogo } from "@/components/TeamLogo";
import { seasonTable, fixtures2026 } from "@/data/archive2026.mjs";
import { Seo, SITE_URL } from "@/components/Seo";
import { teamRoutes } from "@/data/seoRoutes.mjs";

const finalTable = seasonTable("acumulada").teams;
const base = "/historico/2026";
const TeamPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const teamId = slug ? getTeamIdFromSlug(slug) : null;
  const team = initialTeams.find((t) => t.id === teamId);
  const position = finalTable.findIndex(t => t.id === teamId) + 1;
  const teamStats = finalTable[position - 1];
  const recentResults = fixtures2026.filter(f => f.homeId === teamId || f.awayId === teamId).reverse();

  if (!team || !teamId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-bold mb-2">Equipo no encontrado</p>
          <Link to={base} className="text-primary underline">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  const seoRoute = teamRoutes.find((route) => route.path === `/equipos/${slug}`);
  const teamJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: team.name,
    sport: "Football",
    url: `${SITE_URL}${base}/equipos/${slug}`,
    location: { "@type": "Place", name: team.city, address: { "@type": "PostalAddress", addressCountry: "PE" } },
    memberOf: { "@type": "SportsOrganization", name: "Liga 1", url: SITE_URL },
  };

  const getTeamName = (id: string) => initialTeams.find((t) => t.id === id)?.name || id;
  const getTeamAbbr = (id: string) => initialTeams.find((t) => t.id === id)?.abbreviation || id;
  const getTeamColor = (id: string) => initialTeams.find((t) => t.id === id)?.primaryColor || "#666";

  return (
    <div className="h-full overflow-y-auto bg-background">
      <Seo
        title={seoRoute?.title ?? `${team.name} | Liga 1 2026`}
        description={
          seoRoute?.description ??
          `${team.name} en la Liga 1 2026: posición en la tabla, puntos, resultados de la temporada.`
        }
        path={`${base}/equipos/${slug}`}
        jsonLd={teamJsonLd}
      />
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/10 to-background border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <Link to={base} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-3 h-3" /> Histórico 2026 · Acumulada
          </Link>
          
          <div className="flex items-center gap-4">
            <TeamLogo teamId={team.id} teamName={team.name} abbreviation={team.abbreviation} primaryColor={team.primaryColor} size="lg" />
            <div>
              <h1 className="text-2xl font-bold">{team.name}</h1>
              <div className="flex flex-wrap gap-2 mt-1">
                {position && teamStats && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-medium">
                    #{position} \u2022 {teamStats.points} pts
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-6">
        {seoRoute?.related.map(link => (
          <Link key={link.path} to={link.path} className="block text-primary font-semibold underline underline-offset-4">
            {link.label}
          </Link>
        ))}
        {/* Club Info */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Informaci\u00f3n del Club</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card rounded-lg border border-border p-3 text-center">
              <MapPin className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Ciudad</p>
              <p className="text-sm font-medium">{team.city}</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-3 text-center">
              <Building2 className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Estadio</p>
              <p className="text-sm font-medium">{team.stadium}</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-3 text-center">
              <Mountain className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Altitud</p>
              <p className="text-sm font-medium">{team.altitude}m</p>
            </div>
          </div>
        </section>

        {/* Stats Table */}
        {teamStats && (
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Estad\u00edsticas - Acumulada 2026</h2>
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              <div className="grid grid-cols-4 gap-0 text-center">
                {[
                  { label: "PJ", value: teamStats.played },
                  { label: "PG", value: teamStats.won },
                  { label: "PE", value: teamStats.drawn },
                  { label: "PP", value: teamStats.lost },
                ].map((s) => (
                  <div key={s.label} className="p-3 border-b border-border">
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    <p className="text-lg font-bold">{s.value}</p>
                  </div>
                ))}
                {[
                  { label: "GF", value: teamStats.goalsFor },
                  { label: "GC", value: teamStats.goalsAgainst },
                  { label: "DG", value: teamStats.goalDifference, color: teamStats.goalDifference > 0 ? "text-green-400" : teamStats.goalDifference < 0 ? "text-red-400" : "" },
                  { label: "PTS", value: teamStats.points, color: "text-primary" },
                ].map((s) => (
                  <div key={s.label} className="p-3">
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    <p className={`text-lg font-bold ${s.color || ""}`}>{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Recent Results */}
        {recentResults.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Partidos de la fase regular</h2>
            <div className="space-y-2">
              {recentResults.map((f) => {
                const isHome = f.homeId === teamId;
                const rivalId = isHome ? f.awayId : f.homeId;
                const teamGoals = isHome ? f.homeScore : f.awayScore;
                const rivalGoals = isHome ? f.awayScore : f.homeScore;
                const result = teamGoals !== null && rivalGoals !== null
                  ? teamGoals > rivalGoals ? "G" : teamGoals < rivalGoals ? "P" : "E"
                  : null;
                const resultColor = result === "G" ? "text-green-400" : result === "P" ? "text-red-400" : "text-yellow-400";
                const resultBg = result === "G" ? "bg-green-400/10" : result === "P" ? "bg-red-400/10" : "bg-yellow-400/10";
                const rivalSlug = teamIdToSlug[rivalId];
                return (
                  <div key={f.id} className="bg-card rounded-lg border border-border p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-12">{f.phase === "apertura" ? "A" : "C"} · {f.round}</span>
                      <TeamLogo teamId={rivalId} teamName={getTeamName(rivalId)} abbreviation={getTeamAbbr(rivalId)} primaryColor={getTeamColor(rivalId)} size="sm" />
                      {rivalSlug ? (
                        <Link to={`${base}/equipos/${rivalSlug}`} className="text-sm font-medium hover:text-primary">
                          {isHome ? "vs" : "@"} {getTeamName(rivalId)}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium">{isHome ? "vs" : "@"} {getTeamName(rivalId)}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{teamGoals} - {rivalGoals}</span>
                      {result && (
                        <span className={`text-xs font-bold w-5 h-5 rounded flex items-center justify-center ${resultColor} ${resultBg}`}>
                          {result}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* All Teams Links */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Todos los Equipos</h2>
          <div className="grid grid-cols-3 gap-2">
            {initialTeams.map((t) => {
              const tSlug = teamIdToSlug[t.id];
              const isActive = t.id === teamId;
              return (
                <Link
                  key={t.id}
                  to={`${base}/equipos/${tSlug}`}
                  className={`flex items-center gap-2 p-2 rounded-lg border text-xs ${isActive ? "border-primary bg-primary/10 font-bold" : "border-border hover:border-primary/50"}`}
                >
                  <TeamLogo teamId={t.id} teamName={t.name} abbreviation={t.abbreviation} primaryColor={t.primaryColor} size="sm" />
                  <span className="truncate">{t.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
      <FeedbackFooter section={team.name + " · 2026"} />
    </div>
  );
};

export default TeamPage;
