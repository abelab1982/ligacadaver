// Import once. No UPDATE on re-runs: preserve live edits and data.
import {clubs,cutoff} from "../src/data/market2027.mjs";

import {reporters} from "../src/data/marketReviews2027.mjs";
const roster=[...new Set(clubs.flatMap(c=>[...c.altas,...c.bajas,...c.voceados].map(m=>m.player)))];
const snapshot={clubs:clubs.map(({moves,...c})=>c),cutoff,roster,reporters:[...reporters]};
console.log("insert into radar_private.market_2027(season,snapshot) values(2027,'"+JSON.stringify(snapshot).replaceAll("'","''")+"'::jsonb) on conflict(season) do nothing;");
