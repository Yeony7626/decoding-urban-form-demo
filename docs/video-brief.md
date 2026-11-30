# Demo Video Brief — "Decoding Urban Form"

2026-11-24 · design doc for the tool demonstration video

## Intent

Zoning is written as legal text. The public can't read it, and nobody — staff included — can easily *see* what a rule does to a street or a neighbourhood. "Decoding Urban Form" turns Vancouver's zoning by-law into structured rules, 3D massing, and measured capacity.

The video's real argument is bigger than the tool: **once zoning is machine-readable, spatial questions that take planners weeks become things a computer can reason about.** The tool is the working first proof of that spatial-intelligence direction; the grant would fund developing it further.

## Audience

- **City staff** (planners) — need to trust it. Every number traceable to a by-law clause; limits stated openly ("massing sketch, not a compliance review").
- **Grant reviewers** — need: why it matters, proof it works today, what funding unlocks (general spatial-intelligence development, not one named module).

Terms FSR, envelope, Transit-Oriented Area (TOA) used freely, without definitions.

## Goals / non-goals / anti-goals

- **Goal:** viewer leaves believing (1) zoning's impact is currently invisible, (2) this tool makes it visible and traceable, (3) structured zoning is a foundation for spatial reasoning worth funding.
- **Non-goal:** tutorial of every control; compliance claims.
- **Anti-goals:** presenting future features (traffic, parking, community impact, citywide optimisation) as working; jargon-heavy technical lecture; hype that city staff would distrust.

## Constraints

- Length **4:30–5:00**, target 4:45 → ~650 words narration at ~140 wpm.
- Single narrator voiceover over screen recordings + motion graphics (no on-camera presenter, unless the user changes this).
- Live tool: https://map-explorer-9f6r.onrender.com/ · knowledge graph: https://claude.ai/artifact/Sym717q8wY6xB7Rv692yEV
- "Describe a move" / Zoning assistant assumed to work reliably on screen.

## What the tool shows today (source material)

- **Parcel mode:** tool's own intro text: "Compiled districts carry clause-cited deterministic rules; other districts load labelled estimate-grade controls." → demo parcel must be in a compiled district (R1-1 etc.) so clause citations show. Click a lot → regulatory envelope, dimensions, shadow, TOA rings, zoning colours; nearby/citywide layers (2015 building outlines + 2009 LiDAR heights, public trees). Engines menu opens per-district rule workbenches: R1-1, RT-7/9, RM-8/8A, I-2, DD (view cones), C-2 family. Export report.
- **Plan mode (beta):** draw a study polygon → baseline of what current rules allow per parcel, provenance labelled. Saved example "Plan Nov 16": 32 R1-1 lots, 1.33 ha, W 20th Ave; op `fsr=1.5, height_m=13.5` → GFA 13.3k → 16.6k m² (+3,326), units ~133 → ~166 est., 16/32 lots changed. Plan ledger (every move replayable), CSV export, "view existing fabric".
- **Describe a move:** plain-language text → proposed operations (e.g. "make this a commercial street — rezone to RM-8A but hold heights"). Zoning assistant chat.
- **Knowledge graph (R1-1):** by-law clause → rule → parameter → typology envelope; answers Q1–Q8 incl. "what is affected if a clause changes". Relates to Singapore's OntoZoning; adds a Parameter/form layer OntoZoning left as future work.
- **Stated limits:** base rules only; no floor-area exclusions, conditional rules, or Director relaxations; units are estimates.

## Narrative arc and timeline (~4:45)

| Time | Section | Job | Visual source |
|---|---|---|---|
| 0:00–0:35 | Problem | Zoning is text; impact invisible to public, slow for staff | Motion graphic (B) |
| 0:35–0:55 | What it is | Policy → 3D massing → measurable impact | Tool + graphic |
| 0:55–1:45 | One parcel | Envelope, dimensions, TOA, shadow; clause behind each number | Tool recording |
| 1:45–2:50 | Plan mode | W 20th Ave scenario → +3,300 m², ~133→~166 units, ledger; ends on **describe a move** (sentence → map change → number) as bridge to potential | Tool recording |
| 2:50–3:40 | How it's built | Knowledge graph: by-law → rules → parameters → envelope; "what changes if a clause changes" | Graph artifact + graphic |
| 3:40–4:35 | Potential | Linked effects (density → units → traffic → parking → schools/parks); one hard question: *"Where could Vancouver add 10,000 homes inside TOAs while keeping shadow off parks and schools — and what does that do to parking demand?"* Clearly labelled future work | Motion graphic (B) |
| 4:35–4:45 | Close | One-line takeaway: this tool is a foundation with room to grow — no specific funder, amount, or program named | Title card |

## Approaches (production)

- **A — Script + shot list:** two-column script (narration | exact on-screen action, timecodes). User records screen + voice. Fast; dialogue gets polished first.
- **B — A + motion graphics:** animated HTML pages for problem, knowledge graph, potential sections, screen-recordable at full quality.
- **C — fully produced video:** automated capture, synthetic voice, assembled edit. Risks: map tiles failed to render in Claude's browser; synthetic voice may cost credibility with city staff.

**Chosen: A → B → C in sequence.** Script locks first; graphics cut to approved narration; C revisited once A and B exist (voice choice decided then).

## Decided by the user

Audience (city staff + grant reviewers); length 4:30–5:00; FSR/envelope/TOA OK; future features are future-labelled; grant framing = general spatial intelligence, kept vague (no funder/amount/criteria; message is "this tool has potential to develop further"); describe-a-move assumed working; A→B→C sequence.

## Claude's calls (correctable)

Single narrator VO; ~140 wpm; timeline split above; the 10,000-homes hard question; W 20th Ave saved plan as the multi-parcel example; tone = credible and plain, limits stated once; narrator speaks as "we" = the tool's team, with no claimed City affiliation and no City branding; claims about staff workload softened (e.g. "questions that today take careful manual work") rather than stated as fact.

## Left to the builder

Exact wording, which parcel to open in Parcel mode (an R1-1 lot inside a TOA preferred, to tie to the plan example), graphic style details.
