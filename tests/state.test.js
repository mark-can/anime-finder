import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_FILTERS } from "../src/config.js";
import { buildShareUrl, needsRefetch, parseNameList, parseUrlState, sameFilters } from "../src/state.js";

function filtersWith(overrides = {}) {
  return {
    ...DEFAULT_FILTERS,
    genres: [...DEFAULT_FILTERS.genres],
    excludedGenres: [],
    tags: [],
    excludedTags: [],
    formats: [...DEFAULT_FILTERS.formats],
    ...overrides,
  };
}

test("parseUrlState validates values and preserves an explicit empty genre list", () => {
  const state = parseUrlState(
    "?lang=ru&year=2024&genres=&min=100&status=ongoing&sort=votes&limit=10&formats=TV,OVA",
  );

  assert.equal(state.language, "ru");
  assert.equal(state.filters.year, 2024);
  assert.deepEqual(state.filters.genres, []);
  assert.equal(state.filters.minRatings, 100);
  assert.equal(state.filters.status, "ongoing");
  assert.equal(state.filters.sort, "votes");
  assert.equal(state.filters.limit, 10);
  assert.deepEqual(state.filters.formats, ["TV", "OVA"]);
});

test("links from before multi-genre support still open the right genre", () => {
  assert.deepEqual(parseUrlState("?genre=Drama").filters.genres, ["Drama"]);
  assert.deepEqual(parseUrlState("?genre=").filters.genres, []);
});

test("parseUrlState reads season, country, tags, exclusions and the sequel filter", () => {
  const state = parseUrlState(
    "?genres=Action,Drama&xgenres=Ecchi,Action&tags=Isekai&xtags=Harem&tagrank=80&season=SPRING&country=JP&first=1",
  );

  assert.deepEqual(state.filters.genres, ["Action", "Drama"]);
  // A genre cannot be required and excluded at once; required wins.
  assert.deepEqual(state.filters.excludedGenres, ["Ecchi"]);
  assert.deepEqual(state.filters.tags, ["Isekai"]);
  assert.deepEqual(state.filters.excludedTags, ["Harem"]);
  assert.equal(state.filters.tagRank, 80);
  assert.equal(state.filters.season, "SPRING");
  assert.equal(state.filters.country, "JP");
  assert.equal(state.filters.firstSeasons, true);
});

test("parseUrlState falls back for unsupported values", () => {
  const state = parseUrlState(
    "?min=123&status=nope&sort=random&limit=7&season=MONSOON&country=XX&tagrank=55",
  );

  assert.equal(state.filters.minRatings, DEFAULT_FILTERS.minRatings);
  assert.equal(state.filters.status, DEFAULT_FILTERS.status);
  assert.equal(state.filters.sort, DEFAULT_FILTERS.sort);
  assert.equal(state.filters.limit, DEFAULT_FILTERS.limit);
  assert.equal(state.filters.season, "");
  assert.equal(state.filters.country, "");
  assert.equal(state.filters.tagRank, DEFAULT_FILTERS.tagRank);
});

test("parseNameList drops malformed names, duplicates and anything past the cap", () => {
  assert.deepEqual(parseNameList("Sci-Fi, Slice of Life,<script>,Sci-Fi"), ["Sci-Fi", "Slice of Life"]);
  assert.equal(parseNameList(Array.from({ length: 15 }, (_, index) => `Tag ${index}`).join(",")).length, 10);
  assert.deepEqual(parseNameList(null), []);
});

test("the default view asks for every genre, 5,000+ ratings, TV only, and an unlimited list", () => {
  const state = parseUrlState("");

  assert.equal(state.filters.minRatings, 5_000);
  assert.equal(state.filters.limit, 0);
  assert.deepEqual(state.filters.formats, ["TV"]);
  assert.deepEqual(state.filters.genres, []);
  assert.equal(state.filters.firstSeasons, false);
});

test("share URLs round-trip the selected filters", () => {
  const filters = filtersWith({
    year: 2024,
    season: "FALL",
    genres: ["Drama", "Romance"],
    excludedGenres: ["Ecchi"],
    tags: ["Time Travel"],
    excludedTags: ["Harem"],
    tagRank: 40,
    country: "KR",
    minRatings: 5_000,
    status: "finished",
    sort: "bayes",
    limit: 50,
    formats: ["TV", "MOVIE"],
    firstSeasons: true,
  });
  const url = buildShareUrl(filters, "ru", { href: "https://example.com/anime-finder/?old=1" });
  const parsed = parseUrlState(url.search);

  assert.equal(parsed.language, "ru");
  assert.equal(sameFilters(parsed.filters, filters), true);
});

test("needsRefetch only asks AniList again when the query itself changed", () => {
  const base = filtersWith();

  assert.equal(needsRefetch(base, filtersWith({ limit: 10 })), false);
  assert.equal(needsRefetch(base, filtersWith({ firstSeasons: true })), false);
  assert.equal(needsRefetch(base, filtersWith({ sort: "votes" })), false);
  assert.equal(needsRefetch(base, filtersWith({ season: "WINTER" })), true);
  assert.equal(needsRefetch(base, filtersWith({ tags: ["Isekai"] })), true);
  assert.equal(needsRefetch(base, filtersWith({ formats: ["TV", "ONA"] })), true);
});

test("a cut-short list is refetched when the new sort changes the server order", () => {
  const base = filtersWith({ sort: "score" });

  assert.equal(needsRefetch(base, filtersWith({ sort: "votes" }), { truncated: true }), true);
  // Score and weighted score share AniList's SCORE_DESC order.
  assert.equal(needsRefetch(base, filtersWith({ sort: "bayes" }), { truncated: true }), false);
});

test("a `to` year turns the year into a range and drops the season", () => {
  const state = parseUrlState("?year=2010&to=2019&season=SPRING");
  assert.equal(state.filters.year, 2010);
  assert.equal(state.filters.yearTo, 2019);
  assert.equal(state.filters.season, "");

  const url = buildShareUrl(state.filters, "en", { href: "https://example.com/anime-finder/" });
  assert.equal(url.searchParams.get("to"), "2019");
  assert.equal(url.searchParams.has("season"), false);
  assert.equal(sameFilters(parseUrlState(url.search).filters, state.filters), true);
});

test("a `to` before the year, after the last year or malformed means a single year", () => {
  assert.equal(parseUrlState("?year=2010&to=2005").filters.yearTo, 0);
  assert.equal(parseUrlState("?year=2010&to=9999").filters.yearTo, 0);
  assert.equal(parseUrlState("?year=2010&to=abc").filters.yearTo, 0);
  assert.equal(parseUrlState("?year=2010").filters.yearTo, 0);
});

test("changing the range needs a new search", () => {
  const base = parseUrlState("?year=2010&to=2019").filters;
  assert.equal(needsRefetch(base, { ...base, yearTo: 2015 }), true);
});

test("airing now has its own link and opens on the finale order", () => {
  const state = parseUrlState("?now=1&year=2010&to=2019");
  assert.equal(state.filters.now, true);
  assert.equal(state.filters.sort, "finale");
  const url = buildShareUrl(state.filters, "en", { href: "https://example.com/anime-finder/" });
  assert.equal(url.searchParams.get("now"), "1");
  assert.equal(url.searchParams.has("year"), false);
  assert.equal(url.searchParams.has("to"), false);
});

test("airing-only orders fall back to the score outside airing now", () => {
  assert.equal(parseUrlState("?year=2024&sort=finale").filters.sort, "score");
  assert.equal(parseUrlState("?now=1&sort=trending").filters.sort, "trending");
});
