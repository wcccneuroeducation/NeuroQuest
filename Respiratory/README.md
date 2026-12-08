# Respiratory Foundations

**Understanding Breathing** is a standalone, self-directed respiratory anatomy and physiology prototype for registered nurses. Chapter 1 contains six complete lessons. Chapters 2–4 contain objectives, topic outlines and planned clinical applications. Clinical review is required before publication.

## Run locally

From this folder, run `python -m http.server 8000` and open `http://localhost:8000/`. On Windows, `py -m http.server 8000` is an alternative if the Python launcher is installed. An IDE static server also works. A web server is needed to load the JavaScript module and JSON manifest. The app has no build step or external dependencies.

On GitHub Pages, include this folder in the repository's published source and visit the site's `/Respiratory/` path. Relative asset paths and lesson hashes work under a repository subpath.

## Files

- `index.html` contains the page shell.
- `styles.css` defines the responsive layout, reading typography and component styles.
- `content.js` contains chapters, lesson text, planned activities and question data.
- `app.js` handles navigation, progress, question feedback and illustrations.
- `introduction-content.js` contains the reusable programme foreword, module introduction, objectives and process content. Adjust `plannedMinutes` for the completed-module estimate.
- `introduction.js` renders the learning journey, objectives, feature boxes and physiological pathway.
- `image-manifest.json` contains the commissioning specifications for all 24 illustrations.
- `assets/images/` holds the finished illustrations when available.

## Extend the module

Add entries to `chapters` in `content.js`. Use a stable, URL-safe lesson ID so links and saved progress survive content edits. For a finished lesson, supply `topics` as heading and paragraph pairs, a reading estimate in `minutes`, and the objective, principle, clinical application and summary. Outlines use `plan` for the topic list and can use `ordered: true` for a sequence. Add `images` by manifest ID and list any future activities in `activities`. The last section of each chapter displays the chapter's `memoryAid` placeholder.

For a knowledge check, provide `prompt`, `options` as pairs of choice text and explanatory feedback, and `answer` as the zero-based correct choice index. Learners can retry freely and mark lessons complete independently of their answers. The browser saves the last opened lesson and completed developed lessons. Progress is local to that browser and site origin. Lesson links can be shared directly.

## Replace a placeholder

Place the finished image in `assets/images/` with exactly the filename specified in `image-manifest.json`, including case and extension. The illustration automatically replaces the placeholder after it loads. Match the specified aspect ratio and review the supplied caption and alternative text against the final image. To change the format or filename, update the corresponding manifest entry.

## Add an interactive illustration

Set the illustration's `viewer` field in `image-manifest.json` to its JSON configuration path. Use `assets/data/respiratory-tract.json` as an example. The configuration's `src` is relative to that JSON file. Install the original unlabelled image at that path and reopen or reload the lesson. The placeholder stays visible until the image loads.

Coordinates are percentages measured from the top-left of the original image. Each structure uses a `box` of `[left, top, width, height]`, a `target` of `[x, y]` and optional `via` points for arrow bends. An optional `highlight` polygon uses the same coordinate system. Enable a future structure by adding its box and target and removing `enabled: false`. Each mode chooses labels, hotspots or no annotations and can also enable highlighting and playback.

To add playback, supply a duration in milliseconds, a sequence of structure IDs with start times as fractions of that duration, and an optional path of percentage-based points with particle settings. For a split, set `splitAt` to a fraction between 0 and 1 and add `branches`. Each branch starts at the final point of `path`. The viewer provides a step control for the sequence and hides automatic playback when reduced motion is enabled.

The ventilation figure uses `assets/data/intro-ventilation.json` for alternating phases. Each phase has a label box, directional arrow points, particle settings, duration and pause in milliseconds. Its curved paths use the same image-relative percentages. A path's `from` and `to` are fractions of the phase duration, before spacing the following particles. Match neighbouring path endpoints and timing to split or merge airflow at a junction.

The diffusion figure uses `assets/data/intro-diffusion.json` for simultaneous gas exchange. Each gas specifies its colour, directional arrow and several particle paths. List each path's points from origin to destination using the viewer's image-relative percentages.

The perfusion figure uses `assets/data/intro-perfusion.json`. Trace each route along connected vessel centrelines using image-relative percentages. The route's `exchange` pair marks the capillary section as fractions of path length. Cell size and oxygenation colour stops are configurable separately from the route geometry.

The cellular respiration figure uses `assets/data/intro-cellular-respiration.json` for independent oxygen, carbon dioxide and ATP paths. ATP uses a labelled SVG symbol and separate gold pulses positioned at the cristae. The processes share a playback cycle, with independent offsets and particle counts for each stream.

The nasal cavity uses `assets/data/nasal-cavity.json` and `nasal-viewer.js`. Select an anatomy hotspot to show one annotation at a time. Animation route points and heat surfaces use image-relative percentages. A route's `speed` multiplies its repeat rate, `timing` maps elapsed fractions to distance fractions, and `hold` keeps a captured particle at its endpoint before fading. The valve and connections between several channels are unclear in the source image. Review the fold and posterior palate landmarks, channel path endpoints and filtration targets clinically before publication.

The turbinate illustration uses `assets/data/turbinates.json` and `turbinate-viewer.js`. Each route has an image-relative centreline, a velocity profile and a clipping polygon. Eddies use the clipping polygon of their host route. Presets set the relative speed, route density, lateral variation, eddy density and trail length. Review the upper fold identity, each narrow passage and both eddy pockets against the artwork before publication.

## Add an Essential Takeaway

Set a lesson's `takeaway` to a short `principle`, an optional everyday `analogy`, patient `examples` and practical `implications`. Add an optional static `illustration` with a source and alternative text. Keep the takeaway self-contained so learners can use it without opening Explore the Science.

The laminar illustration is rendered from `assets/data/laminar-flow.json` by `physics-viewer.js`. The slider scales the speed of the same idealised velocity profile. It does not model transitions between flow regimes or measured flow rates.

## Add formative practice

Set a lesson's `practice` path to a JSON file such as `assets/data/activities/nose.json`. Use stable activity and option IDs. The reusable components support sequencing, matching, scenario questions and a one-question-at-a-time knowledge check. A correct submission marks an activity complete. Resetting sequencing or matching clears that activity's completion, while scenario retries retain any completion already earned. The knowledge check saves submitted answers and the first and latest completed scores. Practice progress shares the lesson's browser storage and stays independent of the manual lesson completion button.

## Clinical review notes

Review the simplified respiration pathway, the pulse oximetry and ventilation discussion in the At the Bedside box, and the four new illustration specifications before publication.

Review the full chapter text, answer feedback and commissioning specifications before publication. Two primary studies consulted for Chapter 1 cover [regional nasal air conditioning](https://pmc.ncbi.nlm.nih.gov/articles/PMC11375134/) and [tube resistance under varying flow conditions](https://pubmed.ncbi.nlm.nih.gov/10834718/). The tube study used paediatric and neonatal tubes, and the teaching example uses the ideal laminar-flow equation to illustrate the relationship between radius and resistance.
