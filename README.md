# Ann Arbor rentals

A personal map of Ann Arbor apartments up to $3,000 a month, with city data layers, plus a list of housing companies' own sites. Not a product, and not affiliated with any company listed.

    npm install
    npm run dev      # local site
    npm test         # code and data checks
    npm run build    # what GitHub Pages serves

Every push to `main` is tested and deployed.

## Data

- `data/listings.geojson`: the buildings on the map. Edit it directly; `npm test` checks it.
  - `price_source`, `price_url`, `price_date`: where the rent came from and how old it is. Use the date of the copy when a site serves an old one.
  - The page flags rents over 30 days old and hides them after 60.
- `data/companies.json`: housing companies' sites, shown on the second page and used to refresh listings.
  - `manager_confirmed`: whether the manager comes from a company's own site rather than a listing site.
  - `robots`: whether the site's robots.txt lets general crawlers read the floor plan page. `none` means the site has no robots.txt; `unreadable` means it refused; `unchecked` means it wasn't requested or there is no confirmed site.
  - `rents_in_html`: whether rents can be read from the page without running its scripts.
  - `checked`: the date the entry was last verified. Update it whenever you recheck.
- `data/places.json`: each building's neighborhood, nearest bus stop, park and stores. Generated; don't edit.
- `data/shops.geojson`: chain stores from OpenStreetMap (© OpenStreetMap contributors, ODbL). `npm run shops` refreshes it.
- `public/layers/`: the map's switchable layers, generated from `layers/`. `src/layers.js` lists them.
- `layers/`: raw city, county, Census and transit downloads. Only `SOURCES.md` is in the repo; it says where to get them.

After adding a listing, or changing the stores or anything in `layers/`, run `npm run layers`. It needs the raw downloads and the `unzip` command.

TheRide requires its feed to be updated within three business days of a new release. Replace `layers/transit/theride_google_transit.zip` and run `npm run layers`.

## Monthly estimates

`src/costs.js` adds typical utilities to each building's lowest rent, using the state housing agency's Region D schedule effective 2025-12-02. Replace the amounts there, and the date and link in `index.html`, when a newer schedule comes out. In the listing data, `required_fees` is the monthly amount a building publishes on top of base rent, or null when it's unknown or already included.

## Shortlist

**Compare saved** shows the saved buildings side by side. Saved and ruled-out buildings, notes and "my point" are kept in the browser's storage. They never go in the link, the repo or to another device.

## Refreshing listings

- `npm run refresh` checks the building sites a script can read and reports what changed. Add `-- --save` to write the changes, then review them, run the tests and push.
- The **Refresh rents** workflow does the same every day, or on demand from the Actions tab. It opens a pull request with the changes and the report, or updates the one already open. Nothing is published until you merge it. If no site could be read, it files an issue instead. The Harlan's page has come back empty on GitHub's servers, so refresh that one from your own computer.
- The report also lists the buildings that need a browser or a phone call, and how long each price has left before it's hidden.
- To support another site, add a reader to `scripts/readers.js`. A result is held back if no rents are found or a rent moves more than 25%.

Use the companies' own sites only. Rents from Zillow and Apartments.com are leftovers from the first collection: replace them when a building's own site has a price, and don't refresh them from there. Read only pages that robots.txt allows, don't work around blocks, and publish facts and a link, never photos or descriptions.
