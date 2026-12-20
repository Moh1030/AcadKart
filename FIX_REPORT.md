# AcadKart Header & Location Patch Report

## Commits & Steps

- **Step 1 (`9e6be63`):** Removed the full-width "Browse by aisle" section from `Home.jsx` and deleted unused `BrowseAisle.jsx`, `CategoryChips.jsx`, and `FlowingMenu.jsx`. Kept `AisleList.jsx` shared by the header `Buy ▾` mega-dropdown and mobile menu accordion. Landing order is now: **Hero → Buy/Sell/Rent Explainer → Latest Listings (with toolbar) → Trust → Closing Band → Footer**.
- **Step 2 (this commit):** Moved `LocationBadge` directly underneath the `Acadkart` logo inside the header's left block (`flex-col gap-[2px]`), removed the standalone location chip from the main header row and mobile menu, kept it visible when the expandable search opens, added the popover (desktop `w-72` / mobile bottom sheet) with `Use my current location`, `Choose my college` (reusing `getStates`, `getCities`, `searchColleges`), and `Reset`, and extended `useGeolocation` to prioritize `ak_location` coordinates without changing its public API (`{ location, isRealLocation, error }`).

## Files Changed

- `src/features/listings/pages/Home.jsx` (removed Browse by aisle section)
- Deleted: `src/features/listings/components/Home/BrowseAisle.jsx`, `src/features/listings/components/Home/CategoryChips.jsx`, `src/components/reactbits/FlowingMenu/FlowingMenu.jsx`
- `src/utils/landmark.js` (new — `ak_location` storage + events, Nominatim forward/reverse geocode, Overpass 800m campus lookup, 7-day localStorage cache, 1 req/s throttle, `shortenCollegeLabel`, `dedupeJoin`)
- `src/hooks/useGeolocation.js` (reads `ak_location` first, skips GPS prompt when coords exist, reacts to `ak-location-change` and `storage` events)
- `src/components/layout/Header/LocationBadge.jsx` (stacked landmark button + desktop popover / mobile bottom sheet + college picker)
- `src/components/layout/Header/Header.jsx` (stacked left block `Logo` + `LocationBadge`, removed standalone chip from main row & mobile menu)
- `src/components/layout/Footer.jsx` (added `Location data © OpenStreetMap contributors`)

## Landmark Label Priority Order

1. **Manual college (`ak_location.source === 'college'`):** Selected via State → City → College (`getStates` / `getCities` / `searchColleges`). Shortened via `shortenCollegeLabel` (preserves parenthetical acronyms like `MNIT` / `IEM` and strips verbose `Institute of` / `University of` only when unambiguous). Forward-geocoded once via Nominatim to obtain `lat`/`lng`; preserves existing coords if geocoding fails.
2. **GPS landmark (`ak_location.source === 'gps'`):** Reverse-geocoded via Nominatim `zoom=18&addressdetails=1&namedetails=1` picking the first match from: `namedetails.name` (when class/type is university/college/school/hospital/building) → `address.university` → `address.college` → `address.school` → `address.amenity` → `address.building` → if only suburb/neighbourhood/road level, runs **one** Overpass query for nearest `amenity=university|college` within `800 m` → fallback `dedupeJoin(localArea, city)` (prevents `"Hazaribagh, Hazaribagh"`).
3. **Signed-in profile college (`user.college`):** Shortened display name when no `ak_location` is saved.
4. **Fallback:** `"Set your campus"`.

On GPS or geocoding failure, shows toast `"Couldn't detect a landmark — choose your college instead"` and automatically opens the college picker. Raw coordinates are never displayed.

## API Usage & Rate Limits

- **Nominatim (`nominatim.openstreetmap.org`):** Forward search (`search?format=jsonv2&q=<college>, <city>&limit=1`) and reverse geocode (`reverse?format=jsonv2&zoom=18&addressdetails=1&namedetails=1`). Strictly throttled to **max 1 request per second** (`1050 ms` gate) and cached in `localStorage` (`ak_geocode_cache_v1`) for **7 days** (reverse keys rounded to 3 decimals).
- **Overpass (`overpass-api.de/api/interpreter`):** Called **only** when Nominatim reverse geocoding returns suburb/neighbourhood/road level, querying `amenity~"^(university|college)$"` within `800 m`. Shares the same 1 req/s throttle and result is stored inside the same 7-day cache entry.
- Attribution added in `Footer.jsx` and inside the college picker: **`Location data © OpenStreetMap contributors`**.

## Verification Results

- **`npm run build`:** PASSED (`8.70s`, `2021` modules, `dist/assets/index-BpRZBM9x.css` `46.43 kB`, `dist/assets/index-q2XLlF6H.js` `71.72 kB`).
- **Palette / blur / gradient grep over `src/`:** **0 matches** (excluding CSS comments in `src/styles/index.css`).
- **Verified in code:** No aisle section on `Home.jsx`; `AisleList` remains wired in `Header.jsx` (`Buy ▾` mega-dropdown & mobile accordion); `LocationBadge` sits directly inside the left logo block outside the collapsing nav wrapper; `useGeolocation` preserves `{ location, isRealLocation, error }`.

## Not Verified in This Session

- **Live browser layout & overflow checks (`1920`, `1280`, `768`, `390px`)**, **expanding search interaction**, and **live Nominatim/Overpass network requests** (e.g., selecting `"MNIT Jaipur"` and verifying nearest sorting or GPS campus lookup) were **not executed** because Chrome remote debugging (`DevToolsActivePort`) is unavailable in this environment. The dev server is live at `http://localhost:5174/`.
- **`npm run lint`** was not re-run (still blocked by the pre-existing `eslint.config.js` missing JSX parser config across the repo).
