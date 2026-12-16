# Greyhaven • 100 graphics improvements for a realistic browser game

**Art direction.** Keep the low sun, layered firs and the sight of soldiers coming through the woods. The nearest face breaks the illusion first. Rounded primitives, square eyes and a rigid mouth sit just below a surprisingly detailed helmet. Give that face a jaw, eyelids and light under the brow. Carry the same attention to planted boots and the way stone catches the sun.

**First production pass.** Pair G001, G002 and G007 with G091. Pair G021 and G028 with G097. Pair G041 and G051 with G093. Test in the village and from both sides of the royal gate. Keep every fallen soldier. Give G092 a separate test where the wall beneath a resting body falls away.

## What the browser drew

Measured with the local [field test](http://127.0.0.1:4181/Greyhaven-field-test.html) in the in-app browser. The camera is held in a replayed scene. Models and weather animate. The test omits live simulation, audio, transient combat events and input while timing. Its falling bodies are reconstructed. This is a repeatable rendering comparison, with the test page and its source modules served together.

| Scene | Preset | Attackers / guards / fallen | Calls | Submitted triangles |
| --- | --- | --- | ---: | ---: |
| Siege 1 · 17 s | Balanced | 4 / 0 / 0 | 42 | 327,598 |
| Siege 260 · 80 s | Balanced | 17 / 30 / 28 | 187 | 617,704 |
| Siege 440 · 240 s · outward | Balanced | 15 / 38 / 147 | 323 | 879,556 |
| Same moment · inward | Balanced | 15 / 38 / 147 | 592 | 1,129,849 |
| Same moment · inward | Low | 15 / 38 / 147 | 328 | 539,602 |

The 1280 × 720 viewport produced a 1600 × 900 render buffer on Balanced and 1024 × 576 on Low. Renderer counters include shadow passes and can count a surface more than once. Low changes resolution and shadows together. The 120-frame median was 4.2 ms for every view and the 95th percentile was 4.2–4.3 ms. That near-constant cadence makes these samples inconclusive for GPU headroom. They cannot establish a gameplay frame rate.

## What the models cost

I counted triangles through the geometry index or vertex buffers before culling. A raider uses 2,162 triangles, a guard 2,510 and a commander 2,310. The first-person bow view totals 13,618, including its separate animated pieces. A starter farm uses 3,444 versus 1,920 for the original hall. At the top tier the hall uses 8,687. Soldier geometry already shares six base uniforms. Preserve that sharing when adding variety.

## Acceptance standard

Proposed budgets, subject to hardware validation. Compare three runs on each target device with the same camera and graphics preset before and after a change. Use the median of the three 95th-percentile frame intervals. Reject a sustained regression beyond 5% even if average FPS looks good. Target 16.7 ms on the reference desktop and 33.3 ms on the lower-end laptop. If the base build misses those targets, first reclaim time in G091–G100. Check cold start, a live multi-fire wave, a 180-degree camera turn and repeated retries for stutters and memory growth.

The 100 proposals refine earlier visual feedback against the current build. The extended wooded approach, staggered first group, crows and marker fade are already present and should be preserved. Each recommendation names a cost control or a measurement. The effects themselves have yet to be implemented or benchmarked.

## Faces and bodies

### G001 · Rebuild the face around the skull

The visible head starts with a cone and rounded solids. The profile jumps from nose to chin. Sculpt a human cranium, brow ridge, orbital recess, cheekbones and a tapering mandible. Check profile and three-quarter views under side light.

**Rendering check** — Use a shared close head only above 60 projected head pixels. Bake the planes into the middle tier.

*First pass · model-company.mjs head*

### G002 · Replace rectangular eyes

Dark boxes and brow bars produce a fixed stare. Form lids around recessed eyes. Use an occluded upper lid and a short wet lower highlight. Cast the helmet’s shadow across the brow.

**Rendering check** — Bake lids and contact shading into the face atlas below conversation distance.

*First pass · model-company.mjs head*

### G003 · Give expressions an emotional range

The thin mouth bar stays rigid through exertion, pain and death. Model lip volume, jaw tension and a slack resting pose. Blend effort during sprinting and strain during a fall.

**Rendering check** — Limit two expression targets to the nearest four faces. Freeze the last pose on sleep.

*Next pass · model-company.mjs head / animateActor*

### G004 · Break the solid beard outline

A dark lump covers the chin with the same edge from every angle. Use shaped cheek hair, irregular growth along the jaw and a stubble mask extending into the neck.

**Rendering check** — Use opaque geometry and a shared texture. Test fine edges for shimmer with focus on.

*Next pass · model-company.mjs head*

### G005 · Make skin distinct from painted leather

Skin tone is effectively assigned by unit type. Small faces inherit the kit’s material response. Add warmer ear rims, weathered cheeks, cooler jaw shadows and subtler forehead sheen. Vary complexion independently of role.

**Rendering check** — Select a palette row by persistent ID. Pack roughness in an existing mask.

*Next pass · model-company.mjs head / materials.mjs finish*

### G006 · Fit the head inside its hood

The hood is a rounded shell and the outline can fuse with the face. Shape an asymmetric opening around temple and jaw. Recess the lining and add a fold pulled toward the throat.

**Rendering check** — Bake lining occlusion. Remove hidden hair and scalp surfaces from hooded variants.

*Next pass · model-company.mjs head*

### G007 · Give shoulders a human transition

The torso and upper arms read as separate rigid objects when arms rise. Shape the clavicle, deltoid and armpit as one continuous garment. Split shoulder weights between chest and upper arm.

**Rendering check** — Retain the current joints. Limit the extra weights to the shoulder seam.

*First pass · model-company.mjs shoulder / uniform*

### G008 · Put weight through the hips

The hip node starts empty and the coat conceals the leg junction. Wide strides separate the legs from the garment. Model a pelvis under a split tunic. Let the hem overlap each thigh and lift with the leading leg.

**Rendering check** — Use two weighted hem strips on the existing thigh bones and inspect crouched and fallen poses.

*Next pass · model-company.mjs torso / leg*

### G009 · Give hands real volume

Small hand shapes and rigid attachments obscure how a figure holds a bucket or banner. Give thumbs an opposing curve, differentiate palm and knuckle planes, and angle wrists with the task.

**Rendering check** — Share three fixed task poses. Skip individual finger bones at battlefield distances.

*Next pass · model-company.mjs elbow / bucket*

### G010 · Vary body proportions across a company

One body scale per kind produces identical outlines in a rank. Author lean, broad and older profiles with believable shoulder and waist differences. Preserve stature cues for leaders.

**Rendering check** — Reuse the same skeleton, bounds and gameplay height. Swap torso geometry from a bounded library.

*Next pass · model-company.mjs uniform / makeActor*

## Clothing and identity

### G011 · Make rival kingdoms legible in silhouette

The same crossed insignia and red family of coats travel across kingdoms. Give Veyr split hems, Avel a distinctive mantle and Norwick layered winter collars. Repeat each motif on its standard.

**Rendering check** — Use three shared trims and one heraldry atlas. Test at 35 metres in grayscale.

*First pass · model-company.mjs insignia / campaign.mjs books*

### G012 · Dress the three jobs differently

All hired defenders use makeActor with the guard kind. Their profession disappears in combat. Give fire wardens a pale rolled cloth and water satchel, rangers a short hood and the watch a quilted coat with shoulder plates.

**Rendering check** — Bake the pieces into three cached uniforms. Preserve the single main mesh per guard.

*First pass · view.mjs render / model-company.mjs uniform*

### G013 · Make an individual survive a camera cut

A name, trait and rank exist in the roster. The field model has no stable individual identity. Derive face, beard, mending and scarf from the same guard ID for the planner, battle and portrait.

**Rendering check** — Use a bounded palette and synchronized variant seed. Verify appearance after save and reload.

*Next pass · realm.mjs enlist / view.mjs sync*

### G014 · Show campaigns on a veteran’s coat

A rank-one recruit and rank-ten veteran wear the same clean uniform. Add earlier repairs under later badges, a faded hem and a small service mark at promotion.

**Rendering check** — Drive a packed wear mask from served and rank. Update only at muster.

*Next pass · realm.mjs settle / model-company.mjs torso*

### G015 · Make wounds visible without a floating icon

The field model presents an injured veteran as fully fit. Give a recovering soldier a cloth dressing at a consistent site and ease the resting pose on that side.

**Rendering check** — Swap a single color region and reuse a rest pose. Remove on recovery and honor reduced-gore settings.

*Next pass · battle.mjs createBattle / model-company.mjs uniform*

### G016 · Give each commander a recognizable entrance

All thirteen named commanders use the same chief silhouette. Pair a portrait motif with one distinctive field feature for each commander, such as a weathered ceremonial cloak or a high collar.

**Rendering check** — Compose thirteen looks from a shared kit. Load only the current book’s crest.

*Next pass · campaign.mjs books / model-company.mjs makeActor*

### G017 · Replace painted-on mail

Dark shading at the neck and sleeves does little to distinguish linked metal from cloth. Use a small directional weave normal and a soft metallic glint that rolls around curved surfaces.

**Rendering check** — Blend out fine normals by mip level. Never model individual links.

*Next pass · materials.mjs finish / model-company.mjs torso*

### G018 · Make cloth obey its seams

Broad colored coat panels stay evenly smooth across joints. Paint seams, stitches and folds radiating from belt pressure, elbow flexion and shoulder ties.

**Rendering check** — Pack fabric normals into the outfit sheet. Use the same material for every cloth color.

*Next pass · model-company.mjs torso / materials.mjs finish*

### G019 · Fit armor over padding

Metal borders meet skin and cloth with a narrow color change. Add compressed lining, straps that disappear behind plates and a shaded underside along the rim.

**Rendering check** — Reallocate hidden metal faces to the exposed rims on the near mesh.

*Polish · model-company.mjs shoulder / leg*

### G020 · Let travel change clothing

A raider crossing water into mud stays as clean and dry as a distant recruit. Darken lower cloth on crossing and add splashes at the boot line. Let mud survive the transition to a ragdoll.

**Rendering check** — Accumulate one wetness and one dirt value per actor. Blend masks in the existing shader.

*Polish · view.mjs render / valley.mjs ford*

## Locomotion and acting

### G021 · Plant feet for the actual speed

Two time-based gaits cover the full speed range. Slowdowns and upgrades can leave boots skating. Advance stride phase by distance traveled, hold the planted foot briefly and shorten the last stride as the soldier stops.

**Rendering check** — Keep a scalar per actor. Run contact correction only on the nearest visible legs.

*First pass · model-company.mjs animateActor / battle.mjs walkTo*

### G022 · Follow the slope out of the hollow

The root follows ground height but feet use the same flat stride on the climb. Sample the surface under the leading and trailing foot. Compress the uphill knee, lean into the climb and settle at the crest.

**Rendering check** — Use the analytic terrain function for the two contacts. Avoid mesh raycasts per foot.

*First pass · frontier.mjs groundHeight / model-company.mjs animateActor*

### G023 · Put an actual ankle in the gait

Thigh and knee rotations carry the lower leg and boot as a unit. Add heel strike, ankle flexion and toe roll through push-off. Test a slow walk in profile.

**Rendering check** — Give the near rig one ankle per leg. Keep a compatible lower-leg transform for physics.

*First pass · model-company.mjs leg / ragdoll.mjs limb*

### G024 · Slow a body into a turn

A new waypoint can instantly change facing while the stride continues forward. Turn the head first, then shoulders, hips and planted foot. Blend the shortest angular arc through the wrap point.

**Rendering check** — Smooth the presentation only and cap per-frame rotation. Keep navigation authoritative.

*Next pass · battle.mjs walkTo / view.mjs render*

### G025 · Give a halt a settling step

The moving flag cuts straight to idle. Blend to a short braking step with a lowered center of gravity and a recovery breath.

**Rendering check** — Use a short normalized transition. Bypass it on fatal impact.

*Next pass · model-company.mjs animateActor*

### G026 · Break repeated marching phases

Seven time offsets recur across very large formations. Use stable, independent stride length, arm swing and gait phase variation. Let heavy figures carry momentum for longer.

**Rendering check** — Hash identity at creation. Preserve root speed and distance-based foot timing.

*Next pass · view.mjs render / model-company.mjs animateActor*

### G027 · Let sentries look out over the field

Idle breathing is periodic. Guards appear to stare straight through nearby events. Alternate watch sectors, shifts of weight and brief glances toward a nearby shout or fire.

**Rendering check** — Choose a gaze target twice per second from existing tasks. Update the neck only in the near group.

*Polish · model-company.mjs animateActor / battle.mjs defend*

### G028 · Give a close encounter a readable beat

One sinusoidal swing supplies most of the action. Contact can occur when the model still looks at rest. Stage anticipation, commitment and recovery. Align the contact pose, game event and sound on the same frame.

**Rendering check** — Bake short pose curves onto existing joints. Compare recorded event time with displayed contact.

*First pass · model-company.mjs animateActor / battle.mjs invade*

### G029 · Blend a job change through the hands

The guard’s equipment can shrink almost instantly as the action changes. Use a short reach to the belt and a handoff pose. Switch the visible accessory when the hand covers the join.

**Rendering check** — Keep the present skeleton and attachment count. Test an interrupted dousing action.

*Next pass · model-company.mjs animateActor*

### G030 · Show impact direction in the body

A fixed oscillation displaces the whole soldier after a hit. Distribute the reaction through spine and shoulder relative to contact height and incoming direction. Let planted feet resist.

**Rendering check** — Apply a short additive pose to three joints. Pass the current pose straight to physics.

*Next pass · view.mjs render / ragdoll.mjs create*

## First-person presence

### G031 · Frame the castle from the parapet

The opening camera sits right on the leading platform. Siege 440 can start with very little stone in the frame. Select a valid starting spot a half-step back. Frame an edge of the parapet and a neighboring defender beside the forward view.

**Rendering check** — Reuse existing cover and test the four gate orientations. Keep the center third clear.

*First pass · battle.mjs lookout / view.mjs render*

### G032 · Sculpt a believable gloved hand

The close hand is assembled from rounded primitives. Fingers read as parallel padded tubes. Rebuild the silhouette around palm bones, opposing thumb, finger arcs and asymmetrical knuckle heights. Add creases where the palm closes.

**Rendering check** — Keep total first-person geometry within the current 13,618-triangle bow-view budget by removing hidden surfaces.

*First pass · models.mjs grip*

### G033 · Build a continuous wrist

The glove cuff and forearm meet in stacked hard bands. Model a tapered forearm, soft sleeve bunching under the cuff and a visible inner lining when it rotates.

**Rendering check** — Bake seam depth and remove overlapping inner cylinders. Review at both fields of view.

*Next pass · models.mjs bracer*

### G034 · Complete the off-hand gesture

The moving foreground pieces imply a reload, but the second hand is largely missing from the action. Have the other gloved hand enter at the bottom of frame, make contact and withdraw on a continuous arc. Preserve the central sightline.

**Rendering check** — Use a close-only mesh and a short keyed path. Hide it when below frame, including in shadows.

*First pass · models.mjs animateBow*

### G035 · Clear the center during focus

The foreground grows with a changing camera angle and the hand and feathers can crowd a distant silhouette. Author distinct focused and relaxed framing with a protected central region. Check widescreen and square desktop windows.

**Rendering check** — Use one transform blend on the existing camera child. Avoid a second full scene pass.

*First pass · view.mjs render / models.mjs animateBow*

### G036 · Give release a physical recovery

Foreground movement is driven by hold and reload curves. The return lacks a distinct, rapidly decaying rebound. Blend a small recoil through wrist and sleeve, then ease to rest with a second, smaller movement.

**Rendering check** — Evaluate a damped curve from elapsed time. Keep the world camera steady and support reduced motion.

*Next pass · models.mjs animateBow*

### G037 · Show the transition into close combat

The view switches between two models in a frame. Lower the outgoing arm, bring the next pose up from below and match the wrist path on recovery.

**Rendering check** — Occlude the swap beneath the frame. Render one detailed foreground set per frame.

*Next pass · view.mjs render / models.mjs makeSword*

### G038 · Let running feel different from walking

The moving input is a boolean even when the player is sprinting, blocked or airborne. Drive hand motion from actual horizontal velocity. Lengthen the stride at speed, lower the arm in a sprint and damp it at rest.

**Rendering check** — Reuse two successive positions. Keep optional camera motion independent from aiming.

*Next pass · main.mjs renderBattle / view.mjs render*

### G039 · Land with weight

The camera follows the exact vertical player position until ground contact. Add a short leg-compression cue in the hands and a subtle camera settle scaled by landing speed. Keep a zero-bob option.

**Rendering check** — Use a scalar spring and an impact threshold to avoid noise on stairs.

*Polish · battle.mjs walk / view.mjs render*

### G040 · Let each warden inherit visible wear

The same polished foreground kit appears in the first village and the royal capital. Start with plain hide. Introduce stamped repairs, a family seam and a successor’s initials as the house advances.

**Rendering check** — Use equipment masks from the current book and tier. Cache a single atlas variant at load time.

*Next pass · models.mjs makeBow / campaign.mjs siegeFor*

## Fortress architecture

### G041 · Give the capital a broad silhouette

The great hall reaches upward in a narrow stack. From inside the royal gate it reads like another watchtower. Use a stepped base, side rooflets, a recessed upper hall and one dominant crown. Keep the recognizably broad profile from all four gates.

**Rendering check** — Work within the plot and reuse the existing 8,687 triangles at tier eight. Test at thumbnail size.

*First pass · model-village.mjs hall*

### G042 · Replace hard rectangular stone edges

The nearby skyline is built from many perfectly sharp corners. Light has little space to catch stone edges. Bevel high-contrast parapet lips and door reveals. Introduce broad, shallow wear where hands and carts would touch.

**Rendering check** — Keep bevels on near silhouettes. Use weighted normals on secondary edges.

*First pass · model-village.mjs masonry / model-mesh.mjs box*

### G043 · Give the wall a load-bearing base

High stone panels meet grass on a straight line with little transition. Add a battered foot, rough foundation course and occasional drainage openings. Step piers down to the soil.

**Rendering check** — Share one base strip per tier. Clip it to the existing walk and plot boundaries.

*Next pass · model-village.mjs fort*

### G044 · Join adjacent ramparts

Repeated four-metre pieces expose regular vertical seams and identical end treatments. Use neighbor data for continuous coping, returns at open ends and stepped transitions between unequal heights.

**Rendering check** — Prebuild end and join variants. Refresh only changed tiles and their neighbors.

*Next pass · model-village.mjs fort / view.mjs sync*

### G045 · Make tower corners carry mass

The higher towers still read as upright boxes surrounded by trim. Give major corners octagonal returns, projecting upper stages and shadowed support stones below the top.

**Rendering check** — Spend faces on the sky outline. Bake recesses that disappear from the ground.

*Next pass · model-village.mjs fort*

### G046 · Make the gate visually passable

A friendly character can pass through closed-looking wooden panels. Recess the passage, open the leaves for friendly crossings and show the gate’s locked state to the player from inside.

**Rendering check** — Animate two shared pivots near an actor. Keep solid-state collision and visible state synchronized.

*First pass · model-village.mjs fort / battle.mjs obstruction*

### G047 · Distinguish the main entrance at a distance

Gatehouses share the height rhythm and square trim of surrounding sections. Frame the gateway with a paired roofline and a specific civic banner over a deeper arch.

**Rendering check** — Use one recognizable cached cap. Verify the gate reads at planner scale without labels.

*Next pass · model-village.mjs fort / banner*

### G048 · Make a climb part of the building

An interaction prompt marks the wall but the route up is hard to see. Provide ladder recesses, small landings or a stair door on the defended side. Match their location to legal landing positions.

**Rendering check** — Add geometry only where a valid ascent exists. Use a painted recess at distance.

*Next pass · battle.mjs interact / model-village.mjs fort*

### G049 · Show the change from timber to stone

Straight rows of identical timber ends make early walls resemble a fence kit. Vary timber diameter, knots and cut height, and keep a repaired timber section visible when the first stone courses arrive.

**Rendering check** — Use deterministic variation per module and preserve the continuous deck height.

*Next pass · model-village.mjs fort*

### G050 · Let heraldry move in the wind

Standards and pennants are baked into the rigid building mesh. Pin the top and attachment edge. Give cloth a traveling wave, loose tail and occasional furl around a shared wind direction.

**Rendering check** — Store free-edge weight in a vertex channel. Avoid per-flag solvers and additional draws.

*Polish · model-village.mjs banner / materials.mjs finish*

## A lived-in town

### G051 · Prevent roofs from merging across plots

Large upgraded roofs and accessories can intersect on neighboring tiles. Create a footprint envelope for each rotation. Trim overhangs beside tall neighbors and cut shared ridges at party walls.

**Rendering check** — Check all rotated neighbor pairs at build time. Use cached edge variants.

*First pass · model-village.mjs roof and lodge*

### G052 · Give thatch and slate different edges

Color carries much of the difference between early and late roofing. Use uneven bundled eaves, a softened thatch ridge and sharply layered slate at higher tiers.

**Rendering check** — Use coarse silhouette strips and a normal atlas. Reserve individual tiles for broken edges.

*Next pass · model-village.mjs roof*

### G053 · Sink windows into the wall

Bright flat panes sit close to the exterior face with little apparent depth. Use recessed glazing, thick reveals and a dark interior behind the frame. Add pane-to-pane variation.

**Rendering check** — Use one reusable interior texture with shallow parallax only within a few metres.

*Next pass · model-village.mjs windowPane*

### G054 · Vary household light

Similar amber windows repeat across occupied, empty and damaged buildings. Choose shutters, candle strength and a lit-room pattern from occupancy and damage. Let light die on destruction.

**Rendering check** — Set emissive masks at state changes. Add no individual window lights.

*Polish · model-village.mjs windowPane / view.mjs sync*

### G055 · Make workshops identifiable from above

The lodge shape dominates several working buildings. Staff labels do most of the explanation. Give the forge a hooded vent, lumber yard a cut-log lean-to and barracks an open muster canopy.

**Rendering check** — Trade decorative roof trim for these signatures. Confirm all three at minimum planner zoom.

*Next pass · model-village.mjs workshop and lodge*

### G056 · Let farm plots tell the season

A tier-one crop field costs 3,444 triangles yet looks similar in snow and harvest weather. Use tall ripe heads, sheared stubble and patches of frozen soil based on seasonal state.

**Rendering check** — Instance short rows and use a single cutout patch at distance. Beat the current triangle count.

*Polish · model-village.mjs plot*

### G057 · Turn the mill when it has workers

The mill sails stay fixed regardless of labor or weather. Separate the axle and sails, turn smoothly under wind and coast to rest when the site loses its workers.

**Rendering check** — Use one shared rotor mesh and a common time uniform with per-instance phase.

*Next pass · model-village.mjs windmill / realm.mjs maxStaff*

### G058 · Let the streets follow the town

Only the original crossroads show heavy traffic. Added neighborhoods remain in meadow grass. Connect usable entrances to nearby streets and wear the busiest routes into ruts, steps or cobbles as the city grows.

**Rendering check** — Cache a low-resolution road mask when plots change. Sample it in the ground shader.

*Next pass · valley.mjs grassland / planning.mjs commit*

### G059 · Put households outside the doors

The first two homes have very similar silhouettes and few clues about their owners. Give one split logs, washing and a basket, the other a cooper’s bench and fresh shavings. Preserve the door approach.

**Rendering check** — Select small prop sets by plot ID and instance repeated objects within the district.

*Polish · model-village.mjs makeBuilding*

### G060 · Show the workforce leaving for shelter

Population and labor are counted, yet the working streets contain little civilian movement. In planning, show workers on short routes to staffed sites. When the horn sounds, let the nearest figures disappear through doors.

**Rendering check** — Cap the view at twelve low-detail residents. Stop updates once sheltered. Keep all combat simulation unchanged.

*Polish · view.mjs sync / planning.mjs redraw*

## Valley and water

### G061 · Carry the road through the ford

The road meets an opaque blue strip with stones on top. It can look like the path stops. Expose a gravel bed in the shallows. Gradually soften the dirt edge below the water and pick up the same tracks on the far bank.

**Rendering check** — Use a painted depth ramp with the existing river coordinates. Skip a separate refraction render.

*First pass · valley.mjs ford*

### G062 · Make water catch the sky

Opaque triangles and fixed flecks cannot respond to the camera or sunset. Use a moving surface normal, stronger reflection at grazing angles and the existing sky colors. Preserve a calm center channel.

**Rendering check** — Sample the panorama or a small prefiltered lookup. Keep the river a single draw.

*Next pass · valley.mjs ford and valley*

### G063 · Break up the parallel banks

Evenly spaced stones trace two smooth lines along the water. Alternate exposed roots, eroded mud cuts, gravel bars and small pockets of reeds. Keep an unmistakable shallow crossing.

**Rendering check** — Generate short deterministic bank clusters once. Instance the rocks and reed clumps.

*Next pass · valley.mjs bend and ford*

### G064 · Disturb the surface at crossings

Soldiers wade over the ford with no local change to the surface. Add brief toe splashes and downstream rings aligned with the contact foot. Include a quieter version for walking.

**Rendering check** — Pool ripple decals and merge adjacent disturbances in packed ranks. Cull far-side droplets.

*Next pass · valley.mjs ford / fx.mjs Effects*

### G065 · Give the old road wheel ruts

The central path is a soft continuous brown band through most of the first view. Vary width near the homes and add two worn tracks, stones pushed to the verge and shallow prints in mud.

**Rendering check** — Use a tiled mask blended by distance to the road center. Fade detail at grazing distance.

*Next pass · valley.mjs grassland*

### G066 · Replace pointed grass triangles near the camera

Straight opaque blades read as torn triangles at the river and during a close fall. Use tapered curved tufts, seed heads and species grouped by wetness. Keep low plants on trampled ground.

**Rendering check** — Spend the current grass vertex budget near the camera. Blend to the meadow texture before long range.

*First pass · valley.mjs grassland*

### G067 · Move vegetation in coherent gusts

The new crows react to the march but surrounding grass and tree tips remain rigid. Pass one low-frequency wind field through grass, outer fir tips and the edges of broadleaf clusters. Pin roots to the soil.

**Rendering check** — Use a vertex offset with baked stiffness. Freeze distant trees on Low.

*Next pass · valley.mjs grassland and timberline*

### G068 · Blend the two forest styles

The outer trees have photographic needle clusters while the inner grove uses stacked cones and faceted solid crowns. Give the close branches irregular silhouettes, darker interiors and matching rim colors. Transition to crossed cards beyond the clearing.

**Rendering check** — Share a small foliage atlas and stagger transitions by tree ID. Verify no new pop on the three trails.

*Next pass · valley.mjs timberline and woodland*

### G069 · Turn the low green lumps into undergrowth

From the river, the low bushes beside the new trunks resemble paired green rocks. Keep the dark center but add broken leafy tips, ferns at the roots and occasional dead branches below the canopy.

**Rendering check** — Reuse the opaque core and two masked fronds per near cluster. Leave the existing approach curves clear.

*Polish · valley.mjs timberline*

### G070 · Give the four approaches landmarks

The same fir canopy and distant panorama make the compass do most of the navigation. Compose a quarry scar to the east, a distant ferry mast to the west, a northern bluff and a southern orchard ridge.

**Rendering check** — Use four low-detail skyline pieces outside the pursuit area. Verify orientation without the compass.

*Next pass · valley.mjs valley / frontier.mjs treeLine*

## Light, weather and materials

### G071 · Unify the sun and the shadows

The painted sun and fixed directional light are authored separately. The sky promises stronger backlighting than the village receives. Calibrate sun bearing, elevation and warmth to the painted disk. Check the side of each cottage facing the sun and the long shadows across the road.

**Rendering check** — Keep the existing key light. Save four tested weather presets for the same view.

*First pass · valley.mjs valley*

### G072 · Anchor buildings on Low

With shadow maps disabled, architecture loses contact with otherwise detailed ground. Add soft foundation occlusion beneath plinths, eaves and lower courses. Darken only the ground actually occupied by each footprint.

**Rendering check** — Pack footprint occlusion into the cached town mask. Avoid full-screen ambient occlusion on Low.

*First pass · view.mjs resize and sync / valley.mjs grassland*

### G073 · Preserve close shadow detail

A single large shadow region covers both close scenery and distant walls. The player often sees coarse shadows up close. Fit and stabilize the near region to the active viewpoint, with baked distant shading beyond the high-detail range.

**Rendering check** — Start with the same 2,048-square map. Snap to texels and inspect shimmer while panning.

*Next pass · valley.mjs sun / view.mjs resize*

### G074 · Make stone, hide and iron reflect differently

The material cache mainly distinguishes village, soldier and foreground. Small bright edges can look lacquered across all three. Give each surface a physically plausible range of roughness, specular response and edge wear. Calibrate against the same cloudy sky.

**Rendering check** — Use a packed material mask and one shared shader per asset family. Compare a rotating sample under neutral light.

*First pass · materials.mjs finish*

### G075 · Hide obvious masonry tiling

Mirrored atlas coordinates can repeat the same block stain across a long curtain wall. Use staggered courses, broad damp variation at wall bases and occasional pale repair stone. Maintain scale through joins.

**Rendering check** — Vary UV origin by section and use one low-frequency macro mask. Keep neighboring mortar courses aligned.

*Next pass · materials.mjs finish / model-village.mjs masonry*

### G076 · Bring winter onto the rooftops

Siege 260 coats the ground while upper-facing stone and roof sections stay dry. Accumulate snow on ledges, shingles and parapets using slope and exposure. Leave warm chimneys and walked areas clear.

**Rendering check** — Bake a cavity mask and reuse the weather uniform. Use a color-only fallback on Low.

*First pass · valley.mjs snow / materials.mjs finish*

### G077 · Separate rain from falling snow

The precipitation field uses points of two sizes moving at different speeds. Give rain thin wind-slanted streaks and snow flakes that drift at different depths. Shelter the player under solid roofs.

**Rendering check** — Share a particle buffer. Cut the count first on Low, keeping distinct shapes and velocities.

*Next pass · valley.mjs particles*

### G078 · Make surfaces hold rain

Rain darkens the sky while paths and roofs stay dry. Pool water in ruts, add streaks below eaves and sharpen grazing highlights on wet stone. Keep covered walls dry.

**Rendering check** — Apply exposure and wetness masks in the material pass. Use sky tint for puddles without live mirrors.

*Next pass · materials.mjs finish / valley.mjs grassland*

### G079 · Let mist pool at the river

The global fog density flattens the entire depth range in mist. Keep nearby silhouettes readable. Add cooler low mist along water and lift the veil above the parapets.

**Rendering check** — Compute height fog in existing shaders. Avoid a volumetric ray march and cap opacity across occupied trails.

*Next pass · valley.mjs weather and ford*

### G080 · Give the centuries a changing sky

Clear sieges repeat the sunset even when the text moves from dawn to midwinter. Select dawn, steel noon and dusk variants using story cues. Match cloud opacity, ambient light and sun direction to each.

**Rendering check** — Grade the existing sky with small lookup tables. Load one panorama at a time.

*Polish · campaign.mjs siegeFor / valley.mjs sky*

## Fire, destruction and fallen soldiers

### G081 · Replace compressed ruins

A destroyed structure is scaled to nine percent height, flattening intact windows and roofs. Swap to a broken silhouette with a surviving corner, charred timbers and a low, visibly traversable debris field.

**Rendering check** — Use one ruin per structural family with a stable rotation. Remove intact geometry from the pass.

*First pass · view.mjs sync and render*

### G082 · Show progressive structural damage

A building’s health bar changes while most of the material remains pristine until collapse. At major damage thresholds remove plaster, reveal an inner wall layer and break the roofline near the damaged side.

**Rendering check** — Switch prebuilt states only at thresholds. Reuse the same footprint and navigation until the actual breach.

*Next pass · view.mjs render / model-village.mjs makeBuilding*

### G083 · Give collapse a direction

A debris burst at a common height cannot explain a twenty-foot tower coming down. Drop roof, supports and outer wall in sequence. Bias rubble toward the failing side and finish on the permanent ruin.

**Rendering check** — Animate a few authored rigid pieces, pool loose fragments and settle into one static mesh.

*Next pass · fx.mjs event / view.mjs render*

### G084 · Attach fire to the material that burns

Six plumes in a ring surround every burning building, including stone structures. Author sockets at eaves, shutters, stored goods and wooden floors. Let heat move from one point to the next.

**Rendering check** — Batch plume cards with instance data. Use one crown at long range and cap overlapping transparent area.

*First pass · blaze.mjs fire and burn*

### G085 · Make the spread between buildings visible

Heat is accumulated between adjacent plots without a clear visual connection. Carry a short stream of sparks toward the actual threatened eave, then show smoke there before ignition. Quiet it if the roof cools.

**Rendering check** — Emit from the hottest links only using the existing effect pool. Never signal a blocked transfer.

*Next pass · battle.mjs fires / fx.mjs blaze*

### G086 · Light the correct street during a fire

A single light follows the first visible fire or torch in array order. It may leave the closest fire dark. Select the most relevant nearby source with hysteresis. Bake an orange flicker and soot at every other active socket.

**Rendering check** — Reuse one shadowless point light. Crossfade its contribution to avoid switching flashes.

*Next pass · view.mjs fireLight*

### G087 · Carry smoke above the skyline

Most smoke shares the same short region as the bright flame. Build a darker initial plume and a softer downwind cap that rises beyond roof height. Let steam take over after water lands.

**Rendering check** — Pool a few low-opacity cards per burning district. Reduce overlapping fill before reducing flame cues.

*Next pass · blaze.mjs plume / fx.mjs puff*

### G088 · Show the water actually landing

Dousing animates a bucket and later emits a puff. The space between crew and roof can appear empty. On the pour phase, trace a short water sheet to the active fire. Leave a dark wet patch that shrinks as heat returns.

**Rendering check** — Use one recycled ribbon per nearby responder and an existing wetness value. Cull splashes first.

*First pass · model-company.mjs animateActor / battle.mjs defend / fx.mjs*

### G089 · Make a fallen group settle together

Ragdolls collide with ground and buildings, but separate bodies can occupy one another. Give nearby active torsos soft separation and settle limbs against the top of an existing body. Add a soft contact shadow under the torso.

**Rendering check** — Use a small spatial grid with capped contacts, preserve sleeping poses and wake on support loss. Retain every body.

*First pass · ragdoll.mjs solveContact and update*

### G090 · Tie stains to the final resting pose

Impact splashes can remain visually separate from the figure that slides down the road. Keep initial impact flecks and add a darker contact mark only after settling. Respect stone, snow and moving support surfaces.

**Rendering check** — Use the existing stain pool, one final mark per eligible fall and no marks when blood is disabled.

*Next pass · fx.mjs splash and strike / ragdoll.mjs update*

## Detail at battle scale

### G091 · Reserve close detail for large faces

A raider uses 2,162 triangles even when only a few pixels high. Increasing every head would tax all 181 attackers in the royal trial. Create near, middle and distant meshes by projected size. Preserve the crest and shoulder outline when reducing the rest.

**Rendering check** — Start near 600 triangles for small distant figures and overlap thresholds to prevent flicker. Inspect the forest march in focus.

*First pass · model-company.mjs makeActor / view.mjs render*

### G092 · Keep every fallen soldier at a lower cost

The citadel sample contains 147 fallen models. Sleeping physics still leaves many separate skinned meshes in the scene. Bake settled poses into static local groups by district. Keep a reversible handle per soldier for moving supports.

**Rendering check** — Rebuild only changed groups outside the main frame. Count bodies before and after a support breaks.

*First pass · ragdoll.mjs update / view.mjs render*

### G093 · Reduce repeated wall submissions

Every cached building clone still becomes a separate object. The inward citadel view issued 592 calls with shadows. Instance matching wall and tower sections by district, tier and material. Reserve a movable preview for construction.

**Rendering check** — Track calls, culling and update cost together. Avoid one enormous batch that draws the entire city behind the camera.

*First pass · view.mjs sync / model-village.mjs makeBuilding*

### G094 · Give distant castles cheaper shadows

The inward Low measurement removed 264 calls versus Balanced. Intricate modeling is expensive when repeated in the shadow pass. Cast distant building shadows with simplified solid roof and wall shapes. Use actual moving silhouettes near the player.

**Rendering check** — Check both passes separately and keep the same sun direction. Verify doors and openings still transmit light.

*First pass · view.mjs resize / model-mesh.mjs build*

### G095 · Stop drawing hidden acres of meadow

One terrain grid plus broadly batched grass and forest contribute work even in narrow views. The ground grid alone has 73,728 triangles. Partition the valley into cullable patches with coarser distant ground. Preserve the shared crest heights on seams.

**Rendering check** — Benchmark patch counts at the gate and in town. Reject distant cracks and any frame that exposes a spawn.

*First pass · valley.mjs grassland and timberline*

### G096 · Avoid rebuilding the town for a text update

Refreshing a planner tab triggers a scene sync including replacement guard rigs and grid geometry. Keep stable plot and guard IDs. Update only changed models, uniforms and overlay labels.

**Rendering check** — Count allocations while changing taxes repeatedly. The number of live skeletons and buffers must stay flat.

*Next pass · planning.mjs refresh / view.mjs sync*

### G097 · Keep moving crowds smooth on turns

Every living actor is posed each render even when well outside the view. Update distant poses at a lower cadence and interpolate them. Recover a full current pose before a fatal handoff or sudden camera turn.

**Rendering check** — Keep the simulation clock independent. Compare rapid turns and off-screen falls against the normal animation path.

*Next pass · view.mjs render / model-company.mjs animateActor*

### G098 · Keep arrow flights readable during volleys

Every airborne shot owns a separate mesh and distant shafts can alias into bright specks. Instance the shafts. Give close ones a readable profile and fade the brightest glints at distance while preserving incoming cues.

**Rendering check** — Use one active instance range and compare call counts in the 260 snow scene. Keep impact events unchanged.

*Next pass · view.mjs shots / fx.mjs event*

### G099 · Prevent the first fire from hitching

Flame meshes and their custom materials first appear when something burns. A shader compile at that moment can interrupt motion. Warm a representative flame, uniform, ruin and wet surface in the background during the briefing. Retain a low-cost fallback until ready.

**Rendering check** — Compare cold-start and second-ignition frame traces. Do not delay the Start button on a slow device.

*Next pass · blaze.mjs plume / view.mjs render*

### G100 · Protect frame pacing while preserving the view

The three presets mainly adjust pixel ratio and shadows. Expensive transparency and distant detail can still dominate a busy siege. Add an opt-in adaptive budget for distant foliage, effect density and world resolution. Keep HUD text, nearby faces, timing and body persistence stable.

**Rendering check** — Use sustained frame-time windows and slow recovery. Compare repeated runs and check for visible oscillation while turning.

*First pass · view.mjs resize / main.mjs frame*
