// One outcome per move. Only reviewed, explicit forecasts are eligible.
// Multiple accounts may predict the same move. A repeat by the same account
// is counted once, retaining the earliest eligible timestamp.
export const minimumResolved = 10;
const time = item => Date.parse(item.date);
const ensure = (ok, message) => { if (!ok) throw new Error(message); };

// A cited post is a pointer, not a new forecast. Require a reviewed, direct
// original for the same player and destination, even if only the copy was listed.
function original(post, lookup) {
  const visited=new Set();
  while (post?.originId) {
    ensure(!visited.has(post.id),"Circular attribution");
    visited.add(post.id);
    const next=lookup.get(post.originId);
    ensure(next && next.player===post.player && !next.official && time(next)<=time(post),"Invalid origin");
    post=next;
  }
  return post;
}

export function evaluateMoves(posts, reviews, reporters) {
  const lookup = new Map(posts.map(p => [p.id, p]));
  ensure(lookup.size===posts.length, "Duplicate post ID");
  const seen = new Set();
  const byMove = new Map();
  for (const review of reviews) {
    const {destination, player, announcement, rejection} = review;
    const key = JSON.stringify([player, destination]);
    ensure(!byMove.has(key) && player && destination && review.reports.length, "Duplicate or empty move");
    ensure(!(announcement && rejection), "Conflicting outcomes");
    const official = lookup.get(announcement);
    if (announcement) {
      ensure(official?.official && official.player === player && official.clubs[destination] === "altas" &&
        Number.isFinite(time(official)), "Invalid destination announcement");
    }
    // Rejections require dated editorial evidence. Never auto-close on silence.
    if (rejection) {
      ensure(Number.isFinite(time(rejection)) && rejection.url?.startsWith("https://") && rejection.reason,
        "Missing rejection evidence");
    }
    const outcome = official || rejection;
    const earliest = new Map();
    for (const id of review.reports) {
      const entry=lookup.get(id);
      ensure(entry && !entry.official && Object.hasOwn(entry.clubs,destination),"Invalid forecast");
      const p = original(entry,lookup);
      ensure(p && !p.official && p.player === player && reporters.has(p.handle) &&
        Object.hasOwn(p.clubs,destination) && Number.isFinite(time(p)) && !seen.has(id), "Invalid forecast");
      seen.add(id);
      if (p.origins?.length || p.relay || (outcome && time(p) >= time(outcome))) continue;
      const author = p.handle.toLowerCase();
      if (!earliest.has(author) || time(p) < time(earliest.get(author))) earliest.set(author, p);
    }
    const candidates = [...earliest.values()].sort((a,b) => time(a) - time(b));
    byMove.set(key, candidates.map((report,i) => ({
      player, destination, report, outcome,
      state: official ? "hit" : rejection ? "miss" : "open",
      leadHours: official ? Math.floor((time(official) - time(report)) / 3600000) : null,
      // A unique first report within this sample, never an industry-wide scoop.
      first: Boolean(official && i === 0 && candidates.length > 1 && time(report) < time(candidates[1])),
    })));
  }
  return [...byMove.values()].flat().sort((a,b) => time(b.report) - time(a.report));
}

export function ranking(cases, club = "") {
  const subset = cases.filter(c => !club || Object.hasOwn(c.report.clubs,club));
  const authors = new Map();
  for (const item of subset) {
    const {handle, author} = item.report;
    const key=handle.toLowerCase();
    if (!authors.has(key)) authors.set(key, {handle, author, items: []});
    authors.get(key).items.push(item);
  }
  const rows = [...authors.values()].map(row => {
    const hits = row.items.filter(c => c.state === "hit");
    const misses = row.items.filter(c => c.state === "miss").length;
    const resolved = hits.length + misses;
    const hours = hits.map(c => c.leadHours).sort((a,b) => a-b);
    const mid = Math.floor(hours.length/2);
    // Use all reviewed destinations. Filtering to one team cannot create a specialty.
    const counts = new Map();
    for (const item of cases) if (item.report.handle.toLowerCase()===row.handle.toLowerCase()) {
      counts.set(item.destination,(counts.get(item.destination)||0)+1);
    }
    const coverage = [...counts].map(([id,count])=>({id,count})).sort((a,b)=>b.count-a.count);
    const total = coverage.reduce((n,c)=>n+c.count,0);
    const specialty = coverage[0].count>=3 && coverage[0].count>total/2 ? coverage[0].id : null;
    return {...row, coverage, specialty, remaining:Math.max(0,minimumResolved-resolved), hits: hits.length, misses, resolved, pending: row.items.length - resolved,
      medianHours: hours.length ? Math.floor((hours[mid] + hours[Math.floor((hours.length-1)/2)]) / 2) : null,
      firsts: hits.filter(c => c.first).length,
      rate: resolved >= minimumResolved ? hits.length / resolved : null,
    };
  }).sort((a,b) => (b.rate ?? -1) - (a.rate ?? -1) || b.hits-a.hits || b.resolved-a.resolved || a.author.localeCompare(b.author, "es"));
  let rank = null;
  return rows.map((row,i) => {
    if (row.rate === null) rank = null;
    else if (!i || row.rate !== rows[i-1].rate) rank = i+1;
    return {...row, rank};
  });
}
