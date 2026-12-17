# What does a year of living ask of nature?

**Urvara · Earthship research edition · 17 December 2026 · CIESC API 2.0.0-beta.3**

Imagine two people eat the same food, share the same flat and take the same trips. One earns twice as much. Should the calculator give them different footprints? For the things we can measure, no.

Now imagine Earthship protects seven acres. How much difference does that make? We need to know what is on the land and what would happen if Earthship did nothing.

**Show each kind of acre separately, and explain what it measures.** In our example, one person's food used half an acre for a year. The model applies a generic land-use factor equivalent to about 30% of reference abundance. It does not know which farms produced the food or measure their species. The shortfall comes to **0.35 MSA acre-years**. Scientists call the underlying measure mean species abundance, or MSA.

The seven-acre reserve in our separate example has 6.5 assessed habitat acres. After adjusting for its condition, that comes to **4.6 acres at reference condition**. That score describes the habitat today. To compare the reserve with the person, we need the change in MSA over the same year. We cannot subtract 0.35 from 4.6.

Where do rupees belong? If a forest keeps sediment out of a water intake, the treatment plant may spend less. We can value that specific benefit. We cannot divide every cost of a person's lifestyle by the price of a hectare and call the result a forest.

| Question | Recommended answer | What the answer leaves open |
|---|---|---|
| How much biodiversity pressure is associated with my food? | Agricultural area occupied for the year × modelled shortfall in original species abundance | The originating farms, other pressures, threatened species and actual land conversion |
| What does the reserve hold? | Boundary acres, distinct habitats, condition-weighted acres and annual MSA where supported | How much would persist without the project |
| What difference does conservation make? | With-project minus without-project MSA, times area and duration | Causality, leakage and permanence require their own evidence |
| Which ecosystem services do I rely on? | Physical quantities, beneficiary and source landscape, then a separate reference area per service | Interactions among services and unmeasured supply chains |
| What is a reserve worth each year? | Annual value for explicitly selected services, with methods, original price year and exclusions | Full economic value, sale price, funding need and asset value |

**Recommended Earthship copy** — “The model estimates that the foods you reported used about 0.50 acres for one year. For these foods, the estimated shortfall in original species abundance was equivalent to 0.35 acres at complete loss for one year.” Add “This is a modelled comparison. It does not mean that you cleared 0.35 acres.” Show actual food coverage next to the number.

### Sources and numerical references

- [Introductory examples](worked-examples.html): See detailed-footprint and seven-acre reserve fixtures. The 0.50 occupation, 0.35 modelled shortfall and 4.60 reference-condition acres are separate results from hypothetical inputs.

## 1. How the two calculations connect

<!-- DIAGRAM -->

```mermaid
flowchart TD
  A["Personal activity"] --> B["Annual quantities"]
  B --> C["Land occupation"]
  C --> D["MSA shortfall × acre-years"]
  B --> E["Service use by catchment"]
  F["Reserve boundary"] --> G["Habitats and exclusions"]
  G --> H["MSA with and without protection"]
  H --> I["Additional MSA × acre-years"]
  G --> J["Service supply to beneficiaries"]
  E --> K["Same service, reference and zone"]
  J --> K
  J --> L["Selected annual INR benefits"]
  D --> M["Check year, scope and pressures"]
  I --> M
```

Read the diagram as two independent accounts. The points where the lines meet are checks of comparability. No payments, matching, compensation claims or project rankings are generated.

### A worked example of the missing middle

A household’s share of 100 m³ of annual water supply, divided by a reference catchment yield of 20 m³ per acre per year, gives **5 water-supply acre-years**. These figures demonstrate the arithmetic only. A household meter measures delivered water. To move from delivery to the ecosystem contribution, identify utilities, groundwater, tankers, reuse, seasonality, losses and allocation to users. For the reference, estimate the flow accessible to those beneficiaries after other rights, environmental flows and operating restrictions. A rainfall total cannot substitute for this yield.

For any service s, calculate **annual service acre-years = attributable annual physical use / annual physical flow from one suitable reference acre**. For a reserve, replace use with delivered supply. Use the same service definition, unit, zone, reference productivity, year and beneficiary boundary before comparing the two. The API accepts optional `serviceAccount` entries for this purpose. In the quick example, an illustrative net value of ₹3 per m³ gives ₹300 a year for the same 100 m³. Every priced line needs a beneficiary, evidence, a price year and a reason it does not overlap the others. Only a complete set with the same price year and period gets a subtotal. This is the value of the named services alone. It does not invent the split of metered water or a catchment yield. A zero or unsupported denominator cannot generate a comparison.

If the same reference land also purifies water equivalent to five acres, two valid results are five and five. Their sum could be a double count. With perfectly shared production and compatible quantities the minimum could be five. With physically disjoint sites it could be ten. A joint-area estimate would require mapped land units, capacity by service and season, feasible co-production and beneficiary access. Minimise area subject to each service constraint, accounting for competing uses, before reporting any portfolio area. There is no such optimisation in this release.

For a monetary total of household dependence, trace each final service through commodity quantities, source shares, physical service intensities and attributable user shares. Multiply those flows by compatible net unit values. Establish an overlap ledger and a consistent price year. Omit intermediate inputs already capitalised in final output. Household expenditure, carbon damage prices and the entire gross value of food production fail that test as universal shortcuts. **An incomplete account is returned in parts.**

### Sources and numerical references

- [Water worked example](worked-examples.html#quick): Fixture: 100 m³/year and 20 m³ per reference acre/year; divide to get 5 water-supply acre-years. Multiply by ₹3/m³ for ₹300/year; these are test inputs, not tariffs. The 5–10 acre co-production comparison assumes identical versus disjoint reference parcels.

## 2. Why the income question changed

The [original implementation](https://github.com/vinaybale-collab/urvara-ciesc/blob/e7a1edecbadb775ac7c21d2164f1e9acdceccf86/index.html) used household income to assign an individual rupee baseline, adjusted five dimensions by city tier, added lifestyle deltas, clipped them at 0.4 and 2.3, then divided by ₹1,50,000 per hectare. Its first selectable income band maps to Q2. The code assigns Q5 across six upper bands. It does not divide household bills by residents. With no lifestyle deltas and tier 2, the ₹6–15 lakh selection gives ₹91,065, while the ₹25–40 lakh selection gives ₹2,46,375. That difference is predetermined by the model. The exact numeric flight option and the banded option can also yield different results at zero.

The relevant studies support a gradient across groups. They do not identify those six rupee schedules, the same causal relationship in every category or a universal acreage divisor.

| Dimension | What the research found | Decision in this release |
|---|---|---|
| Climate | [India household study, Global Environmental Change 66, 102205](https://doi.org/10.1016/j.gloenvcha.2020.102205) links 203,313 households across 623 districts to supply chains. High expenditure households produced nearly seven times the carbon footprint of the low-expenditure comparison group. | Prioritise large sources. Calculate energy, travel, food and documented goods separately. Avoid assigning a sevenfold multiplier to an individual. |
| Water | [Bhar, Lele, Min & Rao, 2024](https://www.atree.org/publications/water-air-pollution-and-carbon-footprints-of-conspicuous-luxury-consumption-in-india/) find that water, CO₂ and PM2.5 footprints increase at different rates across expenditure deciles. [Green et al., Tables 1–2](https://doi.org/10.1016/j.scitotenv.2018.06.258) show that the diet highest in blue water differs from the one highest in GHG emissions. | Separate delivered water, food-related rainwater and blue water. Keep scarcity and seasonal risk unestimated without a basin. |
| Land | [Aleksandrowicz et al., 2019](https://www.sciencedirect.com/science/article/pii/S0160412018314417) used India's 2011–12 consumption survey. Nationwide adoption of affluent diets raised modelled indicators by 19–36% across GHG, water and land. It was a dietary scenario. | Use food quantities and occupation intensities. There is no 19–36% markup. |
| Air pollution | [Bhar et al., Ecological Economics](https://www.sciencedirect.com/science/article/abs/pii/S0921800924000016) find a disproportionate rise at the top expenditure decile. The journal and ATREE pages describe one study. | Do not infer ambient exposure or deaths from CO₂. A PM account needs fuel, stove or engine, local dispersion and exposed population. |
| Energy | [Oswald, Owen & Steinberger, 2020](https://www.nature.com/articles/s41560-020-0579-8) study final energy across income groups in 86 countries. The bottom half consumed less than 20% of the total, below the top 5% share. | Measure kWh and fuel. Adding a second general energy cost to emissions from those kWh would obscure the pathway. |
| Biodiversity | [Trends in national biodiversity footprints of land use](https://www.sciencedirect.com/science/article/pii/S0921800921001178) and [Nature Food, 2026](https://www.nature.com/articles/s43016-026-01465-3) report heterogeneous relationships with affluence and trade. National associations do not identify an Indian household coefficient. | Estimate land pressure from purchased quantities. Do not infer species loss from salary, city or number of cars. |

For later calibration, [MoSPI HCES 2023–24](https://www.mospi.gov.in/sites/default/files/press_release/HCES_Press_Note_2023-24_27122024_rev.pdf) is a stronger basis than salary bands. Its measure is monthly per capita consumption expenditure. Income, assets, spending, household size and geography are distinct. An optional estimate could use survey weights and a separate test group to predict **unanswered categories only**, after removing purchases already counted. Check whether predictions consistently overshoot or undershoot within expenditure deciles, states, rural and urban groups, and household sizes. This release does not use such a model.

### Sources and numerical references

- [Legacy calculation replay](https://github.com/vinaybale-collab/urvara-ciesc/blob/e7a1edecbadb775ac7c21d2164f1e9acdceccf86/index.html): The six bands, clipping limits, assumed ₹/ha, and two rupee outputs describe v1 only. Inspect the tier coefficients and the income/options and calculation functions in the pinned original source.
- [original implementation](https://github.com/vinaybale-collab/urvara-ciesc/blob/e7a1edecbadb775ac7c21d2164f1e9acdceccf86/index.html)
- [India household study, Global Environmental Change 66, 102205](https://doi.org/10.1016/j.gloenvcha.2020.102205)
- [Bhar, Lele, Min & Rao, 2024](https://www.atree.org/publications/water-air-pollution-and-carbon-footprints-of-conspicuous-luxury-consumption-in-india/)
- [Green et al., Tables 1–2](https://doi.org/10.1016/j.scitotenv.2018.06.258)
- [Aleksandrowicz et al., 2019](https://www.sciencedirect.com/science/article/pii/S0160412018314417)
- [Bhar et al., Ecological Economics](https://www.sciencedirect.com/science/article/abs/pii/S0921800924000016)
- [Oswald, Owen & Steinberger, 2020](https://www.nature.com/articles/s41560-020-0579-8)
- [Trends in national biodiversity footprints of land use](https://www.sciencedirect.com/science/article/pii/S0921800921001178)
- [Nature Food, 2026](https://www.nature.com/articles/s43016-026-01465-3)
- [MoSPI HCES 2023–24](https://www.mospi.gov.in/sites/default/files/press_release/HCES_Press_Note_2023-24_27122024_rev.pdf)

## 3. What to ask a person

CO₂e means carbon dioxide equivalent. It lets us express the warming effect of different greenhouse gases (GHGs) in a common unit. PM2.5 is fine particulate matter. A kilolitre (kL) is one cubic metre (m³), or 1,000 litres.

Start with the latest complete twelve months. Keep a quick path and an itemised path. Both can run without names, addresses, registration or income. The API returns the actual questions, input limits and units at `GET /api/v2/questions`. Limits reject implausible input rather than silently reducing it. A blank means unknown. Zero means confirmed absence.

| Prompt | Usable information | Common mistake prevented |
|---|---|---|
| Who shared these bills, including you? | Average household occupancy, monthly imported kWh, LPG kg, delivered water kL, allocated plot m² | Multiplying shared energy by family size or treating flat floor area as ground cover |
| How much fuel or charging was yours? | Personal monthly litres, EV kWh, petrol taxi km by rider share, bus and Indian Railways passenger-km | Penalising vehicle ownership even when unused. Remove EV charging from the home bill before allocating it. |
| How far did you fly in each cabin? | Annual sum of airport-pair distances, including connections and returns | One Bengaluru–Delhi leg and a transcontinental itinerary are different activities |
| Which dietary pattern is closest? | Optional Indian group average for emissions and diet water, with no invented food land | A quick estimate is possible without guessing weekly food weights |
| What did you buy in a typical week? | Alternative to the pattern. Dry grains, dal, dairy, eggs, coffee and protein sources, including the user's share of waste | Treating all vegetarian diets or all red meat as identical |
| What else can you document? | Only additional kg CO₂e evidenced by product declarations or supplier calculations | Assigning impact by luxury label, household salary or purchase price |

**Example.** The detailed example reports 3.139 tonnes CO₂e across covered activities. Ground transport contributes 1,001 kg, food 960 kg, home 767 kg and flights 411 kg. Goods and other purchases are unknown. A reduction of 3 litres of petrol per month changes this estimate by 81.79 kg CO₂ per year. The model does not assume where the saved expenditure goes.

### Units and factor register

For shared monthly electricity, annual kg = monthly kWh × 12 × 0.675 / residents. Use 12 for monthly, 365/7 for weekly and 1 for already annual measurements. Plot share is an area, held for the reporting year. A hectare is 10,000 m² and an international acre is 4,046.8564224 m². Full-precision inputs are used before rounding for display.

| Activity and boundary | Central factor | Source and independent check |
|---|---|---|
| Imported electricity and grid charging | 0.675 kg CO₂/kWh | [CEA baseline database v22, FY 2025–26](https://cea.nic.in/api/cdm-report-version/view-pdf/en/82#page=6), weighted average with cross-border flows. Previous FY 2024–25 is 0.710 in the same series. This is a generation proxy, with no extra loss uplift. |
| LPG | 2.98463 kg CO₂/kg | [IPCC 2006, vol. 2 ch. 1, tables 1.2 and 1.4](https://www.ipcc-nggip.iges.or.jp/public/2006gl/pdf/2_Volume2/V2_1_Ch1_Introduction.pdf). 47.3 TJ/Gg × 63,100 kg CO₂/TJ ÷ 10⁶. [Ch. 2](https://www.ipcc-nggip.iges.or.jp/public/2006gl/pdf/2_Volume2/V2_2_Ch2_Stationary_Combustion.pdf) confirms the combustion convention. |
| Petrol and diesel | 2.27193 and 2.6444 kg CO₂/L | [India GHG Program road paper](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf). IPCC default energy and carbon factors imply densities near 0.74 and 0.83 kg/L. This is a plausibility check. Fuel blending can change the result. |
| Petrol taxi and urban bus | 2.27193/12 and 0.015161 kg CO₂/passenger-km | India GHG Program road paper, §5.4.1: intracity bus only; excludes BRTS and intercity. Taxi is allocated vehicle-km and assumes 12 km/L, no unoccupied return. At 10 or 15 km/L the taxi rate changes to 0.227 or 0.151. Actual allocated fuel is preferable. No generalisation to intercity buses. |
| Rail | 0.007837 kg CO₂/passenger-km | [India GHG Program rail paper, p. 7](https://indiaghgp.org/sites/default/files/Rail%20Transport%20Emission.pdf), FY 2014–15 non-suburban. Earlier FY 2012–13 gives 0.00794. Historic fleet data, no metro estimate. |
| Domestic flights | 0.121 kg CO₂/passenger-km | [India GHG Program aviation paper](https://indiaghgp.org/sites/default/files/AIR%20Transport%20Emission.pdf). Compare UK domestic 0.124 before distance uplift in the next source. Different fleets, no domestic cabin adjustment. |
| International flights | 59.1, 94.5, 171.4 and 236.4 g CO₂/passenger-km by cabin, each × 1.08 | [UK DESNZ 2025 methodology](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025), table 45 and paragraph 8.39, international non-UK proxy. Use great-circle km. Excludes non-CO₂ aviation effects. |

The activities cover different stages of production and use. Direct fuel CO₂ has a unit CO₂-equivalence factor. Food uses lifecycle CO₂e. Vehicles, construction, public expenditure, fuel extraction, refrigerants, many services, incomplete shopping records and portions of diets are excluded unless separately documented. No unreported residual is imputed. Counts of answered questions are not percentages of the total environmental impact.

### Food factors and cross-checks

The quick path uses [Green et al., 2018](https://doi.org/10.1016/j.scitotenv.2018.06.258), Tables 1 and 2, 6,775 Indian Migration Study participants. The following are unadjusted group means from a historical adult sample, not individual predictions. The sample excluded children, underrepresented poorer households and parts of eastern and northeastern India, and is not nationally representative. The reported standard deviations in daily emissions range from 1.04 to 1.88 kg. A user selecting a pattern receives a group-level estimate, even if the returned API number has many decimals.

| Pattern | Daily kg CO₂e | Green L/day | Blue L/day |
|---|---:|---:|---:|
| Rice, limited variety | 2.47 | 2,209 | 566 |
| Rice and fruit | 2.57 | 2,683 | 640 |
| Wheat and pulses | 2.30 | 2,492 | 836 |
| Wheat, rice and oils | 2.05 | 2,636 | 883 |
| Rice and meat | 3.31 | 2,776 | 677 |

Blue water is associated with surface and groundwater use. Green water represents rainwater consumed in production. Annualise litres by multiplying by 365 and dividing by 1,000. Metered water is a separate delivery measure. [An Indian eleven-diet study](https://pubmed.ncbi.nlm.nih.gov/32783825/) reported 1.36–3.62 kg CO₂e per consumer unit per day. That provides an order-of-magnitude comparison with a different denominator.

The detailed path uses [Poore & Nemecek, Science 2018](https://doi.org/10.1126/science.aaq0216), as processed in the [OWID GHG series](https://ourworldindata.org/grapher/ghg-per-kg-poore) and [land series](https://ourworldindata.org/grapher/land-use-per-kg-poore). These three references share an underlying study. They are one evidence family. India-specific nutritional patterns and global product intensities differ in sourcing, coverage and methods. Never add the two paths.

| Food | kg CO₂e/kg | m²-year/kg | Translation |
|---|---:|---:|---|
| Rice | 4.45 | 2.80 | Dry grain |
| Wheat | 1.57 | 3.85 | Wheat and rye proxy for atta |
| Dal | 1.79 | 15.57 | Other pulses |
| Milk | 3.15 | 8.95 | Curd treated as milk |
| Cheese | 23.88 | 87.79 | Paneer is a weak proxy match |
| Eggs | 4.67 | 6.27 | Assumed 50 g per edible egg |
| Coffee | 28.53 | 21.62 | Enter grams of product |
| Poultry | 9.87 | 12.22 | Purchased weight |
| Farmed fish | 13.63 | 8.41 | Excluded from terrestrial MSA conversion |
| Lamb and mutton | 39.72 | 369.81 | Goat proxy is uncertain |
| Beef, meat herd | 99.48 | 326.21 | Avoid applying to buffalo automatically |
| Beef, dairy herd | 33.30 | 43.24 | Use only with production evidence |
| Pork | 12.31 | 17.36 | Purchased weight |
| Tofu | 3.16 | 3.52 | Purchased weight |

Production systems matter more than decimal places. For a kilo of beef a week, the two herd assumptions differ by about 3.65 physical acre-years. Treat dairy co-products, feed land and grazing provenance as material uncertainties. Product land includes components for which an agricultural land-use response is an approximation. Fruits, vegetables, oil, sugar, wild fish and many prepared foods are outside this itemised version. The generic land-use number should name its covered products.

### Sources and numerical references

- [Published factors and conversions](data/factors.json): CEA v22 Table S; IPCC Vol. 2 Ch. 1 Tables 1.2 and 1.4; India GHG Program technical paper result tables (rail p. 7, aviation executive summary); DESNZ Table 45 and paragraph 8.39; Green Tables 1–2; Poore & Nemecek via OWID's product tables. The 12, 365/7 and 1 annualisation factors use a 365-day screening year. International acre = 43,560 square feet; exact foot = 0.3048 m; hectare = 10,000 m².
- [Worked totals and assumptions](worked-examples.html#footprint): The 3.139 t and category breakdown are rounded from the detailed response. The fuel reduction is 3 L/month × 12 × 2.27193 kg/L. Assumed 12 km/L taxi, 50 g edible egg, input limits and food substitutions are model choices. Beef land contrast is 52.14 weeks × (326.21−43.24) m²/kg ÷ 4,046.8564 m²/acre.
- [CEA baseline database v22, FY 2025–26](https://cea.nic.in/api/cdm-report-version/view-pdf/en/82#page=6)
- [IPCC 2006, vol. 2 ch. 1, tables 1.2 and 1.4](https://www.ipcc-nggip.iges.or.jp/public/2006gl/pdf/2_Volume2/V2_1_Ch1_Introduction.pdf)
- [Ch. 2](https://www.ipcc-nggip.iges.or.jp/public/2006gl/pdf/2_Volume2/V2_2_Ch2_Stationary_Combustion.pdf)
- [India GHG Program road paper](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf)
- [India GHG Program rail paper, p. 7](https://indiaghgp.org/sites/default/files/Rail%20Transport%20Emission.pdf)
- [India GHG Program aviation paper](https://indiaghgp.org/sites/default/files/AIR%20Transport%20Emission.pdf)
- [UK DESNZ 2025 methodology](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025)
- [Green et al., 2018](https://doi.org/10.1016/j.scitotenv.2018.06.258)
- [An Indian eleven-diet study](https://pubmed.ncbi.nlm.nih.gov/32783825/)
- [Poore & Nemecek, Science 2018](https://doi.org/10.1126/science.aaq0216)
- [OWID GHG series](https://ourworldindata.org/grapher/ghg-per-kg-poore)
- [land series](https://ourworldindata.org/grapher/land-use-per-kg-poore)

## 4. Which acre belongs on the screen?

Suppose the land growing a person's food supports, on average, 30% of the abundance of the original species. The shortfall is 70%. If that person's food uses half an acre for one year, the shortfall is **0.50 × 0.70 = 0.35 MSA acre-years**.

MSA stands for mean species abundance. It asks how common the species that belonged there still are, compared with a relatively undisturbed example of the same habitat. Each original species is compared with its own reference abundance. Ratios stop at one, so a large increase in one species cannot make up for the disappearance of another. An MSA of 0.30 does not mean 70% of species have gone extinct.

Now take a ten-acre reserve. Suppose it averages 0.70 MSA over a year. It holds seven MSA acre-years. If the same land would have averaged 0.60 without the project, the difference is **10 × (0.70 − 0.60) = 1 MSA acre-year**. If the land would have stayed at 0.70, the additional benefit is zero even though the habitat remains valuable. These are examples, not measurements of an Earthship property.

This gives the two sides a shared unit. It does not establish that a change in a different ecosystem compensates for a loss elsewhere. Before any comparison, check whether both figures cover the same time period, habitat, geography, species groups, pressures, model edition and reference. An annual protection gain cannot be claimed again for every future year without a supported time series.

### The exact food calculation

Use [PBL's GLOBIOweb technical report, Table 3.1](https://www.globio.info/wp-content/uploads/2023/03/GlobioWeb_technical_documentation_20230219.pdf#page=19). The report assigns the same values to cropland and grazing for each intensity below. We give the two reported groups equal weight. The choice of a general agricultural factor for an unknown supply chain is ours.

| Land use assumption | Birds and mammals | Plants | Mean remaining | Shortfall applied to area |
|---|---:|---:|---:|---:|
| General agriculture, classes 10 and 20 | 0.452 | 0.156 | 0.304 | 0.696 |
| Intensive, 11 and 21 | 0.401 | 0.149 | 0.275 | 0.725 |
| Minimal or extensive, 12 and 22 | 0.502 | 0.162 | 0.332 | 0.668 |

Multiply purchased weight by the corresponding land factor, add the resulting square metre-years and divide by 4,046.8564224. Exclude farmed fish from the terrestrial pressure calculation. Multiply the remaining acre-years by each shortfall. In the example, 0.49935 acre-years gives **0.34754 MSA acre-years**, or 0.33356–0.36203 under the alternative intensities. This variation covers only the land-use assumption. It says nothing about the much larger uncertainty in food origin, yields, production or omission of other goods.

This is the land-use component. GLOBIO also models pressures such as roads, climate and nitrogen. The mapped overall MSA already reflects several pressures. Multiplying the food factors by that map again would count some pressures twice. A person's postcode says little about where their rice grew. A user who chooses only a broad diet receives no MSA number.

### What the alternatives measure

| Measure | What it tells us | Role in the API |
|---|---|---|
| [GLOBIO MSA, Schipper et al., 2020](https://doi.org/10.1111/gcb.14848) | Average relative abundance of original species. The mapped terrestrial output covers plants, birds and mammals. | Recommended digital comparison. It misses many taxa, rare species priorities and local changes. |
| [Biodiversity Intactness Index, Natural History Museum](https://www.nhm.ac.uk/our-science/services/data/biodiversity-intactness-index.html) | Estimates how much of the original local community remains using PREDICTS data. Weighting and reference choices differ from MSA. | Independent model to check direction at matching scale and date. No BII raster was used or averaged into MSA. |
| [Potentially disappeared fraction, LC-IMPACT](https://www.lc-impact.eu/doc/LC-Impact_report_SEPT2016_20160927.pdf#page=91) and [Chaudhary & Brooks](https://pubmed.ncbi.nlm.nih.gov/29648805/) | Potential species loss associated with land use, sensitive to location, intensity and species ranges | Useful for product lifecycle studies with origin data. No fixed conversion to MSA. |
| Species richness or rarefied richness | How many species are found at comparable sampling effort | Counts can stay constant as native species are replaced. Keep richness separate. |
| [Nature Positive Initiative, 2026](https://www.naturepositive.org/metrics/) | Tracks habitat extent and condition, extinction risk and populations | Report these alongside each other. The API keeps taxon records, risk evidence and time changes separate. A single aggregate cannot establish a nature-positive outcome. |

### What the map can and cannot tell us

The supplied GLOBIO4 layer is the **2015** terrestrial output from Schipper et al. The [PBL download page](https://www.globio.info/globio-data-downloads) describes 10 arc-second WGS84 grids, roughly 300 m across at the equator. The local raster is 129,600 by 64,800 cells. The included 450 by 450 extract covers 75–76.25° E and 11.75–13° N. It preserves missing cells and rounds MSA to 0.0001. The software records the global file and tile checksums. The data are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

At the synthetic test coordinate 12.401° N, 75.551° E, the centre cell is 0.3318. The nine surrounding and central values span 0.3311–0.5801. One cell covers about 23 acres. The [Earthship listing](https://earthship.vercel.app/) describes a seven-acre, partly cleared hillside near Bhagamandala. Its actual boundary is unknown. Assigning the test cell to that reserve would be wrong.

For a real boundary, use the digital title polygon, remove buildings and split habitats using dated imagery. The included boundary tool weights cells by the fraction inside the polygon. It checks for missing coverage. It uses a local area approximation for small polygons up to 0.25 degrees across. A synthetic rectangle covers 12.96 cells and has a 2015 mean of 0.52926. The result is a historical estimate. A site smaller than one cell gets context only. Pixels around the boundary can still include other land uses. Combining the raster with finer imagery does not create a finer MSA observation.

An optional annual MSA value must identify the model, year and evidence. Enter a comparable estimate without protection only if supported. The API returns null for an unknown difference. Land that would have recovered on its own can produce a negative project difference. The API preserves it. It never assigns terrestrial MSA to open water, seagrass, estuaries, mangroves or wetlands. A habitat-specific aquatic or coastal method is needed there.

### Sources and numerical references

- [Worked MSA arithmetic](worked-examples.html#footprint): The half-acre/30% and ten-acre examples teach the formula; they are not site observations. The exact food-land and MSA scenario values come from the detailed response and GLOBIOweb Table 3.1 factors.
- [Map dimensions and readings](data/factors.json): 2015, 10 arc-seconds, tile bounds, source and fingerprints are pinned in the spatial register. The 12.401°N/75.551°E values come from the synthetic point example. The 12.96-cell polygon and 0.52926 mean are a separate synthetic overlay.
- [Polygon input and output](examples/synthetic-overlay.json): Synthetic geometry and dated GLOBIO overlay only, not an Earthship property boundary. [Boundary input](examples/synthetic-boundary.geojson) · [Overlay calculation](scripts/boundary.py).
- [PBL's GLOBIOweb technical report, Table 3.1](https://www.globio.info/wp-content/uploads/2023/03/GlobioWeb_technical_documentation_20230219.pdf#page=19)
- [GLOBIO MSA, Schipper et al., 2020](https://doi.org/10.1111/gcb.14848)
- [Biodiversity Intactness Index, Natural History Museum](https://www.nhm.ac.uk/our-science/services/data/biodiversity-intactness-index.html)
- [Potentially disappeared fraction, LC-IMPACT](https://www.lc-impact.eu/doc/LC-Impact_report_SEPT2016_20160927.pdf#page=91)
- [Chaudhary & Brooks](https://pubmed.ncbi.nlm.nih.gov/29648805/)
- [Nature Positive Initiative, 2026](https://www.naturepositive.org/metrics/)
- [PBL download page](https://www.globio.info/globio-data-downloads)
- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Earthship listing](https://earthship.vercel.app/)

## 5. What the reserve provides

[See the full Bhagamandala scenario and exact inputs, starting from a pin or boundary](worked-examples.html#bhagamandala-worked).

### Draw the boundary before pricing anything

Ask for the state, district, boundary area, unit, exclusions, and non-overlapping habitat areas. Require the parcel areas plus exclusions to equal the site. The API checks the arithmetic. It cannot detect overlapping geometry in a list of numbers. Record access roads, buildings and campsites separately. Keep a coffee plantation separate from native forest, even if the canopy looks similar in an image.

For each parcel, record a local reference and three pieces of evidence. A digital example could use native cover from a classified image, canopy height from a height map and infiltration from a hydrology model. Do not use forest canopy height to score a natural grassland. Different habitats need different reference ranges. Where a digital source cannot support a measure, leave it unknown.

[UN SEEA Ecosystem Accounting, chapter 5, paragraphs 5.61–5.69](https://seea.un.org/sites/default/files/documents/EA/seea_ea_f124_web_9dec24.pdf) describes how to scale a measurement using reference levels. The API uses **score = (observed − degraded) / (reference − degraded)**. For example, 20% invasive cover with a degraded value of 80% and a reference value of 5% scores 0.8. The formula works when less is better. Equal anchors or observations outside the range require a review of the inputs.

For the headline area, average composition, structure and function, then multiply by acres. We chose equal weights for transparency. The UN does not prescribe this particular index. We also show what happens if the weakest dimension limits the whole parcel. Neither score replaces the separate GLOBIO measure. The API accepts either the three raw measurements with anchors or three documented scores. It will not manufacture missing scores from a habitat name.

| Illustrative seven-acre reserve | Acres | Composition / structure / function | Reference-condition acres | If weakest dimension limits condition |
|---|---:|---|---:|---:|
| Evergreen forest | 5.0 | 0.8 / 0.7 / 0.9 | 4.0 | 3.5 |
| Moist deciduous regrowth | 1.5 | 0.3 / 0.4 / 0.5 | 0.6 | 0.45 |
| Access and facilities | 0.5 | Excluded | — | — |
| **Assessed** | **6.5** | | **4.60** | **3.95** |

Show condition by habitat first. In this example the evergreen parcel scores 4.00 reference-condition acres and the regrowth parcel scores 0.60, each against its own reference. Their 4.60 sum is an illustrative Urvara display index, not a SEEA ecosystem-condition aggregate, an interchangeable area, or a cross-site comparison. UN SEEA EA chapter 5, paragraph 5.98 recommends against aggregating condition indices across ecosystem types with different references.

The ten-year scenario in the example puts the first parcel at 0.9 with protection and 0.6 without. The second reaches 0.7 with protection and 0.4 without. The difference at year ten is 5 × 0.3 + 1.5 × 0.3 = **1.95 reference-condition acres**. This is a difference at one point in time. It cannot be multiplied by ten and called a cumulative result. These numbers illustrate the API only.

For an already protected area, the without-project case must include existing legal protection, committed budgets and management. Verify the submitted state, habitat, parcel area and beneficiary evidence before applying regional rates. The API trusts the submitted state; optional coordinates are historical context, not a geography check.

### How to value a service

Start with the person who benefits. A hillside may keep soil on someone's land. It may also keep sediment out of a drinking water intake. If both calculations charge for removing the same sediment at the same intake, retain just one. [Stanford's InVEST sediment model](https://storage.googleapis.com/releases.naturalcapitalproject.org/invest-userguide/latest/en/sdr.html) distinguishes avoided erosion on land from avoided sediment export to streams. A plausible downstream benefit still needs evidence that the stream reaches a user.

**Prefer a site calculation.** Use the annual quantity that reaches the beneficiary, multiplied by the net value of one unit. Subtract the contribution of machinery, labour, materials and other produced inputs where relevant. Keep evidence of who would pay for an alternative, whether it works equally well, and whether it is the least costly feasible option. The digital example uses 18 tonnes of avoided sediment removal at ₹400 per tonne, or ₹7,200 a year. Both inputs are hypothetical. The API takes whole-parcel quantities here. Multiplying again by area would be an error.

**When only location and habitat are known**, the API offers a regional comparison for Karnataka. Choose only services with plausible users. It uses Ramachandra, Vinay, Setturu and Aithal, [NCAVES Karnataka, Table 5.2.6, printed pages 90–91](https://seea.un.org/sites/default/files/files/documents/2025/Apr/0_iisc_ecosystemservices_26may2022_india.pdf). Divide the published 2019 annual amount in million rupees by the matching extent in km², multiply by 10,000 to obtain rupees per hectare per year, then multiply by parcel hectares.

| Habitat | Area km² | Air | Local climate regulation | Pollination | Erosion control | Purification | Recharge |
|---|---:|---:|---:|---:|---:|---:|---:|
| Evergreen | 10,888 | 20,807 | 44,308 | 10,491 | 14,003 | 2,225 | 2,285 |
| Moist deciduous | 7,892 | 15,082 | 32,116 | 7,604 | 10,150 | 1,613 | 1,656 |
| Dry deciduous | 4,281 | 8,181 | 17,421 | 4,125 | 5,506 | 875 | 898 |
| Scrub and grass | 4,907 | 9,377 | 19,969 | 4,728 | 6,311 | 1,003 | 1,030 |
| Open water | 5,934 | — | — | — | — | 1,213 | 1,245 |

Service columns are **million INR per year across the entire habitat class**. A dash means the transfer is unavailable. For example, evergreen erosion control is ₹12,860.95 per hectare per year. The [Uttara Kannada study, Table 3](https://wgbis.ces.iisc.ac.in/sdss/wgsdss/data_files/IISc_tvr_FOREST_VALUATION-KBB.pdf) uses ₹11,760 per hectare. Different dates, related research teams and possible shared underlying literature make this a scale check only. The state rates are very similar across forest classes, suggesting strong area-based allocation. The API labels the regional account 2019 and does not inflate it to current prices; the report draws on input studies and price conventions of different years. Its water purification line is itself a benefit transfer, not a measured site result. Their apparent precision greatly exceeds their ability to distinguish nearby parcels.

The seven-acre example assumes on-site soil retention for both habitats and water purification for a distinct downstream user in the evergreen parcel. The result is **₹37,965 per year on the 2019 Karnataka account basis**. Removing purification leaves ₹33,830. Removing erosion control leaves ₹4,135. The most important question is whether the soil benefit reaches someone. Calling the full result the reserve's value would imply knowledge we do not have.

The API requires a written explanation when selecting multiple regional services. It cannot verify the truth of that explanation. It keeps regional and local estimates separate and refuses to total parcels with different price years. It also refuses to sum a mix of incompatible approaches. No common condition multiplier is applied to money. A forest at half the reference condition could still protect almost all the water below it.

### What is excluded from public valuation

This public beta does not use or distribute the private ESVD export. Public project valuations use the cited Karnataka ecosystem accounts for eligible regional screens or site-specific inputs supplied by the caller. Apply rates only where the service, beneficiaries, and site are comparable.

**ESVD attribution.** Brander, L.M., de Groot, R., Guisado Goñi, V., van 't Hoff, V., Schägner, P., Solomonides, S., McVittie, A., Eppink, F., Sposato, M., Do, L., Ghermandi, A., and Sinclair, M. (2023). Ecosystem Services Valuation Database (ESVD). Foundation for Sustainable Development and Brander Environmental Economics. See the [database](https://www.esvd.info/ourdatabase) and [terms](https://www.esvd.info/terms-and-conditions). The public release excludes the export and its rates.

### Sources and numerical references

- [Condition, extent and project scenario](worked-examples.html#project): All seven-acre parcel sizes, indicator scores and scenarios are explicitly hypothetical (including the simple 0.8 invasive-cover example). Equal-weight and weakest-score aggregation are Urvara choices. Reproduce 4.60, 3.95 and the year-ten 1.95 from inputs and response.
- [Money and sensitivity](worked-examples.html#digital-reserve): NCAVES Karnataka Table 5.2.6, printed pp. 90–91, is the source of the table and regional price basis. Evergreen erosion is ₹14,003m ÷ 10,888 km² × 10,000 = ₹12,860.95/ha/year; the ₹37,965 and leave-one-out values follow from the synthetic parcel areas. The ₹7,200 avoided-cost case uses illustrative 18 t × ₹400/t, not a published tariff.
- [UN SEEA Ecosystem Accounting, chapter 5, paragraphs 5.61–5.69](https://seea.un.org/sites/default/files/documents/EA/seea_ea_f124_web_9dec24.pdf)
- [Stanford's InVEST sediment model](https://storage.googleapis.com/releases.naturalcapitalproject.org/invest-userguide/latest/en/sdr.html)
- [NCAVES Karnataka, Table 5.2.6, printed pages 90–91](https://seea.un.org/sites/default/files/files/documents/2025/Apr/0_iisc_ecosystemservices_26may2022_india.pdf)
- [Uttara Kannada study, Table 3](https://wgbis.ces.iisc.ac.in/sdss/wgsdss/data_files/IISc_tvr_FOREST_VALUATION-KBB.pdf)
- [database](https://www.esvd.info/ourdatabase)
- [terms](https://www.esvd.info/terms-and-conditions)

## 6. Why climate acres can be so different

The detailed example gives **3.139 tonnes CO₂e, 4.92 climate acre-equivalents and 0.35 MSA acre-years**. These can all be true at once. The climate number compares annual emissions with the carbon gain of trees. The biodiversity number estimates the abundance shortfall associated with a subset of agricultural land. Neither can be added to the other.

[Qie et al., Nature Communications, 2017](https://doi.org/10.1038/s41467-017-01997-0) estimated an average annual gain of 0.43 tonnes of carbon per hectare in above-ground live biomass in intact Borneo forest plots. The study's 95% interval was 0.14 to 0.72. The average observation period was 1988–2010. This is a historical reference that answers a narrow question. We chose it because it describes intact tropical forest with clear uncertainty. It does not predict what a particular Indian forest will absorb.

Multiply 0.43 by 44/12 to express carbon as CO₂. Multiply by 1,000 to move from tonnes to kg and by 0.40468564224 to move from a hectare to an acre. That gives **638.05 kg CO₂ per acre per year**. Dividing the example emissions by that figure yields 4.92. The slow and fast rates give 15.11 and 2.94. These are alternative denominators, not a confidence interval on the person's footprint.

[Bhat & Ravindranath, 2011, Table 4](https://taiwania.ntu.edu.tw/pdf/tai.2011.56.85.pdf#page=6) reported mean above-ground carbon stocks of 110.30 and 138.48 tonnes per hectare across six Western Ghats plots 25 years apart. The implied gain is 1.1272 tonnes of carbon per hectare per year. Using that rate gives **1.88** acres. Some plots were recovering; existing trees in two plots lost carbon even though total carbon increased when recruits were included. Faster growth need not imply a healthier or older forest. The [IPCC assessment of tropical forest sinks](https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-5/) explains why sinks vary with time and conditions.

This calculation ignores soil carbon, non-permanence and many other factors. CO₂-equivalent emissions include gases that trees do not remove. No amount of existing forest is promised as an offset. This is also different from the [Global Footprint Network method](https://footprintnetwork.org/resources/data/), which expresses demand in productivity-adjusted global hectares. The API reports ordinary acres tied to a particular comparison.

### Sources and numerical references

- [Carbon benchmark and sensitivity](worked-examples.html#footprint): Qie et al. above-ground live biomass estimate and 95% interval; Bhat & Ravindranath Table 4 for the alternative 25-year change. The 44/12 factor converts carbon mass to CO₂ mass; annual rate × 1,000 × hectares per acre gives kg CO₂/acre/year. Divide the detailed example's annual emissions by that rate. Sensitivities are alternative denominators, not a footprint confidence interval or offset.
- [Qie et al., Nature Communications, 2017](https://doi.org/10.1038/s41467-017-01997-0)
- [Bhat & Ravindranath, 2011, Table 4](https://taiwania.ntu.edu.tw/pdf/tai.2011.56.85.pdf#page=6)
- [IPCC assessment of tropical forest sinks](https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-5/)
- [Global Footprint Network method](https://footprintnetwork.org/resources/data/)

## 7. What we checked against global practice

The UN System of Environmental-Economic Accounting and the sources below guide the model. They do not certify it.

| Source | How it changed the product | Where the release stops |
|---|---|---|
| [UN SEEA EA](https://seea.un.org/en/methodology/ecosystem-accounting) and [UN monetary valuation guidance, §6.1.4](https://seea.un.org/sites/default/files/files/documents/2022/Jul/techreportvaluationv15_final.pdf) | Separate extent, condition, physical use, annual value and asset value. Explain transfer assumptions and reference levels. | No full national account or discounted asset valuation. Mixed benefit estimates are not booked as official exchange values. |
| [US natural capital strategy, 2023](https://bidenwhitehouse.archives.gov/wp-content/uploads/2023/01/Natural-Capital-Accounting-Strategy-final.pdf) and [US EPA NESCS Plus](https://www.epa.gov/eco-research/national-ecosystem-services-classification-system-plus-frequently-asked-questions) | Identify the final user and distinguish benefits from intermediate processes. | The tool checks repeated labels and requires an overlap explanation. Humans must still judge whether two benefits overlap. |
| [Stanford Natural Capital Project, InVEST](https://naturalcapitalproject.stanford.edu/publications/policy-brief/powerful-tool-map-and-value-ecosystem-services) | Site values can use modelled annual service flows to real users. Retain the model version, area and scenario in the source. | No hydrology or sediment simulation runs inside this API. A rainfall or tree-cover map alone says too little about demand. |
| [Nature Positive Initiative indicators](https://www.naturepositive.org/news/latest-news/landmark-state-of-nature-metrics-launched/) and [IUCN criterion 3](https://inbs.iucn.org/understand/8-criteria/criterion-3/) | Habitat area and condition stay visible. Species risk, observation effort and population change can be recorded alongside them. | No claims of positive biodiversity outcomes from funding alone. A count of zero at the start cannot support a percentage increase. |
| [ISO 14054:2025](https://www.iso.org/standard/14054) | Keep an account boundary, evidence and a versioned trail of assumptions. | Organisational natural capital accounting has a wider scope than these two calculations. |
| [ISO 14008:2019](https://www.iso.org/standard/43243.html) and [ISO 14007:2019](https://www.iso.org/standard/70139.html) | Say whose benefit is valued, the unit, price year, method and exclusions. Treat monetary estimates as context-dependent. | Public scope descriptions were consulted. No paid clause review, conformance audit or certification. |
| [ISO 14046:2014](https://www.iso.org/standard/43263.html) | Distinguish water quantities from the potential consequences of water use. | No scarcity-weighted impact claim for a delivered cubic metre. |
| [Natural Capital Protocol](https://capitalscoalition.org/wp-content/uploads/2026/09/NCC_Protocol.pdf) and [TNFD LEAP](https://tnfd.global/wp-content/uploads/2023/08/TNFD-LEAP-Guidance-v2.0_WEB.pdf) | Begin with the decision and location. Distinguish dependencies from impacts. | No financial exposure estimate or corporate disclosure. |
| [GHG Protocol product standard, chapter 8](https://ghgprotocol.org/sites/default/files/standards/Product-Life-Cycle-Accounting-Reporting-Standard-EReader_041613_0.pdf) | Identify gaps in time, geography, production technology, coverage and reliability. | A household screening figure cannot be claimed as a complete product lifecycle assessment. |
| [Defra value transfer guidance](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/862937/Value_transfer_guidelines_-_full.pdf) | Compare sites and test sensitivity by removing one service at a time. | Transfer error remains unknown. The alternatives are not probability estimates. |

### Sources and numerical references

- [Framework references](bibliography.html): Dates, standard codes, numbered chapters, and criteria identify the cited publications. They guide interpretation; none certifies the API.
- [UN SEEA EA](https://seea.un.org/en/methodology/ecosystem-accounting)
- [UN monetary valuation guidance, §6.1.4](https://seea.un.org/sites/default/files/files/documents/2022/Jul/techreportvaluationv15_final.pdf)
- [US natural capital strategy, 2023](https://bidenwhitehouse.archives.gov/wp-content/uploads/2023/01/Natural-Capital-Accounting-Strategy-final.pdf)
- [US EPA NESCS Plus](https://www.epa.gov/eco-research/national-ecosystem-services-classification-system-plus-frequently-asked-questions)
- [Stanford Natural Capital Project, InVEST](https://naturalcapitalproject.stanford.edu/publications/policy-brief/powerful-tool-map-and-value-ecosystem-services)
- [Nature Positive Initiative indicators](https://www.naturepositive.org/news/latest-news/landmark-state-of-nature-metrics-launched/)
- [IUCN criterion 3](https://inbs.iucn.org/understand/8-criteria/criterion-3/)
- [ISO 14054:2025](https://www.iso.org/standard/14054)
- [ISO 14008:2019](https://www.iso.org/standard/43243.html)
- [ISO 14007:2019](https://www.iso.org/standard/70139.html)
- [ISO 14046:2014](https://www.iso.org/standard/43263.html)
- [Natural Capital Protocol](https://capitalscoalition.org/wp-content/uploads/2026/09/NCC_Protocol.pdf)
- [TNFD LEAP](https://tnfd.global/wp-content/uploads/2023/08/TNFD-LEAP-Guidance-v2.0_WEB.pdf)
- [GHG Protocol product standard, chapter 8](https://ghgprotocol.org/sites/default/files/standards/Product-Life-Cycle-Accounting-Reporting-Standard-EReader_041613_0.pdf)
- [Defra value transfer guidance](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/862937/Value_transfer_guidelines_-_full.pdf)

## 8. How strong is each number?

A second website quoting the first study counts as one source. A checksum proves that two files match. It cannot prove a biological claim. The following table separates independent research from arithmetic checks and assumptions.

| Input | Cross-check | How to present it |
|---|---|---|
| Income and consumption | Indian household carbon research, Bhar et al., Indian dietary scenarios and international energy research agree on an overall gradient. | Strong reason to ask about high-impact activities. No individual multiplier. |
| Food | Two Indian diet studies and the global product inventory support the scale of the result. Their boundaries differ. | Group estimates have independent context. Individual item rates rely on one source family. |
| Indian grid and transport | Published CEA series, older Indian transport studies, IPCC combustion factors and a UK cabin comparison. | Label the release and the vintage. The bus, rail and cabin rates lack three independent India-specific measurements. |
| Forest uptake | Independent Borneo and Western Ghats plots produce materially different answers. | Display sensitivity. Do not average those ecological settings together. |
| MSA | GLOBIO model paper, technical table and raster describe related work. Direct raster extraction verifies implementation. BII is a possible independent check, not used to validate the cell. | One model family. Distinguish land-use pressure from overall mapped condition. |
| Karnataka rates | Original state totals are recovered by the code. An older regional study offers a limited comparison. There is no close independent rate for every service here. | Report selected benefits only. Unverified transfers remain screens. |
| Equal condition weights, per-person shares, egg mass and taxi efficiency | Explicit choices, with alternative condition aggregation and taxi sensitivity. | Identify as assumptions. They have no claim to universal validity. |
| Example sites and scenarios | Synthetic inputs permit independent recalculation. | Never cite an example as an appraisal of an existing reserve. |

**Several coefficients rely on a single source family or a stated assumption.** Keeping those gaps visible prevents the results from looking more certain than they are. In particular, a study used to build a model cannot also count as an independent validation of it.

### Reproducing a number

Save the request, JSON response and factor snapshot together. The response contains the release, the SHA-256 hash of the public factors and the hash of the calculation code. The downloadable snapshot includes units, input periods, activity rates, GLOBIO land factors, regional study totals, source URLs and the raster fingerprint. The bundled Python checker independently recomputes the main results without importing the JavaScript engine.

The 32 automated tests cover unit conversions, blanks and zeros, extreme inputs, mutually exclusive diet paths, overcounting, overlap declarations, sources, acreage, falling condition, negative outcomes, missing parcels, model dates, API errors and correct example responses. The software also checks all available Karnataka habitat-service combinations against published totals and a map cell against the source raster. These tests check the calculations. They do not rank the model against all other tools.

### What Earthship can say today

Show the area of each habitat, the date and source of the digital evidence, the estimated condition and the selected annual benefits. Show the user's main pressures and what changes if one activity changes. Show a difference caused by protection only when there is evidence for what would otherwise happen.

The most useful number is often the one that changes a decision. In the seven-acre example the biggest uncertainty is whether soil retention benefits anyone at the site. Better digital evidence on that one question matters more than another decimal place in the rupee total.

### Sources and numerical references

- [Reproduction and coverage](https://github.com/vinaybale-collab/urvara-ciesc/tree/330caac/v2/test): The release fixtures, factors, and receipt pin the numerical examples; the Python checker recomputes headline figures. The 32-test total is a software-suite count, not the number of independent datasets or real sites.
- [Evidence pedigree](bibliography.html): For each literature group and its known limits, see the corresponding section notes and the complete bibliography.

## Bibliography and examples

- [Complete bibliography](bibliography.html)
- [Worked examples with inputs and outputs](worked-examples.html)
- [Examples of people](worked-examples.html#people)
- [Examples of reserves, including Bhagamandala](worked-examples.html#reserves)
