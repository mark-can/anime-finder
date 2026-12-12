export const ANILIST_ENDPOINT = "https://graphql.anilist.co";
export const MIN_YEAR = 1940;
export const MAX_YEAR = new Date().getFullYear();

// Search pages are fetched several at a time through GraphQL aliases: AniList
// counts requests, not pages, so one request carrying four pages costs the
// same rate-limit budget as one carrying a single page.
export const PAGES_PER_REQUEST = 4;
export const MAX_PAGES_PER_PASS = 20;
// Details (studio, rankings, streaming, relations…) are fetched by id after the
// search, 50 ids per alias and a few aliases per request.
export const DETAILS_PER_PAGE = 50;
export const DETAIL_PAGES_PER_REQUEST = 3;

export const CACHE_TTL_MS = 30 * 60 * 1000;
export const CACHE_MAX_ENTRIES = 120;
export const COLLECTIONS_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const USER_LIST_TTL_MS = 10 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15_000;
export const INITIAL_REQUEST_GAP_MS = 750;

// Used until AniList's GenreCollection has loaded, and if it cannot be loaded.
export const GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Ecchi",
  "Fantasy",
  "Horror",
  "Mahou Shoujo",
  "Mecha",
  "Music",
  "Mystery",
  "Psychological",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];
// Adult genres are never offered: the search always runs with isAdult:false.
export const HIDDEN_GENRES = ["Hentai"];

export const FORMATS = ["TV", "TV_SHORT", "MOVIE", "ONA", "OVA", "SPECIAL"];
export const STATUSES = ["any", "finished", "ongoing"];
export const SORTS = ["score", "bayes", "votes", "finale", "trending"];
// Orders that only make sense for titles on air.
export const NOW_SORTS = ["finale", "trending"];
// "Airing now" also lists what finished this recently: those can be watched whole.
export const RECENTLY_FINISHED_DAYS = 31;
export const MIN_RATING_OPTIONS = [0, 100, 1_000, 5_000, 10_000, 50_000];
export const SEASONS = ["", "WINTER", "SPRING", "SUMMER", "FALL"];
export const COUNTRIES = ["", "JP", "CN", "KR", "TW"];
export const TAG_RANK_OPTIONS = [0, 40, 60, 80];
export const MAX_SELECTED = 10;

// "seen" hides what the user has finished or abandoned; "all" hides anything on
// their list at all, including plans.
export const LIST_HIDE_MODES = ["none", "seen", "all"];
export const SEEN_STATUSES = ["COMPLETED", "REPEATING", "DROPPED"];

// 0 means "no limit": every matching title is listed.
export const LIMIT_OPTIONS = [0, 10, 25, 50, 100];

export const USER_STORAGE_KEY = "anime-finder:user";
export const CACHE_STORAGE_PREFIX = "anime-finder:cache:";

// Signing in uses AniList's implicit grant: AniList sends the browser back to
// the redirect URL registered for a client, with the token in the URL fragment.
// Each client has exactly one redirect URL, so clients are keyed by the page
// address. A page with no client here simply doesn't offer signing in.
// Register clients at https://anilist.co/settings/developer.
export const ANILIST_AUTHORIZE_URL = "https://anilist.co/api/v2/oauth/authorize";
export const AUTH_CLIENTS = {
  "https://mark-can.github.io/anime-finder/": "53988",
};
export const AUTH_STORAGE_KEY = "anime-finder:auth";
// The page address (with its filters) to come back to after signing in.
export const AUTH_RETURN_KEY = "anime-finder:auth-return";

// Statuses a title can be given from the card dialog, in AniList's order.
export const LIST_STATUSES = ["PLANNING", "CURRENT", "COMPLETED", "REPEATING", "PAUSED", "DROPPED"];

export const RECOMMENDATIONS_SHOWN = 6;
export const RECOMMENDATIONS_TTL_MS = 24 * 60 * 60 * 1000;

// Ready-made periods offered next to the year: the decades back to the 1960s
// and the whole of AniList. Older decades are reachable with the year pickers.
export const DECADE_PRESETS = [2020, 2010, 2000, 1990, 1980, 1970, 1960];

export const DEFAULT_FILTERS = Object.freeze({
  // "Airing now": titles on air and just finished, instead of a year or range.
  now: false,
  year: MAX_YEAR,
  // 0 means a single year. Otherwise the search covers year … yearTo, and
  // seasons do not apply.
  yearTo: 0,
  season: "",
  genres: [],
  excludedGenres: [],
  tags: [],
  excludedTags: [],
  tagRank: 60,
  country: "",
  minRatings: 5_000,
  status: "any",
  sort: "score",
  limit: 0,
  formats: ["TV"],
  firstSeasons: false,
});
