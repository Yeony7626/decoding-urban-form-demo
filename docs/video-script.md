# Decoding Urban Form — Demo Video Script

Runs 4:55.3 as played (4:57.3 in the film's own seconds; the by-law page scene was shortened by hand from 20 s to 18 s) · one narrator (“we” = the tool’s team) · ~150 words/min, each section timed to fill its scene · `(beat)` = ~1 s pause
Lines starting `>` are narration. **ON SCREEN** = what is on screen. [B] = motion graphic, [T] = tool recording. Timecodes are as played.

---

## 0 · Title — 0:00–0:09

> Every street in this city was shaped by a by-law. (beat)
> This is Decoding Urban Form, from GenEnv.

**ON SCREEN** [B] the 3D city model, downtown skyline across the water; the blue W 20th Ave envelopes rise; title, kicker “GenEnv · Vancouver zoning explorer”, line “Zoning made visible, testable and computable.”

## 1 · Problem — 0:09–0:42

> Every lot in Vancouver comes with rules: how tall you can build, how far back from the street, how much floor area.
> Those rules shape the city, but they're buried in hundreds of pages of legal text. (beat)
> A rezoning notice is mostly a page of numbers. Even people who use these rules every day need real effort to answer a simple question: what would this change actually build?
> Zoning shapes so much, and it's hard to see.

**ON SCREEN** [B] 0:09 by-law page, §3.2.2.4 Front yard marked in blue (18 s) · 0:27 the rule’s numbers on a lot with only a ghost of a building (15 s).

## 2 · What it is — 0:42–1:02

> Decoding Urban Form shows you that impact. It reads the by-law as rules a computer can follow, turns them into 3D buildings, and measures what they allow.
> So staff and the public can see a policy, test it and talk it through before anything gets built.

**ON SCREEN** [B] Policy → massing → impact, for 433 W 20th Ave: 191.6 m², 3 homes, 10 clause checks pass.

## 3 · Scenario 1: a resident’s question — 1:02–1:48.6 (recorded, 46.6 s)

> Take a resident with a simple question: what could go up on the lot next door? (beat)
> They type in the address, and the tool draws the envelope, the most this R1-1 lot's rules allow.
> It lists every way you could build here, from a house to a multiplex.
> Every number is checked against its clause: front yard, side yards, height. Each one shows its section and whether it passes.
> Will it shade my yard? Turn on shadows and you can see it on the map.
> The rings show the lot is inside a Transit-Oriented Area.
> And if you want to check the logic, you can open the full set of rules for each district from the menu.

**ON SCREEN** [T] recorded from the live tool (`resident.mp4`); card “Scenario 1 · Resident — What could be built on the lot next door?”, then step strip Search → Envelope → Options → Clauses → Shadow → TOA → Rules
- 0:01.5 types 433 W 20th Ave · 0:05 envelope + “What can be built here” panel · 0:13 hovers the pathways · 0:18 clause checks (§3.2.2.4 Front yard ≥ 4.9 m PASS…) · 0:24 shadow on, map turns · 0:32 TOA rings, zoom out · 0:40 Engines menu → R1-1.

## 4 · Scenario 2: a planner’s question — 1:48.6–2:58.8

**4a · Option A — 1:48.6–2:16.6 (recorded, planner.mp4 0:00–0:28)**

> Now a planner's question: what would different zoning do to West 20th Avenue? (beat)
> They outline both sides of the street, twenty-three lots. The tool works out what today's rules already allow on every lot, about 29,000 square metres. (beat)
> Option A rezones the street to RT-7. (beat)
> The tool rebuilds every lot under RT-7 rules, as small multiple dwellings.
> Counting the homes for this district is still to come.

**4b · Option B — 2:16.6–2:32.8 (recorded, planner.mp4 0:28–0:44.2)**

> Option B rezones it to C-2C, a commercial district. (beat)
> Larger mixed-use blocks go up, and capacity rises to about 34,000 square metres, around 40 more homes.
> Both changes stay in the ledger.

**ON SCREEN** [T] recorded from the live tool as deployed (`planner.mp4`, 44.2 s, nothing added to the tool); card “Scenario 2 · Planner — What would two different zonings build on W 20th Ave?”, then step strip Draw → Baseline → Option A → Option B → Ledger
- 0:03 outlines both block faces along their lot lines · 0:09.5 baseline: 23 lots, 29.4k m², ~294 homes · 0:16 rezone W 20TH AV to RT-7 · 0:21 the tool rebuilds the 23 lots under RT-7 rules as multiple dwellings (camera in on the street; card “Option A · Rezone to RT-7 — Multiple dwellings · home count: next”). The tool shows Δ capacity 0 for this move: it does not count homes for RT-7 yet, so no number is shown · 0:27.7 rezone to C-2C · 0:32.8 the lots rebuild as larger mixed-use blocks: 33.7k m², ~337 homes, Δ +4,346 m² (camera in on the street, then the figures; card “Option B · Rezone to C-2C — ~294 → ~337, +15%”) · 0:41.3 the ledger with both moves.
- The tool applies moves in order and the last one wins.

**4c · What a change does — 2:32.8–2:58.8 (animated, 26 s)**

> So what did each option do? RT-7 fills the lots with small multiple dwellings. C-2C adds about 40 homes, on twenty-three lots near transit, with the shadows shown on the map. (beat)
> Next we want to add carbon and energy, tree canopy, school seats, park space, traffic and parking. Every number tied to its rule, so you can weigh a change before it's built.

**ON SCREEN** [B] impact panel for W 20th Ave · 23 lots · two rezonings. Blue rows = measured in the tool today; dashed orange rows = next.
- 0:01.6 **Housing and form**: homes bars today ~294 · C-2C ~337 · floor area with C-2C +4,350 m² · homes with RT-7: *next* · 23 of 23 lots · every value traced to its clause · *next:* affordability and unit mix.
- 0:11.4 **Environment**: shadow on neighbours (on the map) · street trees on the lots (mapped) · *next:* embodied carbon, energy use, tree canopy at risk, stormwater.
- 0:16.2 **Community**: near rapid transit (inside a TOA) · *next:* school seats, park space per resident, traffic and parking demand, shops and services in walking distance.
- 0:20.4 line: “Every number traced to its rule, so a change can be weighed before it’s built.”

## 5 · How it’s built — 2:58.8–3:44.3

**5a · One graph path — 2:58.8–3:23.8 (animated, 25 s)**

> Underneath, the R1-1 by-law is a knowledge graph. Clauses link to rules, rules to numbers, and numbers to the kinds of buildings they allow. (beat)
> Because everything is connected, the tool can answer questions the text alone can't, like what's affected if one clause changes. It builds on Singapore's OntoZoning and takes it further, into the shape of buildings.

**ON SCREEN** [B] one path draws in blue: clause 3.2.2.4 → min front yard → front (m) → envelope; 0:17 Q8 lights the nodes a change would reach.

**5b · Graph drives massing — 3:23.8–3:44.3 (recorded, 20.5 s)**

> Here's the graph at work. Pick a building type, and its rules build the form.
> Move the front yard, and the envelope moves with it.
> Push the height past 11.5 metres, and the building and the clause behind it both turn red.
> Every limit is tied to the clause that sets it.

**ON SCREEN** [T] recorded from the knowledge graph artifact (`graph-massing.mp4`), with a caption card: 0:01 Fourplex picked · 0:05 orbit · 0:08 front yard 4.9 → 8 m · 0:12 height past 11.5 m → massing red, Height rule and **R1-1 §3.1.2.5** red · 0:17 back to 11 m, within limits.

## 6 · Potential — 3:44.3–4:44.3

Blue = in the tool today; dashed orange = next (badge **FUTURE DEVELOPMENT** from the neighbourhood scale on).

**6a · Lot to city — 3:44.3–4:14.3**

> And that's where the potential is. (beat)
> Today the tool works lot by lot and street by street. But the same approach scales up to a neighbourhood, and to a whole city.
> It could show what a plan means for people: who can walk to rapid transit, to a park, to a school.
> At city scale, every plan could be scored before it's built, on homes near transit, sunlight, tree canopy, carbon and energy.

**ON SCREEN** [B] isometric city, zooming out: 0:00 the 433 W 20th Ave envelope and house (blue) · 0:05 the street of envelopes · 0:13 neighbourhood, dashed orange outline · 0:15 walking catchments draw in as dashed rings, with a “Community access · next” card: rapid transit 400 m (orange) · 0:17 park 400 m (green) · 0:18 school 500 m (lavender) · 0:21 the whole city by land use · 0:24 “City performance · next” panel: homes within reach of transit and parks, sunlight on streets and parks, tree canopy cover, carbon and energy per new home, stormwater and green space.

**6b · Planning with the tool — 4:14.3–4:44.3**

> At that scale, zoning stops being just a document. It becomes a model of the city anyone can question.
> A planner proposes an option, tests it, and compares it with others on transit, sunlight, canopy, carbon and access.
> Residents see what it means for their own street, and decisions get made with the evidence in front of everyone. (beat)
> That's planning with spatial intelligence: options you can see, measure and talk through before anything is built.

**ON SCREEN** [B] a loop draws, each step on its word: 0:06 Propose · 0:08 Test · 0:10 Compare (blue: in the tool today) · 0:12 Discuss · 0:21 Decide (black). 0:10 a “Compare options · illustrative” card on the left: option A (grey) vs B (dashed orange) on homes near transit, sun on parks, tree canopy kept, carbon per home, walk to a park. 0:23 a dot travels the loop. 0:25 closing line.

## 7 · Close — 4:44.3–4:55.3

> Decoding Urban Form, by GenEnv. Zoning you can see today, and the groundwork for planning the city tomorrow.

**ON SCREEN** [B] Title card · tool URL · GenEnv. Hold to the end.

---

## Notes

1. **Both demos and the graph simulation are recorded** from the live tool / graph artifact at 1080p and placed in the film.
2. **Clause numbers** follow the tool’s own checks (§3.2.1.1 FSR, §3.2.2.4 Front yard ≥ 4.9 m, §3.2.2.5 Side yard ≥ 1.2 m, §3.2.2.6 Rear yard ≥ 10.7 m).
3. **W 20th Ave figures** come from the recorded plan (both block faces, 23 lots): baseline 29.4k m² / ~294 homes; RT-7: the tool rebuilds the lots but reports Δ 0 (it does not count homes for that move yet), so no number is used; C-2C: 33.7k m² / ~337 homes (Δ +4,346 m²). The baseline itself comes from server values of FSR 3.0 / 24 m for these R1-1 lots, far above R1-1’s limits: check it before showing staff.
4. **Impact and potential:** the catchment rings, the city performance panel and the option comparison are future capabilities, drawn dashed orange; the comparison bars are labelled illustrative. In the impact panel only the blue rows are things the tool does today (capacity, clause traceability, shadow on the map, the street-tree layer, TOA status). Orange rows carry no numbers on purpose.
5. **Describe a move** is not shown: it needs a model API key.
6. **Length:** 4:55.3 as played; the player caps a film at 5:00. Section 1 now has 33 s for its narration, a little tight at ~150 wpm: read it briskly or drop “across hundreds of pages of by-law”.
