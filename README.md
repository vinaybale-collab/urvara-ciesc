# Fund Your Impact On Earth

Measure your nature footprint in two minutes — then meet the places quietly carrying it.

**Live:** https://vinaybale-collab.github.io/urvara-ciesc/

## What this is

Fund Your Impact On Earth is a single-file web tool that translates personal consumption into a land-based nature footprint. It takes 11 questions about income, city, and lifestyle and returns one number: acres of pristine Indian ecosystem the user's lifestyle depends on each year. It then routes users to six real restoration projects they can fund to balance that footprint.

The tool is static — no backend, no build step, no tracking. Open it in a browser and it works.

## Who it's for

Urban Indian professionals, diaspora, and anyone who wants to understand their real nature footprint in terms they can act on. The calculation is tuned for the affluent end of the income spectrum, where individual conservation-funding decisions are realistic.

## How it works

1. **Income sets a per-capita baseline** across six ecosystem service dimensions (Emissions, Water, Land, Pollution, Energy, Biodiversity).
2. **City tier adjusts it** — Tier-1 metros use higher multipliers, rural areas lower.
3. **Lifestyle answers refine each dimension** through fractional deltas, clamped to prevent absurd outputs.
4. **Total rupees convert to acres** using a habitat-weighted ecosystem services coefficient.
5. **Restoration projects** translate the footprint into real stewardship options across six Indian biomes.

Full methodology, sources, and limits: [CIESC_Methodology.md](../CIESC_Methodology.md) · 3-minute version: [CIESC_Explainer_2page.md](../CIESC_Explainer_2page.md).

## Run locally

Open `index.html` in any browser. No build step, no dependencies to install.

## Embed / host elsewhere

Drop `index.html` on any static host — GitHub Pages, Netlify, Vercel, S3, or a plain web server. The only external dependencies are Google Fonts (for typography) and html2canvas (for the share card download), both loaded from public CDNs. No API keys, no environment variables.

## Credits

Built by [Urvara](https://urvara.life) for the Rainmatter Foundation.

---

*Fund Your Impact On Earth · April 2026*
