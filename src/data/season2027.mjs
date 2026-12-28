import { validateSeason } from "../lib/standings.mjs";

// Populate only from the published bases and official fixture. See the
// regression test for the data contract. Never infer entrants from transfers.
export const season = {
  year: 2027, published: false, basesUrl: null, fixtureUrl: null,
  names: {}, rules: null, stages: [], tables: [], fixtures: [],
};
export const ready = validateSeason(season);
