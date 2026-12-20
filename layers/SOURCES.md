# Ann Arbor municipal GIS data: sources

Collected 2026-11-27. Every shapefile zip here was opened and its feature count read from the file.

## City of Ann Arbor open data portal

Portal: <https://data.a2gov.org/> (geospatial list: <https://data.a2gov.org/search?tags=geospatial>).
Catalog API used to list everything: <https://ckan.a2gov.org/api/3/action/package_search?rows=1000>.
Terms: <https://www.a2gov.org/services/data-catalog>. Most datasets say "License not specified"; AAATA Bus Stops is CC0.
All city layers except bus stops use NAD 1983 StatePlane Michigan South (feet). Bus stops use NAD 1983 latitude/longitude.

The five files with capitalised names (`AA_Address.zip`, `AA_Floodplain.zip`, `AA_Parks.zip`, `AA_RoadCenterline.zip`, `AATABusStops.zip`) were already in this folder and were left as they were; the link is the portal's current copy of the same layer.

| File | Dataset page | Shape | Features | Direct download |
|---|---|---|---|---|
| `AATABusStops.zip` | [AAATA Bus Stops](https://data.a2gov.org/@city-of-ann-arbor/aaata-bus-stops) | points | 1,616 | [zip](https://ckan.a2gov.org/dataset/f0ba2caf-3d44-4574-91f6-e73beeadd8c1/resource/bf9be16b-78cb-4561-b7df-8c79348e26ad/download/aatabusstops.zip) |
| `AA_Address.zip` | [Address Points](https://data.a2gov.org/@city-of-ann-arbor/address-points) | points | 39,271 | [zip](https://ckan.a2gov.org/dataset/20096a60-3bd6-4c60-ad11-11190fe8a789/resource/cfb8068f-55a4-4caf-be26-cf3d2b963ea7/download/aa_address.zip) |
| `aa_building_footprints.zip` | [Building Footprints](https://data.a2gov.org/@city-of-ann-arbor/building-footprints) | areas | 35,112 | [zip](https://ckan.a2gov.org/dataset/43aacacb-0d98-4cd0-9348-fffeb942027b/resource/ff64c86e-6473-4b1f-a419-03aee08f187c/download/aa_building_footprints.zip) |
| `aa_catchbasins.zip` | [Catch Basins](https://data.a2gov.org/@city-of-ann-arbor/catch-basins) | points | 18,559 | [zip](https://ckan.a2gov.org/dataset/338bf68f-22dc-4c8e-b0f9-bd31dfa855ca/resource/6d65d848-bd62-4008-a7a1-b7073c6167cc/download/aa_catchbasins.zip) |
| `aa_city_boundary.zip` | [City Boundary](https://data.a2gov.org/@city-of-ann-arbor/city-boundary) | areas | 1 | [zip](https://ckan.a2gov.org/dataset/c5d51794-60bb-478e-8cef-da420869d98d/resource/9320efa9-1fbe-4c8c-b179-2663d44ebf58/download/aa_city_boundary.zip) |
| `aa_city_owned_land.zip` | [City Owned Land](https://data.a2gov.org/@city-of-ann-arbor/city-owned-land) | areas | 447 | [zip](https://ckan.a2gov.org/dataset/cda8ef3a-bc31-49f0-8071-5271e9035123/resource/e22242ed-cdc6-4690-9e85-834a994384d6/download/aa_city_owned_land.zip) |
| `aa_zipcodes.zip` | [City of Ann Arbor Area Zipcodes](https://data.a2gov.org/@city-of-ann-arbor/city-of-ann-arbor-area-zipcodes) | areas | 17 | [zip](https://ckan.a2gov.org/dataset/78e6b220-7e8a-439c-9534-16586578fd32/resource/b57609cd-de1c-4cba-8613-df4320f675a4/download/aa_zipcodes.zip) |
| `aa_landuse.zip` | [Current Land Use](https://data.a2gov.org/@city-of-ann-arbor/land-use) | areas | 5,051 | [zip](https://ckan.a2gov.org/dataset/ede3b10b-c75a-47d8-be37-11957819aa99/resource/3ec0dd74-02b7-41fd-88b7-7d1760d3ba5e/download/aa_landuse.zip) |
| `aa_dda_boundary.zip` | [DDA Boundary](https://data.a2gov.org/@city-of-ann-arbor/dda-boundary) | areas | 1 | [zip](https://ckan.a2gov.org/dataset/c64e800a-725f-4f6b-9a18-58bffdea4acb/resource/85ca1a61-1760-4c11-b385-fecc62142e90/download/aa_dda_boundary.zip) |
| `aa_hydrants.zip` | [Fire Hydrants](https://data.a2gov.org/@city-of-ann-arbor/fire-hydrants) | points | 4,218 | [zip](https://ckan.a2gov.org/dataset/ecbfd4e7-fe1e-4b8d-ab59-0f74e346aefb/resource/2230bb82-50e5-4102-b279-236f768622b2/download/aa_hydrants.zip) |
| `AA_Floodplain.zip` | [Floodplain](https://data.a2gov.org/@city-of-ann-arbor/floodplain) | areas | 1 | [zip](https://ckan.a2gov.org/dataset/31d056de-af54-43c8-8f5b-f2f34a2553cf/resource/986f803c-3c4e-4cc4-aca0-d62e5904acb7/download/aa_floodplain.zip) |
| `aa_floodplainzeropointtwo.zip` | [Floodplain Extended Area](https://data.a2gov.org/@city-of-ann-arbor/floodplain-extended-area) | areas | 10 | [zip](https://ckan.a2gov.org/dataset/c2a7caa8-4b91-492f-9092-59127d1da526/resource/911a3e25-2d86-499f-b8b4-8071e12cdd34/download/aa_floodplainzeropointtwo.zip) |
| `aa_floodway.zip` | [Floodway](https://data.a2gov.org/@city-of-ann-arbor/floodway) | areas | 70 | [zip](https://ckan.a2gov.org/dataset/debc1ca9-f7ba-4215-9eb8-c6a8467086d3/resource/b2675053-0454-4e99-8e30-ec91ff0d8ca9/download/aa_floodway.zip) |
| `aa_futurelanduse.zip` | [Future Land Use](https://data.a2gov.org/@city-of-ann-arbor/future-land-use) | areas | 270 | [zip](https://ckan.a2gov.org/dataset/868a3adf-10f3-4958-915c-d2d873127976/resource/108acf34-359c-4df1-95e9-79a57acdaecb/download/aa_futurelanduse.zip) |
| `aa_greenbelt.zip` | [Greenbelt Area](https://data.a2gov.org/@city-of-ann-arbor/greenbelt-area) | areas | 2 | [zip](https://ckan.a2gov.org/dataset/76fb9e96-b00a-40de-8bf1-2414f1bdb4d4/resource/6099db1b-793b-49d6-988c-9c649bedacc5/download/aa_greenbelt.zip) |
| `aa_greenbeltproperties.zip` | [Greenbelt Properties](https://data.a2gov.org/@city-of-ann-arbor/greenbelt-properties) | areas | 94 | [zip](https://ckan.a2gov.org/dataset/b6e43ac2-faac-4964-b166-7f79835106ba/resource/4cccfdfe-988c-42d0-9125-085863102afe/download/aa_greenbeltproperties.zip) |
| `aa_historic_districts.zip` | [Historic Districts](https://data.a2gov.org/@city-of-ann-arbor/historic-districts) | areas | 15 | [zip](https://ckan.a2gov.org/dataset/d66f46af-f050-4e5e-a3ef-2bc9de1cc115/resource/191b52d3-67b8-4f85-86e8-dfc6cfb3aba6/download/aa_historic_districts.zip) |
| `aa_hotels.zip` | [Hotels](https://data.a2gov.org/@city-of-ann-arbor/hotels) | points | 4,218 | [zip](https://ckan.a2gov.org/dataset/736f999a-45fe-48fa-9f4a-3c90c858f8c8/resource/acbee38b-196c-4a15-a044-813f9c24db48/download/aa_hotels.zip) |
| `aa_neighborhoods.shp.zip` | [Neighborhoods](https://data.a2gov.org/@city-of-ann-arbor/neighborhoods) | areas | 52 | [zip](https://ckan.a2gov.org/dataset/978b4315-bac0-487e-a481-5707f905d4a1/resource/0a73ea3a-8941-462e-87d3-5977bd204874/download/aa_neighborhoods.shp.zip) |
| `aa_non_city_open_spaces.zip` | [Non City Open Spaces](https://data.a2gov.org/@city-of-ann-arbor/non-city-open-spaces) | areas | 43 | [zip](https://ckan.a2gov.org/dataset/cdac1c7a-8eea-44ef-8a52-0bd71518d8cc/resource/36e1e257-3d07-45b3-8495-1bdc2d51659f/download/aa_non_city_open_spaces.zip) |
| `aa_nonmotorized.zip` | [Non-Motorized Routes](https://data.a2gov.org/@city-of-ann-arbor/non-motorized-routes) | lines | 2,370 | [zip](https://ckan.a2gov.org/dataset/de971a58-43e3-40f9-b8e0-ee3e77afd711/resource/d8d47602-f45f-4e0d-9f0d-8d788cf54e27/download/aa_nonmotorized.zip) |
| `aa_parkamenities.zip` | [Park Amenities](https://data.a2gov.org/@city-of-ann-arbor/park-amenities) | points | 1,781 | [zip](https://ckan.a2gov.org/dataset/40f63488-56b8-4afc-8b9d-7aad1010de1f/resource/09cb5879-ac84-40fe-8d12-0f146bfa3869/download/aa_parkamenities.zip) |
| `AA_Parks.zip` | [Parks](https://data.a2gov.org/@city-of-ann-arbor/parks) | areas | 164 | [zip](https://ckan.a2gov.org/dataset/17dd7a5f-5607-4df3-b892-01abca9b1eba/resource/7c4b7093-7f9c-4f3b-8e2a-15eb31c70f9a/download/aa_parks.zip) |
| `aa_polling_locations.zip` | [Polling Locations](https://data.a2gov.org/@city-of-ann-arbor/polling-locations) | points | 41 | [zip](https://ckan.a2gov.org/dataset/81272991-ea42-4845-afbc-c3854c0c2af5/resource/f6c638b6-ac9d-4498-b00b-3aaaffa53f0b/download/aa_polling_locations.zip) |
| `AA_RoadCenterline.zip` | [Road Centerline](https://data.a2gov.org/@city-of-ann-arbor/road-centerline) | lines | 9,757 | [zip](https://ckan.a2gov.org/dataset/b9c4f1d0-c96a-4456-859e-5c80b4ff37d9/resource/bea05f05-8179-46e6-912e-8189a7796bb3/download/aa_roadcenterline.zip) |
| `aa_schools.zip` | [Schools](https://data.a2gov.org/@city-of-ann-arbor/schools) | areas | 38 | [zip](https://ckan.a2gov.org/dataset/e40d794d-8b84-4e1a-bc69-aa9ef6135533/resource/52fcb1a3-2964-4808-a3d9-07c00d261060/download/aa_schools.zip) |
| `aa_trees.zip` | [Street Trees](https://data.a2gov.org/@city-of-ann-arbor/street-trees) | points | 77,304 | [zip](https://ckan.a2gov.org/dataset/653f6c44-95a6-4ca7-a4dc-a88cbe1025a3/resource/7087f498-fe1d-4259-ba72-4ae704f2a3b0/download/aa_trees.zip) |
| `aa_streetlights.zip` | [Streetlights](https://data.a2gov.org/@city-of-ann-arbor/streetlights) | points | 11,567 | [zip](https://ckan.a2gov.org/dataset/352ac737-a717-4ff0-8501-f2b6315fc77e/resource/f8277648-f483-4bfd-b59f-8077abb85b0f/download/aa_streetlights.zip) |
| `aa_university.zip` | [University Owned Land](https://data.a2gov.org/@city-of-ann-arbor/university-owned-land) | areas | 318 | [zip](https://ckan.a2gov.org/dataset/bb50cfd7-4cd9-4198-b438-0ce1add8acb8/resource/3e427a33-7a2b-491c-b724-b55cc37618b0/download/aa_university.zip) |
| `aa_wards_and_precincts.zip` | [Wards and Precincts](https://data.a2gov.org/@city-of-ann-arbor/wards-and-precincts) | areas | 41 | [zip](https://ckan.a2gov.org/dataset/8c6a26f9-1e91-448e-89ca-e83c0126cd94/resource/b05cf42e-7505-403f-88b1-fb4ae124bacb/download/aa_wards_and_precincts.zip) |
| `aa_waterbodies.zip` | [Waterbodies](https://data.a2gov.org/@city-of-ann-arbor/waterbodies) | areas | 875 | [zip](https://ckan.a2gov.org/dataset/6b3d940b-cabd-4a55-a3f1-e75fb8770f90/resource/cab25c34-1649-44f8-a03c-1caa0d6d7200/download/aa_waterbodies.zip) |
| `aa_zoning_districts.zip` | [Zoning Districts](https://data.a2gov.org/@city-of-ann-arbor/zoning-districts) | areas | 826 | [zip](https://ckan.a2gov.org/dataset/970c31c9-c9c4-4082-a173-a97addf91642/resource/94997287-394a-46ca-91b1-abc4a4115ea0/download/aa_zoning_districts.zip) |

Known problems:

- `aa_hotels.zip` does not look like hotels. It holds 4,218 points with a single `GlobalID` column, the same count as the fire hydrants layer.
- Contour Lines was not downloaded: one 1.35 GB zip. Page: <https://data.a2gov.org/@city-of-ann-arbor/contour-lines>.
- The portal's other 64 entries are dashboards and web maps with no file to download (crash map, parcel viewer, pavement condition, water service lines and so on).

### Tabular files (no map shapes)

| File | Dataset page | Direct download |
|---|---|---|
| `tabular/air_quality_hourly.csv` | [Air Quality Sensor Data](https://data.a2gov.org/@city-of-ann-arbor/air-quality-sensor-data) | [file](https://ckan.a2gov.org/dataset/3b531fba-bf1e-44a4-ae30-7caaaa76f705/resource/d16be6d6-9738-4c1c-8a86-1849942953ad/download/air_quality_hourly.csv) |
| `tabular/solid_waste.csv` | [Monthly Solid Waste Totals](https://data.a2gov.org/@city-of-ann-arbor/monthly-solid-waste-totals) | [file](https://ckan.a2gov.org/dataset/817e4813-0d0d-4368-a139-faef9f89b190/resource/08a340f6-6f47-45e5-8fb0-98a7a04b6d4a/download/solid_waste.csv) |
| `tabular/solid-waste-metadata-documentation.pdf` | [Monthly Solid Waste Totals](https://data.a2gov.org/@city-of-ann-arbor/monthly-solid-waste-totals) | [file](https://ckan.a2gov.org/dataset/817e4813-0d0d-4368-a139-faef9f89b190/resource/1d777c15-37fc-4ec0-ac08-6a17fac2a532/download/solid-waste-metadata-documentation.pdf) |
| `tabular/pfas_samples.csv` | [PFAS Sampling Data](https://data.a2gov.org/@city-of-ann-arbor/pfas-sampling-data) | [file](https://ckan.a2gov.org/dataset/7277c199-1913-46f7-bada-40fe325f4094/resource/671ceb9a-f744-4c1c-aef5-353dbaa9e05f/download/pfas_samples.csv) |
| `tabular/city_of_ann_arbor_rainfall.csv` | [Rainfall at City-Operated Rain Gauges](https://data.a2gov.org/@city-of-ann-arbor/rainfall-at-city-operated-rain-gauges) | [file](https://ckan.a2gov.org/dataset/9c24a5f2-df1f-4174-9dde-b7c7eda3a84d/resource/505863f0-bd80-40fa-b7e7-7054b627d8ab/download/city_of_ann_arbor_rainfall.csv) |
| `tabular/weather_measurements_combined.csv` | [Weather Sensor Data](https://data.a2gov.org/@city-of-ann-arbor/weather-sensor-data) | [file](https://ckan.a2gov.org/dataset/a60b5473-a3dd-48e7-b6b4-89b81b66945c/resource/4dfbb383-4772-4346-909f-882b0d15da4b/download/weather_measurements_combined.csv) |

## Washtenaw County

Portal: <https://data-washtenaw.opendata.arcgis.com/>. County GIS: <https://www.washtenaw.org/gis>.

`Parcels.zip` was already in this folder: 127,014 areas with only `Shape_Leng` and `Shape_Area` columns (no parcel number, owner or address). Its origin was not recorded; the size matches the county-wide parcel layer below.

The county's downloads sit behind a ShareFile page with a captcha, so they need a browser. Not downloaded:

| Layer | Page |
|---|---|
| Parcels | <https://data-washtenaw.opendata.arcgis.com/documents/a0c73554bdbb4e18bbc06a759f52d68e> |
| Municipal Boundaries | <https://data-washtenaw.opendata.arcgis.com/documents/9a55b5af16bd49b19998691df9be3573> |
| Road Centerlines | <https://data-washtenaw.opendata.arcgis.com/documents/8583c327088e42a6b2349393fd46830d> |
| Voting Precincts | <https://data-washtenaw.opendata.arcgis.com/documents/3f7ea5984e82497e8e84fcbfd10aba9d> |
| Board of Commissioners Districts | <https://data-washtenaw.opendata.arcgis.com/documents/1f5cd5064b7742bba177e6030de01b55> |
| Conservation Lands | <https://data-washtenaw.opendata.arcgis.com/documents/3bd86c5fd27849aabe390e6e07f5aa58> |
| Recreation Lands | <https://data-washtenaw.opendata.arcgis.com/documents/b3f410de99d840eb87bb24322fb28bd7> |
| County Park Trails | <https://data-washtenaw.opendata.arcgis.com/documents/be19abcf6810428a95d5f37269de9435> |
| Border-to-Border Trail | <https://data-washtenaw.opendata.arcgis.com/documents/cbe32ee91e61402c9ec1f14fd42dcd8b> |

The county also publishes 2024 aerial imagery (2 ft) per municipality and plat books on the same portal.

## US Census Bureau TIGER/Line 2025

Index: <https://www2.census.gov/geo/tiger/TIGER2025/>. Public domain. NAD 1983 latitude/longitude.
Files named `_26_` cover all of Michigan; files named `_26161_` cover Washtenaw County only. Ann Arbor is place `2603000`, county `161`.

| File | Contents | Shape | Features | Direct download |
|---|---|---|---|---|
| `census_tiger/tl_2025_26_tract.zip` | Census tracts, Michigan | areas | 3,017 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/TRACT/tl_2025_26_tract.zip) |
| `census_tiger/tl_2025_26_bg.zip` | Block groups, Michigan | areas | 8,386 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/BG/tl_2025_26_bg.zip) |
| `census_tiger/tl_2025_26_place.zip` | Cities and villages, Michigan | areas | 745 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/PLACE/tl_2025_26_place.zip) |
| `census_tiger/tl_2025_26_cousub.zip` | Townships and cities (county subdivisions), Michigan | areas | 1,580 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/COUSUB/tl_2025_26_cousub.zip) |
| `census_tiger/tl_2025_26_unsd.zip` | Unified school districts, Michigan | areas | 514 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/UNSD/tl_2025_26_unsd.zip) |
| `census_tiger/tl_2025_26161_roads.zip` | All roads, Washtenaw County | lines | 8,161 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_26161_roads.zip) |
| `census_tiger/tl_2025_26161_areawater.zip` | Lakes and ponds, Washtenaw County | areas | 449 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/AREAWATER/tl_2025_26161_areawater.zip) |
| `census_tiger/tl_2025_26161_linearwater.zip` | Rivers and streams, Washtenaw County | lines | 864 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/LINEARWATER/tl_2025_26161_linearwater.zip) |
| `census_tiger/tl_2025_26161_addrfeat.zip` | Address ranges by street segment, Washtenaw County | lines | 18,819 | [zip](https://www2.census.gov/geo/tiger/TIGER2025/ADDRFEAT/tl_2025_26161_addrfeat.zip) |

## TheRide (AAATA) transit feed

`transit/theride_google_transit.zip`: GTFS schedule feed (routes, stops, route shapes, timetables as text files; not a shapefile). Files inside are dated 2026-10-30.

- Download: <https://www.theride.org/sites/default/files/google/google_transit.zip>
- Terms and required attribution ("Transit scheduling, geographic, and real-time data provided by permission of AAATA/TheRide"): <https://theride.org/business/software-developers>
- Feed registry entry: <https://mobilitydatabase.org/feeds/gtfs/mdb-415>

## Other sources, not downloaded

- SEMCOG open data (regional building footprints, land cover, traffic): <https://www.semcog.org/data-maps/gis>
- Washtenaw Area Transportation Study traffic counts: <https://miwats.squarespace.com/data-requests>
- FEMA National Flood Hazard Layer: <https://msc.fema.gov/portal/advanceSearch>
- State of Michigan GIS open data: <https://gis-michigan.opendata.arcgis.com/>

## Also in this folder

`sample-listings.pdf` and `sample-listings-key.csv` were here before this collection and are not from any source above.
