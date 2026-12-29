import { ownerOf } from "../../supabase/functions/x-radar/channels.mjs";
import { categories, describe, statusOf } from "../data/market2027.mjs";

export const newsKey = "liga1calc:mercado:2027:v1";
const legacyKey = "liga1calc:radar:2027";

// Dates belong to individual publications. Never date an undated transfer
// using the catalog cutoff or an earlier report about the same player.
export function snapshot(clubs, posts) {
  const moves = {};
  for (const club of clubs) {
    for (const category of Object.keys(categories)) {
      for (const m of club[category]) {
        moves[club.id + "/" + category + "/" + m.player] = JSON.stringify([
          statusOf(category, m),
          describe(category, m),
          m.officialPost?.url || "",
        ]);
      }
    }
  }
  return { moves, ids: posts.map((p) => p.id) };
}

export function previousVisit(store) {
  try {
    const raw = store.getItem(newsKey);
    const data = raw ? JSON.parse(raw) : { ids: JSON.parse(store.getItem(legacyKey) || "null"), moves: null };
    if (!Array.isArray(data?.ids) || !data.ids.every((id) => typeof id === "string")) return null;
    if (
      raw &&
      (!data.moves ||
        Array.isArray(data.moves) ||
        typeof data.moves !== "object" ||
        !Object.values(data.moves).every((v) => typeof v === "string"))
    )
      return null;
    return data;
  } catch {
    return null;
  }
}

export function newsFeed(clubs, posts, previous, scope = "") {
  const seen = new Set(previous?.ids);
  const news = [];
  const updated = new Set();
  for (const post of [...posts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))) {
    if (scope && !post.clubs[scope]) continue;
    const ids = Object.keys(post.clubs);
    const owner = post.official ? ownerOf(post.handle) : "";
    const id = scope || owner || ids.find((id) => post.clubs[id] === "altas") || ids[0];
    const club = clubs.find((c) => c.id === id);
    if (!club) continue;
    const fresh = !!previous && !seen.has(post.id);
    if (fresh) for (const c of ids) updated.add(c + "/" + post.clubs[c] + "/" + post.player);
    news.push({
      key: post.id,
      club,
      player: post.player,
      category: post.clubs[id],
      date: post.date,
      detail: post.context,
      status: owner ? (id === owner ? "Comunicado del club" : "Comunicado de " + post.author) : "Prensa",
      source: "@" + post.handle,
      url: post.url,
      article: post.article,
      official: post.official,
      fresh,
    });
  }
  const changes = [];
  const current = snapshot(clubs, posts).moves;
  for (const club of clubs) {
    if (scope && club.id !== scope) continue;
    for (const category of Object.keys(categories)) {
      for (const m of club[category]) {
        const key = club.id + "/" + category + "/" + m.player;
        const fresh = !!previous?.moves && previous.moves[key] !== current[key];
        if (updated.has(key) || (!fresh && (!scope || news.length))) continue;
        changes.push({
          key,
          club,
          player: m.player,
          category,
          date: null,
          detail: describe(category, m),
          status: statusOf(category, m),
          source: m.officialPost?.label || m.source.label,
          url: m.officialPost?.url || m.source.url,
          article: null,
          official: !!m.announced,
          fresh,
        });
      }
    }
  }
  return [...news.filter((n) => n.fresh), ...changes, ...news.filter((n) => !n.fresh)];
}

// Prioritize different players in the small preview. The full history keeps every source.
export function highlights(items) {
  const players = new Set();
  return items
    .filter((n) => {
      if (players.has(n.player)) return false;
      players.add(n.player);
      return true;
    })
    .slice(0, 3);
}

export function nextMatches(season, ready, id) {
  if (!ready || !id) return [];
  const order = season.stages.map((s) => s.id);
  return season.fixtures
    .filter((f) => [f.homeId, f.awayId].includes(id) && f.homeScore == null && f.awayScore == null)
    .sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage) || a.round - b.round)
    .slice(0, 3)
    .map((f) => ({
      id: f.id,
      stage: season.stages.find((s) => s.id === f.stage).label,
      round: f.round,
      home: season.names[f.homeId],
      away: season.names[f.awayId],
    }));
}
