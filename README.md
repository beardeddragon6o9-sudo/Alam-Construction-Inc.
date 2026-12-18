# Alam Construction Inc.

This is a first-pass local website for a one-person construction company based in Kelowna and serving the Okanagan Valley and surrounding area. Open `index.html` in a browser. The draft uses HTML, CSS, and JavaScript with no build step.

## Homepage outline

| Area | What visitors find |
| --- | --- |
| Jobsite entrance | Four steel corner fasteners and a gold and cream rendering of Alam’s emblem frame the raised lettering. The worker descends, taps the loose M level and fixes its lower corner. Visitors can replay the installation. Reduced motion leaves the letter in place. |
| Workbench | Expandable descriptions of general framing and woodwork, concrete and formwork, interior finishes, exterior finishes and small-scale restoration. |
| Work log | Select a finished project, compare the deck with its earlier view, or browse five photos of one home. |
| Site office | Shirzad Alamyar’s phone and email links, the service area and a short list of what to send for a quote. The Contact tab opens the same links in the builder’s popup. |
| Site guide | The builder offers saved quick answers and AI replies from `api/guide.js`. His smile, blinks and nods animate locally when a greeting, caption or reply appears. Reduced motion keeps him still. Visitors attach photos in their own email app and send them to Shirzad. |

Keep the phone and email in `index.html` and `api/guide.js` in sync. The Contact popup uses these links without making an AI request. The guide describes typical projects and invites visitors to discuss other jobs with Shirzad, who decides what to take on.

Set `OPENAI_API_KEY` and `OPENAI_MODEL` (for example `gpt-6-luna`) in Vercel and redeploy. Local static previews support the gallery, project notes and quick answers. Typing and sending a question shares it, selected project notes when applicable, and up to two previous exchanges (including quick answers) with OpenAI. It does not deliver enquiries. The burst limit is per running instance, so use platform rate limits for a site-wide policy.

## Project photos

`projects.js` holds the saved captions and groups related views together. Keep confirmed work separate from visual observations. Browsing photos always displays the local `note` and uses no AI tokens. Only a question submitted through the chat form triggers an OpenAI request. The guide includes the selected photo’s notes as context and never uploads the images.

Use metadata-free WebP files in `assets/projects/`. Each photo needs `<id>.webp`, and the first view of each project also needs `<id>-thumb.webp`. Keep the porch and mobile home numbers blurred and the listing address cropped out of the kitchen island photo in both sizes. To add a comparison, supply `<id>-before.webp` and a `before` description for the matching entry.

## Backyard renovation

The homepage shows a fictional Kelowna backyard created with the built-in image generator. The deck, stairs, patio and fence draw on Alam’s real project photos. Keep real project photography and credits in the work log.

After the sign animation the yard changes from grass and house wrap to a deck, concrete patio, privacy fence, siding, cedar details and a furnished patio. Playback stops at the finished view. Choosing a stage pauses the sequence. Visitors who prefer reduced motion start with a still image and can choose each stage.

The three full views and the trim overlay share a 1672 × 941 coordinate system.

| Image | Use |
| --- | --- |
| [Lawn](assets/backyard-lawn.webp) | Starting view with the wrapped house and grass right up to its foundation |
| [Built](assets/backyard-built.webp) | Unfurnished surfaces revealed by the five SVG outlines in `index.html` |
| [Finished](assets/backyard-finished.webp) | Fixed scenery and the final furnished view |
| [Trim](assets/backyard-trim.webp) | Gable, black fascia and cedar window casings for Cedar and Finish. The 640 × 360 crop starts at (1032, 112). |

The controls in `site.js` follow the layer order in `index.html`. To change the angle, update the three views and trim overlay and trace the outlines in the same coordinate system. To change the speed, adjust the stage delay in `site.js` and the reveal transitions in `styles.css`.

### Image prompts

The first prompt used the original jobsite illustration, the deck with wraparound steps and the concrete pour as visual references. The next two edits produced the opening view. The unfurnished view and trim overlay each used the finished image as their source.

<details>
<summary>Finished view</summary>

```text
Recompose the first photo into a finished residential backyard seen from a completely different angle, keeping its beautiful Okanagan late-afternoon light, pines, small glimpse of blue lake and dry gold hills. Replace the isolated framing site with a believable level yard in an established hillside neighbourhood in Kelowna, BC. Use photo 2 as the craftsmanship reference for the deck, stairs and scale, and photo 3 for how generous the poured concrete terrace is beside the deck and the vertical cedar privacy fence. Invent a different home. One seamless, convincingly real architectural photograph, horizontal wide 16:9, full bleed, no graphics or text.

Stand on the grass at the outer corner of the yard about 9 metres back from the deck. Look diagonally across it towards the back of the house, just high enough to see the top surfaces, at about 1.9 metres, with a 26mm lens and straight verticals. Pull back to clearly show all four trades in one frame.
RIGHT HALF: A handsome but modest established one-storey West Coast bungalow, seen in three-quarter view with its rear gable clearly in the frame. Show a generous expanse of muted graphite blue-grey horizontal lap siding, dark fascia and framed windows, a beautiful natural cedar accent in the gable and warm wood detailing around the glazed garden doors. Keep the roof peak, siding, windows, doors and deck clearly readable together.
MID RIGHT: Directly outside the doors, a genuinely deep rectangular outdoor living deck, about 15 feet wide and 11 feet deep, just 18 inches high, with a small black bistro table and two chairs on its spacious flat top to show scale. Warm medium-brown composite boards, picture-framed edge and matching closed fascia. Two broad continuous stair treads turn the exposed right-angle corner in crisp matching mitres like photo 2. The steps lead down naturally onto a large rectangular light grey broom-finished poured concrete patio that extends out BESIDE the deck into the middle of the yard, big enough for outdoor dining. Show the entire patio surface, subtle control joints, straight edges flush with green lawn. Ordinary flatwork at grade, no plinth or raised borders.
MIDDLE DISTANCE: A solid 6ft tall honey cedar vertical-board privacy fence with capped rails and square posts runs along the shared SIDE lot line behind the patio and deck towards the house. Immediately on the other side, show the upper part and roof of a nearby, different neighbouring house peeking above it so the privacy purpose is obvious. A narrow planted bed by the fence. At LEFT, the lawn opens downhill to a glimpse of the lake and pines beyond the neighbourhood. Keep that view entirely open, fence only between the two houses. The left third should be quiet and airy.
Natural summer textures, slightly uneven grass, subtle lived-in details, authentic material grain, warm raking light with cool shadows, true photographic exposure. No people, vehicles, equipment, lettering, watermarks, multilevel terraces, railings, fantasy architecture or CGI gloss.
```

</details>

<details>
<summary>Exterior stripped for renovation</summary>

```text
Edit this exact approved photograph to show the SAME backyard in the same light at the start of an exterior renovation. This will be a spatially matched BEFORE frame. Keep the camera absolutely locked. Preserve the exact full canvas and 16:9 aspect, perspective, roofline and black eaves, window glass and reflection, door dimensions and placement, sky, left lake, mountains, pines, neighbouring taupe house and all the foreground lawn, flower edges and shadows in their EXACT original pixel positions. No zoom, rotation, change in lens, reframing, new architecture or color grading.

Only remove the following finished work:
1. Strip the charcoal lap siding, decorative cedar panels in the gable and cedar trim from the RIGHT house. It is an existing enclosed home midway through a siding replacement. In place of all cladding right up to the underside of the existing black eaves there is realistic matte WHITE Tyvek house wrap with light wrinkles, taped seams and small unobtrusive blue "Tyvek" construction print spaced at intervals. The two black framed windows and existing dark-framed glazed double doors are installed and flashed in exactly the same openings. Retain existing roof, gutters and black fascia. Remove exterior sconces and planter. There is a low exposed grey concrete house foundation below the sill of the garden doors.
2. Completely remove the deck and steps, patio slab, all outdoor furniture and pots. In the area they formerly occupied reveal a flat unbuilt rectangular level patch of ordinary lightly compacted dry tan dirt and gravel, flush with the grass and leading right to the foundation, no construction materials. The rear door sill is 18 inches above this ground. Keep the entire rest of the grass and yard exactly as it is, including existing bottom-right flowers.
3. Remove the cedar fence and its narrow planting border in the middle. Reveal the existing close neighbour's modest house and yard directly behind where the fence used to be, with simple grass and shrubs at the shared property edge. The far left view down to the lake stays unchanged. No fence of any kind, no wall, no deck, no patio or pavers.

This is the same authentic bungalow and untouched landscaping around the perimeter on the very same summer afternoon. A tidy, quite plain works-in-progress lot, exterior re-cladding only. No people, equipment, signs, watermarks, framing studs, captions or graphic overlays.
```

</details>

<details>
<summary>Continuous lawn for the opening view</summary>

```text
Inpaint only the bare earth part of this actual image. Continue the natural green lawn seamlessly over the ENTIRE dirt and gravel patch all the way back to the existing concrete foundation and the grass beyond. A complete established, mown, continuous green and golden grass lawn across the whole yard. Match adjacent grass blades and small natural undulations, shadows from the house and trees and dappled late-afternoon sunlight. No visible outline, no dirt, no lines or rectangular plot of any kind.

Keep everything else in this exact photo utterly unchanged. Keep the white Tyvek wrap, roof and fascia, door and window locations, neighbour and shrubs, lake and hills, foreground flowers, left and right edges and horizon precisely where they are. Match all the same pixels outside that patch. Fixed camera, same aspect and full original field of view, no zoom or crop. No deck, no fence, no patio, no path, no people, no new features.
```

</details>

<details>
<summary>Unfurnished surfaces for the intermediate stages</summary>

```text
Create an unfurnished state of this exact approved image by inpainting only the furniture. Remove the dining set, vase and chairs on the concrete and their shadows, revealing uninterrupted broom-finished concrete with subtle control joints, and the fence garden behind them. Remove both bistro chairs and table from the brown deck and their shadows, revealing a clear deck surface, window sill and siding. Remove the white potted hydrangea from the deck, revealing the charcoal wall behind it. Keep all other landscaping and foreground flowers.

Everything else in the photograph must remain precisely as it is, including the whole lawn, concrete slab edges and joints, deck dimensions, boards and ALL stair and trim details, the fence and planting strip, the two houses, cedar gable, lights, doors, window reflections, trees, lake, sky, foreground flowers, warm light and shadow positions, exposure and contrast. Keep the original full canvas, exact scale and perspective, NO cropping, no reframing. This must overlay the original photograph exactly. No further design changes, no people, no new objects, no text or watermark.
```

</details>

<details>
<summary>Gable and window trim</summary>

```
Use case: precise-object-edit. Edit this exact 1672 by 941 photorealistic backyard photograph. Maintain the exact camera, aspect ratio, crop, verticals, and existing positions of all elements. Only change two finish details on the foreground house on the right:
1. At the BASE of the triangular cedar gable, running from the left eave at (1043,310) to the right edge of the photo at (1672,216), clean up the irregular double trim. Remove that last horizontal row of short mismatched wood blocks so the vertical cedar boards end neatly in ONE uninterrupted straight matte black fascia board, about 15 pixels high, rising gently to the right in perspective. A subtle shadow just below it. Do not change the angled edges of the roof.
2. Replace the dark charcoal window casing boards around BOTH ground floor windows flanking the wooden French doors with matching natural warm medium honey cedar wood, including the header, sides and bottom sill. Match the grain, finish and light on the existing door casings. Left window is above the little black table, right window is partly outside the right edge of the frame. Preserve the fine dark seals against the glass and the original glass and reflections. Keep the French doors exactly as they are.
Everything else must stay unchanged including lighting, shadows, neighbour, lake, lawn, sky, fence, deck, tables, plants and gray siding. No text or new objects. Photographic realism. Exact same image composition and dimensions.
```

</details>

## Original concept image

`assets/okanagan-jobsite.jpg` is an illustrative backdrop created with the built-in image generator. The prompt was:

> Use case: photorealistic-natural. Asset type: website hero backdrop, wide landscape photograph 3:2 or wider. Editorial architectural photograph of a small residential renovation site at the edge of Kelowna in British Columbia's Okanagan Valley. Camera straight-on, low eye height in late afternoon. The left half shows a distant still lake, pale blue sky and dry rolling ochre hills with a few ponderosa pines, and a vacant construction access path. The right half and its bottom edge are dominated by the real exposed Douglas fir studs, visually tidy sheathing and roof framing of a modest single-story home extension. Warm weathered wood, rugged terrain, blue-gray shadows, a few neatly stacked boards, sophisticated documentary art direction. No people, no characters, no text, no signs, no branding, no border, no montage. Landscape, natural realistic light, image clearly readable as a small jobsite.
