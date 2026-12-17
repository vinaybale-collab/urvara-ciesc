# Urvara CIESC v2 for Earthship

This beta answers two questions. What pressures did one person's activities create over a year? What does a reserve provide today, and how might protection change it? The API makes no match, pledge or offset claim. The original static site is preserved one directory above this folder in the source repository.

## Methodology and evidence

- [Full methodology with section references](methodology.html)
- [Worked examples with request and response pairs](worked-examples.html)
- [Complete bibliography](bibliography.html)

## Try it

Open index.html in a browser. Select **Try an example** or **Reserve → Try a seven-acre example**. The form runs locally. For one portable HTML file, run `node scripts/build.js` and open `dist/Urvara-CIESC-v2.html`. The interface covers the common inputs. The API also accepts physical service accounts, annual scenarios, measured indicators, species records and site-specific unit values.

Use Node 20 or later. There are no runtime packages to install. From the v2 directory run the following commands.

```sh
node scripts/build.js
node --test test/*.test.js
python3 scripts/verify.py
node server.js
```

The server listens on 127.0.0.1 port 8787 unless PORT is set. Use another terminal for these examples.

```sh
curl -fsS http://127.0.0.1:8787/api/v2/questions
curl -fsS http://127.0.0.1:8787/api/v2/factors -o /tmp/ciesc-factors.json
curl -fsS -H 'Content-Type: application/json' --data-binary @examples/footprint.json http://127.0.0.1:8787/api/v2/footprint
curl -fsS -H 'Content-Type: application/json' --data-binary @examples/project.json http://127.0.0.1:8787/api/v2/project
```

## Integrate

Public API base URL: [https://urvara-ciesc.vinay-bale.workers.dev](https://urvara-ciesc.vinay-bale.workers.dev). No API key is required for the beta.

| Method and route | Use |
|---|---|
| GET /api/v2/questions | Render the six groups and get supported project inputs. All quantities are optional except residents and at least one emissions activity or dietary pattern. |
| GET /api/v2/factors | Save this exact response body with the request and result. It is byte-identical to data/factors.json. |
| POST /api/v2/footprint | See examples/quick.json for an Indian diet pattern and an illustrative service account. See examples/footprint.json for the detailed food route. |
| POST /api/v2/project | See examples/project.json for two habitats and examples/digital-reserve.json for a local valuation, annual MSA and modelled observations. |

Use `openapi.json` for field names, units, limits, enums and response examples. Send UTF-8 JSON objects up to 64 KiB. Invalid JSON returns 400, wrong method 405, oversized body 413, wrong media type 415 and invalid inputs 422 with a field path. Unknown keys are rejected. Missing quantities must be omitted, never null or silently set to zero. Input prices must be in INR at the stated price year. Output null means missing or incompatible evidence. Round only for presentation.

Use the Urvara Worker origin as baseURL. Call it directly from a browser with no credentials. The code stores no requests. Hosting providers may process connection metadata. Leave out names, addresses and precise locations unless a location is necessary for the optional map lookup. The example below takes an origin from the calling app.

```js
async function estimate(baseURL) {
const reply = await fetch(new URL('/api/v2/footprint', baseURL), {
  method: 'POST', headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({residents: 3, grid: 240, rice: 1, milk: 1.5})
})
const result = await reply.json()
if (!reply.ok) throw new Error(result.error)
console.log(result.kgCO2e, result.biodiversity?.msaLossAcreYears, result.missing)
return result
}
```

**Display rules.** Lead with covered activities and missing fields. Label the main biodiversity estimate “MSA acre-years for reported agricultural products”. Keep climate acres, reference-condition acres, service-specific acres and MSA acre-years separate. Never net the person against the reserve. Lead with the parcel-level habitat split; cross-habitat condition totals are illustrative and not comparable across sites. A footprint needs at least one emissions activity or a diet pattern. Use either a diet pattern or itemised foods, not both, even when the itemised entries are zero. Some advanced response fields may not be exposed by generated clients; use the raw JSON and example responses. For a breakdown of what a project changed, use additionalMsaAcreYears only with a documented comparable alternative. For a series, supply one mean and one withoutProject value for every year, with source. No interpolation or discount is applied. See METHODOLOGY.md for the evidence behind each choice.

**Service account.** Use the same definition of quantity, zone, reference rate, period and unit on both sides. The person reports attributed use. A site reports delivered supply. Prices are optional. serviceValue is a separate subtotal for named final flows. Never add it to selectedServicesInrYear. The latter uses the project's regional or local valuation route. Neither number includes all benefits from nature.

## Deployment for maintainers

GitHub Pages can serve this directory at /urvara-ciesc/v2/ when the site publishes from the main branch root. The calculator executes in the visitor’s browser. Pages needs no build or Worker access. The full [methodology](methodology.html) and [OpenAPI document](openapi.json) travel with it.

For the public API, use a Cloudflare Workers Free account. Verify the account and ensure no unrelated Worker uses the configured name. Run from this directory with Node 22. The build includes only public inputs. Never upload the private export, local credentials or private factors.

```sh
npm test
npx wrangler@4 login
npx wrangler@4 whoami
npx wrangler@4 deploy
node scripts/smoke.mjs "$WORKER_ORIGIN"
```

Set WORKER_ORIGIN to the HTTPS origin printed by deploy before the last command. The smoke test checks four fixed examples, the entire registry, the questions, a browser preflight and a rejected request. Publish this origin to clients only after the checks pass. For Git builds, restrict repository access to this project and set the root to v2, build to npm test and deploy to npx wrangler@4 deploy. Keep the previous deployment available for rollback. Review [quotas](https://developers.cloudflare.com/workers/platform/limits/) and monitor errors and daily use. The open endpoint shares its quota across callers. Cross-origin browser requests can incur extra preflights. Cache the versioned questions and factors in the client. Add rate limits before wider rollout if abuse becomes a problem. No SLA is assumed.

The same build works offline in an ES module. This example needs no HTTP request.

```js
import {footprint, project, questions, factors} from './dist/Urvara-API.mjs'
console.log(footprint({residents: 3, grid: 240, rice: 1, milk: 1.5}))
```

## Verify and extend

Run `python3 scripts/verify.py request.json response.json` with Python 3.11+ to recompute headline numbers against the release. The hashes cover the current public factor snapshot and engine, not user identities. Retain the release bundle with old responses. Regenerate all examples after changing coefficients, increment the version, review the evidence and preserve prior releases. Source factors live in src/engine.js and src/registry.js. Never edit generated examples as a substitute for changing a calculation.

This public release does not include the ESVD export or offer ESVD comparisons.

## Digital map inputs

The included Kodagu extract supports a project location in decimal latitude and longitude. This returns 2015 context, never automatic current condition. To reconstruct it or assess a polygon elsewhere, use the exact global file described in data/factors.json, Python 3.11+ and GDAL with fractional pixel support (tested on 3.13.3).

```sh
python3 scripts/tile.py "$GLOBIO"
python3 scripts/boundary.py "$GLOBIO" examples/synthetic-boundary.geojson
```

Use one valid small WGS84 polygon per file with coordinates in longitude, latitude order. Check that the land cover is terrestrial. The output can populate annualMSA for 2015 if coverage is complete and the polygon spans at least one cell. Supply independent boundary area. No on-site visit is required. Never relabel a historical raster as a current measurement. Source attribution and adaptation details are in the methodology.

## Release checks

The public release passes the bundled unit and transport tests and an independent numerical replay of four sample responses. No performance SLA is assumed.
