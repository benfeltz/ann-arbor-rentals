# Ann Arbor rentals

A personal map of Ann Arbor apartments from $1,500 to $3,000 a month, with city data layers, plus a list of housing companies' own sites. Not a product, and not affiliated with any company listed.

    npm install
    npm run dev      # local site
    npm test         # code and data checks
    npm run build    # what GitHub Pages serves

Every push to `main` is tested and deployed.

## Data

- `data/listings.*`: apartment buildings. Rents go stale quickly; confirm with the building.
- `data/companies.json`: housing companies' sites, shown on the second page and used to refresh listings.
  - `manager_confirmed`: whether the manager comes from a company's own site rather than a listing site.
  - `robots`: whether the site's robots.txt lets general crawlers read the floor plan page. `none` means the site has no robots.txt; `unreadable` means it refused; `unchecked` means it wasn't requested or there is no confirmed site.
  - `rents_in_html`: whether rents can be read from the page without running its scripts.
  - `checked`: the date the entry was last verified. Update it whenever you recheck.
- `layers/`: raw city, county, Census and transit downloads. Only `SOURCES.md` is in the repo; it says where to get them.

## Refreshing listings

Run by hand, using the companies' own sites first. Read only pages that robots.txt allows, don't work around blocks, and publish facts and a link, never photos or descriptions.
