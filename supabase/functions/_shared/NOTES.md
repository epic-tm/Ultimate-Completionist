# Foundation artwork

The Discord and wallpaper functions share render.js, fonts.js and titles.js. Deploy each entry with those three modules beside it. Both handlers authenticate requests themselves. The preexisting owner email, webhook and built-in Supabase environment variables stay in Supabase. Run access.sql once before enabling wallpaper pairing. The setup page uses the existing Dashboard sign-in on the same origin. A generated key grants only wallpaper reads for 366 days. Replacement invalidates the previous key. Never put this key in a URL.

The public template is a 1290 × 2796, 8-bit grayscale raster compressed with zlib. It contains artwork only. The handler checks its SHA-256 before applying the title, monthly daily bars, quote and synced streak. A partial today does not break yesterday's streak. Discord sends only on full daily completion and still checks the existing delivery ledger. Annual cells start on Monday. The quote cycle has 31 lines offset each month.

The launch artwork is Apollo 11 AS11-40-5878, photographed by NASA / Edwin Aldrin, cropped and converted to monochrome. https://science.nasa.gov/resource/apollo-11-bootprint/
December 2026 uses Prelude, January uses Genesis. Other months change headings automatically and reuse the lunar base until more photographs are published.
Font credits: the site's existing Epic UI, Montserrat Bold and Barlow Condensed Bold Italic. See accompanying licenses.
