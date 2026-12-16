# Greyhaven • 60 visual improvements

The biggest visual gains are in the first moments of each siege. The title screen promises a towering stronghold, yet the opening view from the royal gate shows mostly the road. Give the player a sense of height and a castle worth defending. Keep the warm dusk palette, the gradual forest approach and the persistent fallen soldiers.

I reviewed the 1280 × 720 desktop build in three skirmishes, including the city planner, winter combat and close encounters. I also checked the rendering code. The examples labeled **Staged** use the game’s models and effects to isolate specific conditions. These are recommendations. Ranking reflects visual impact and how often players see the issue, without a production cost estimate. Source locations refer to this build.

## Start here · 01–10

### 01. Show the battlements in the opening shot

From the royal gate, the first view is grass, a road and a river. Almost nothing in frame tells you that you built a citadel. Start half a step farther back with a merlon and a neighboring guard at the edges. Keep the road and crosshair clear.

*Castle · Siege 440 · Royal citadel, looking out* · `battle.mjs:187`

### 02. Give the nearest raider a human face

The close raider has rectangular eyes, a flat beard and a rigid expression. This is the biggest jump in style from the title painting. Use a more detailed head inside ten metres, with recessed eyes, cheek planes, a shaded brow and a restrained expression. Keep the simpler model for distant ranks.

*People · Siege 1 · First raider at close range* · `model-company.mjs:63`

### 03. Make fire risk readable at town scale

The winter fort’s repeated “linked” labels cover adjacent roofs, even one zoom step in. Counts break into fragments. Tint roof footprints by exposure, outline well coverage in blue and show the exact count only for the inspected plot. Include a keyed legend with patterns.

*Planner · Siege 260 · Fire risk overlay* · `planning.mjs:265`

### 04. Untangle defenders on crowded walls

At 38 guards the north wall becomes a continuous strip of cut-off names. Two guards called Hugh also look identical on the map. Use one role badge or a count per post. Show the selected veteran’s full name in a callout that avoids its neighbors.

*Planner · Siege 440 · Company and guard posts* · `planning.mjs:289`

### 05. Give the capital a distinct skyline

The great hall grows into a slender tower among other square towers. The broad stepped keep in the title art is hard to recognize in play. Give the last tiers a wide stone base within the plot, a tall central spire, two lower rooflines and a unique royal standard. Test the silhouette from each gate.

*Castle · Siege 440 · Royal citadel, looking in* · `model-village.mjs:285`

### 06. Turn the blue strip into a shallow ford

A line of evenly spaced rocks borders a flat blue surface. The main road appears to end against it. Continue the stony road under translucent shallows. Break up the banks, add depth tint and let sun glints and small ripples bend around exposed stones.

*World · Siege 440 · From the gate to the ford* · `valley.mjs:428`

### 07. Leave recognizable ruins after a breach

A destroyed building is its intact model compressed to nine percent of its height. Windows and roof details flatten into the ground. Swap in a broken footprint with standing wall ends, blackened rafters or a stone debris fan. Keep the new opening visibly passable.

*Battle · Siege 1 · Destroyed cottage · Staged* · `view.mjs:272`

### 08. Make winter reach the rooftops

In the snow siege the streets are white while roofs, flags, battlements and nearby fittings still look dry. Blend snow onto upward-facing surfaces. Build up the sheltered corners and leave worn paths and warm chimney edges exposed.

*World · Siege 260 · Winter rooftops* · `materials.mjs:15`

### 09. Keep the foreground clear at full draw

During the draw the enlarged fletching and gloved hand crowd the center-right approach. The same space carries approaching enemies. Adjust the camera-relative pose and apparent size through the draw. Keep the center third free of opaque gear at both normal and focused fields of view.

*First person · Siege 1 · Full draw · Staged* · `models.mjs:323`

### 10. Tell the three kingdoms apart at a glance

Veyr, Avel and Norwick use the same red rank-and-file uniform and crossed emblem. The name in the briefing carries the distinction. Give each rival a distinct heraldic motif, hem shape and secondary color. Preserve a common hostile accent and check that silhouettes still differ in grayscale.

*People · Siege 1 · North road, first wave* · `model-company.mjs:369`

## Next pass · 11–32

### 11. Stop enemy diamonds showing through stone

Turning back into the citadel reveals red indicators floating across towers and solid walls. They imply an unobstructed sightline. Depth-test world markers against the town. Keep obscured threats on the compass and reserve in-world markers for visible figures.

*Battle · Siege 440 · Royal citadel, looking in* · `hud.mjs:299`

### 12. Break up repeated faces and uniforms

The first three raiders look like copies of the same man, down to beard, cap and tunic. Pick a seeded combination of faces, helmet profiles, cloth shades, patches and belt details. Keep each recruit’s appearance consistent across sieges.

*People · Siege 1 · North road, first wave* · `model-company.mjs:453`

### 13. Make the main road show years of use

The first road is a nearly uniform brown strip with mirrored patches. It stays similarly bare as the town grows. Layer irregular wheel ruts, damp hollows, pale grit and worn shoulders. Let the stretch inside upgraded gates gradually become cobbled.

*World · Siege 1 · Village at dusk* · `valley.mjs:94`

### 14. Break the regular spacing of the forest

The near firs repeat at equal intervals across the ridge. From the wall they form a row of similarly sized peaks. Group trees into uneven stands with gaps, saplings, stumps and dead branches. Keep the existing emergence paths open and the hollow concealed.

*World · Siege 440 · From the gate to the ford* · `valley.mjs:79`

### 15. Ground grass in the landscape

Upright triangular clumps are evenly scattered across the meadow, with little difference between road edges and open ground. Use patches of bent, overlapping blades. Mix short trampled grass near the road with taller tufts by stones and damp banks.

*World · Siege 1 · Village at dusk* · `valley.mjs:158`

### 16. Give the weather its own sky

The bright orange sun and gold cloud edges remain prominent in the snowstorm. The same sunset anchors every clear battle. Create separate light and sky states for winter overcast, mist, cold dawn and late sun. Keep the sun’s position consistent with cast shadows.

*World · Siege 260 · Snow at the ford* · `valley.mjs:210`

### 17. Make the first two homes feel inhabited

The two cottages present almost matching bright windows and bare ground to the starting camera. The village reads like a symmetrical set. Vary shutters, eaves and plaster repairs with a stable seed. Give one household a woodpile and the other a small fenced garden outside the travel lane.

*Castle · Siege 1 · Village at dusk* · `model-village.mjs:707`

### 18. Fix roof intersections on upgraded lots

Small pieces of brown geometry poke through blue slopes in the dense capital. Intersections catch the eye as the camera turns. Check each lodge and roof attachment at every tier and rotation. Place fixtures against the actual roof pitch and keep them clear of adjoining lots.

*Castle · Siege 440 · Royal citadel, looking in* · `model-village.mjs:139`

### 19. Show how walls carry their weight

Large inner curtains read as thin repeated panels with identical vertical joints. The bases do little to convey their height. Give long sections a splayed footing, heavier corner bonds, inset seams and occasional buttresses. Join neighboring courses across plot boundaries.

*Castle · Siege 440 · Royal citadel, looking in* · `model-village.mjs:424`

### 20. Make a passable gate look passable

The gate has solid timber leaves on both faces, even though friendly characters can walk through it. Animate the doors opening as a friendly character passes. Keep hostile block and breach states distinct with a visible bar, broken hinges and an open arch.

*Castle · Siege 440 · Inside the south gate · Staged* · `model-village.mjs:361`

### 21. Let equipment tell the warden’s story

The lone village watch and the royal warden carry the same ornate blue-and-gold equipment. Their progression is visible mostly in numbers. Begin with worn leather and plain timber. Add house colors, embossed edging and heirloom details at major progression milestones.

*First person · Siege 1 · Village at dusk* · `models.mjs:305`

### 22. Give a spreading fire a visible path

Each burning building gets its own plume. The heat moving to the next roof has no visible direction until ignition. Carry embers between the affected eaves, add a wisp at the threatened corner and darken it before the next flame catches. Drive the change from actual heat.

*Battle · Siege 1 · Two cottages on fire · Staged* · `blaze.mjs:65`

### 23. Light both sides of a street fire

A single point light follows the first visible blaze. A second burning home can be bright on the roof but dark at street level. Pool lights for the closest fires and add a warm, inexpensive glow on nearby walls for the rest. Blend between sources as the player moves.

*Battle · Siege 1 · Two cottages on fire · Staged* · `view.mjs:284`

### 24. Preview the actual building and orientation

A highlighted square gives the footprint but cannot show which way a gate or wall will face. Rotating the square looks unchanged. Render a translucent model under the pointer, show the entrance and use a dashed footprint for blocked placement. Preview the whole wall during a drag.

*Planner · Siege 440 · Rampart placement* · `view.mjs:186`

### 25. Show secondary fronts before committing

The citadel planner points north. The battle briefing then reveals west, south and east as well. Place a labeled chevron at every active border. Use a stage selector to show the sequence and keep the main approach visually strongest.

*Planner · Siege 440 · Rampart placement* · `planning.mjs:296`

### 26. Let the occupied town fill more of the map

The capital starts in the middle of an expansive grid. Most roofs are only a few dozen pixels wide, with lots of empty grass around them. Frame the occupied bounds plus one buildable ring on first entry. Offer an explicit full-territory view and preserve manual zoom afterward.

*Planner · Siege 440 · Rampart placement* · `view.mjs:155`

### 27. Make troop types recognizable at distance

Against snow and trees a red diamond is often easier to read than the soldier under it. Regular raiders and heavier troops share similar proportions. Exaggerate role-specific silhouettes with broad shoulders for heavy troops, a hood for hunters and a high, smoky glow for torch bearers. Test at the treeline.

*People · Siege 260 · Snow at the ford* · `model-company.mjs:160`

### 28. Show guard specialties before they act

A firefighter, ranger and melee specialist all use the same blue guard model. Equipment changes during an action reveal very little while they wait. Give firefighters a bucket harness, rangers a visible quiver and watchmen a reinforced mantle. Repeat those shapes in the Company icons.

*People · Siege 440 · Royal citadel, looking in* · `model-company.mjs:369`

### 29. Plant boots through the run cycle

Stride follows a time-based sine wave while speed changes by soldier and siege. The foot can slide or hover on the road. Advance gait by distance traveled, lock the planted foot for the contact interval and adapt ankle height to the new ridge slope.

*People · Siege 1 · First raider at close range* · `model-company.mjs:490`

### 30. Make arrivals look like a company

Each man follows his own line to town. A large wave reads as unrelated runners spread over a field. Give a group a recognizable standard and stagger its visual rhythm around the leader. Keep each soldier’s actual position and the gaps in the trees intact.

*People · Siege 1 · North road, first wave* · `battle.mjs:329`

### 31. Show structural damage before collapse

Until a building reaches zero health its geometry looks intact. A small floating bar carries most of the damage information. At two damage thresholds expose cracked mortar, missing shingles or broken planks. Keep damaged sections readable from above as well as at street level.

*Battle · Siege 1 · Damaged cottage · Staged* · `view.mjs:272`

### 32. Give fallen soldiers believable contact

Ragdolls persist, but individual bodies can settle through each other. The ground shadow can also separate from a resting figure. Add soft contact shadows under the torso and simple separation between nearby resting bodies. Keep settled figures asleep unless their support moves.

*Battle · Siege 1 · Fallen raider · Staged* · `ragdoll.mjs:196`

## Further polish · 33–60

### 33. Vary the battlefield beyond the forest

The raised view reveals long flat planes and a mostly level tree band, even late in the campaign. Add a distant ridgeline, small rocky outcrops and a landmark for each compass direction. Restrict relief to the space beyond playable ground.

*World · Siege 440 · Royal citadel, looking out* · `valley.mjs:12`

### 34. Make the sunset light touch the village

The sky has luminous gold edges while the village’s shaded walls read as a single brown value. Add a narrow warm rim to sun-facing eaves and foliage, with cooler light in recesses. Retain clear silhouettes against the bright horizon.

*World · Siege 1 · Village at dusk* · `valley.mjs:251`

### 35. Unify close and distant trees

The near woods have faceted clumps of solid color while the far forest has finely cut branches. The change is conspicuous in overhead views. Use matching branch shapes, bark colors and seasonal shading across distance levels. Blend between the two styles over the outer stands.

*World · Siege 260 · Winter rooftops* · `valley.mjs:353`

### 36. Distinguish flakes from rain

Up close the snow has square points. Rain uses the same point renderer with a different size and speed. Give snow soft irregular edges and a slow tumbling drift. Use narrow translucent streaks and tiny surface rings for rain.

*World · Siege 260 · Snow at the ford* · `valley.mjs:289`

### 37. Make rain change the surfaces it hits

Rain adjusts the atmosphere and adds particles while roofs, roads and metal retain their dry response. Darken exposed wood, make wet slate catch the sky and add small highlights to road depressions. Leave sheltered ground beneath eaves matte.

*World · Siege 1 · Rain on the north road · Staged* · `materials.mjs:15`

### 38. Separate gatehouses from ordinary walls

The gate has the same straight parapet rhythm as its neighbors. From above, the entrance can disappear into the row. Raise a distinctive gate crown, recess the arch and hang paired pennants directly over the opening. Preserve a clear sightline along the road.

*Castle · Siege 440 · Inside the south gate · Staged* · `model-village.mjs:332`

### 39. Vary the lit windows

Nearly every lit pane is the same solid yellow. The hall’s stacked windows become a repeated grid of glowing rectangles. Use a small stable mix of lit, shuttered and dim rooms. Recess the glass and add a restrained wash of reflected light on the sill.

*Castle · Siege 260 · Winter rooftops* · `model-village.mjs:193`

### 40. Put motion into standards and mills

Pennants and mill sails are baked into static building meshes. The city looks still even in active weather. Separate those parts from the structure. Let different lengths of cloth respond to one shared wind and make a staffed mill turn slowly.

*Castle · Siege 440 · Royal citadel, looking in* · `model-village.mjs:39`

### 41. Identify workplaces from the roofline

Several economic buildings share the same pitched lodge roof. At planner scale a staffed building is mostly a number above a dark tile. Use a vented forge roof, open-sided timber shed, cloth stalls and a recognizable barracks yard. Check the map with all labels hidden.

*Castle · Siege 260 · Workers and food supply* · `model-village.mjs:586`

### 42. Let the town grow streets of its own

The original crossroads remain dominant even where new buildings have created busy side lanes. Blend narrow dirt paths from doorways to the nearest open street. Upgrade frequently used routes around the hall and market to irregular stone.

*Castle · Siege 440 · Rampart placement* · `valley.mjs:94`

### 43. Add signs of a working population

The town can report more than 160 inhabitants while the visible lanes contain almost exclusively guards. In planning, show a few workers at staffed sites, handcarts at markets and smoke over active workshops. During sieges, use closed shutters and abandoned loads.

*Castle · Siege 260 · Winter rooftops* · `view.mjs:98`

### 44. Make named veterans recognizable

The roster distinguishes many similarly named veterans with text and generic role symbols. Rank is hard to read on the person. Reuse a seeded portrait, a personal shield mark and earned stripes on both the roster and the corresponding soldier. Show a bandage while injured.

*People · Siege 440 · Company and guard posts* · `planning.mjs:164`

### 45. Make cloth, mail and leather respond differently

The soldier’s surcoat, gloves and armor share much of the same surface grain. Large clean color blocks dominate up close. Give cloth a soft weave, mail a fine directional highlight and leather dark seams. Limit fine detail at distance to avoid shimmer.

*People · Siege 1 · First raider at close range* · `materials.mjs:15`

### 46. Animate downtime on the walls

Idle defenders face a fixed direction with a small breathing motion. Ranks seen from inside the town look posed. Mix infrequent head turns, weight shifts and glances toward the active approach. Stagger timing by veteran so the line never moves in unison.

*People · Siege 440 · Royal citadel, looking in* · `model-company.mjs:490`

### 47. Show the hand completing the draw

The cord and arrow move back together with no drawing hand visible. The action loses weight near the camera. Bring a gloved second hand briefly into the lower edge during nocking and release. Match its fingers to the existing animation and keep the sightline clear.

*First person · Siege 1 · Full draw · Staged* · `models.mjs:323`

### 48. Make the draw and release feel elastic

The foreground model changes position during a draw, but its wooden silhouette stays rigid. Add a restrained bend to the animated model and a short, damped vibration after release. Keep the sight and game timing stable.

*First person · Siege 1 · Full draw · Staged* · `models.mjs:170`

### 49. Smooth the transition into melee

The model switches from the bow to a sword in a frame. The return is equally abrupt. Use a quick lowering motion, a crossing glove and a short recovery pose. Match contact to the existing action and preserve input responsiveness.

*First person · Siege 1 · First raider at close range* · `view.mjs:224`

### 50. Give sprinting a different visual rhythm

The hand sway receives one moving flag. Small steps and a full sprint produce nearly the same motion. Tie the arm’s cadence and carry height to travel speed. Give the landing a mild settling motion and allow reduced camera movement.

*First person · Siege 1 · Village at dusk* · `main.mjs:425`

### 51. Make impact marks follow the fall

The largest blood stain appears near the initial contact point. A moving ragdoll can settle a body length away from it. Keep a small initial mark and anchor the slow-growing pool to the final resting point. Respect the blood setting and any elevated surface.

*Battle · Siege 1 · Fallen raider · Staged* · `fx.mjs:332`

### 52. Draw smoke above the skyline

The dark part of each fire remains close to its flame. A player across the capital has little visible smoke to navigate by. Trail a thinning column above nearby roofs and carry it sideways with the same wind as flags. Scale its height with the severity of the fire.

*Battle · Siege 1 · Two cottages on fire · Staged* · `blaze.mjs:6`

### 53. Show the progress of firefighting

A decrease in flame size and a burst at the end carry much of the feedback as a guard douses a building. Animate a short stream from the bucket, localized steam and dark wet patches where the stream lands. Slow the smoke before the final puff.

*Battle · Siege 1 · Two cottages on fire · Staged* · `fx.mjs:417`

### 54. Show movement through the terrain

A running column leaves the snow as clean as the untouched field behind it. Stamp short-lived tracks in snow and damp soil, brief dust in dry weather and small splashes at the ford. Pool the effects across large waves.

*Battle · Siege 260 · Snow at the ford* · `fx.mjs:430`

### 55. Reduce noise from volleys

Passing arrows become bright, similar yellow slivers. Large volleys can compete with the small figures across the river. Shade projectiles using their material and reserve short glints for favorable light angles. Check that the nearest incoming movement remains legible.

*Battle · Siege 440 · Royal citadel, looking out* · `view.mjs:252`

### 56. Show the scale of an upgrade

The same card style carries rank 8 of 10 and rank 16 of 20. Current values and the effect of buying one rank are visually separated. Use compact progress ticks and show the affected stat’s current and next values next to the price. Visually distinguish mastered lines.

*Planner · Siege 260 · Warden upgrades* · `planning.mjs:196`

### 57. Keep the economic warning in sight

The winter ledger shows a food loss of 224, but the top bar shows only the stockpile. Scrolling through workers hides the change. Add a small signed seasonal delta under each resource and keep the ledger summary visible while scrolling. Pair shortage color with a warning symbol.

*Planner · Siege 260 · Workers and food supply* · `planning.mjs:149`

### 58. Move routine prompts off the road

The “E · Descend” box sits on the approach just below the reticle for as long as the player stays on the wall. Move the persistent hint beside the control strip and fade it after the first few seconds. Keep urgent warnings visually separate.

*Interface · Siege 440 · Royal citadel, looking out* · `hud.mjs:390`

### 59. Give the minimap room to show a siege

The round map has a wide empty field around a tiny inner fort. Close groups merge into a few dots on the walls. Use a larger central scale for streets and posts, with edge arrows for distant groups. Mark the active breach and the player’s facing with different shapes.

*Interface · Siege 260 · Snow at the ford* · `hud.mjs:226`

### 60. Show the passage of generations

The Chronicle presents hundreds of events in one scroll with small book headings. A change of warden looks much like another entry. Give each book an illustrated divider, a warden seal and a short year range. Add a thirteen-stop timeline with distinct marks for succession and council decisions.

*Interface · Siege 440 · House of Holt chronicle* · `main.mjs:200`
