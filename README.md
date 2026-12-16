# Greyhaven • The Long Siege

An original single-player, first-person medieval defense RPG for desktop browsers. A family of wardens holds the same river crossing from 1110 to 1369.

## Play

Open [Greyhaven.html](Greyhaven.html) in a recent desktop browser with WebGL and hardware acceleration. This edition includes the art, fonts, game code and Three.js. It does not need a network connection.

For the development version, run `node server.mjs` from this directory and open [the local game](http://127.0.0.1:4181/). Use the same browser and address to resume your existing campaign. The server only listens on the local machine. Edit the source modules and run `node package-game.mjs` to regenerate the single-file edition.

**Saves are local.** The online address, an offline file, and different browsers may have separate storage. Before moving, choose **Settings → Campaign saves → Export current save** on the main menu, then **Import a save** at the destination. Back up the file periodically. The game saves between sieges and after planning decisions. Reloading in combat returns to the pre-siege plan.

Choose **Begin Campaign** to start alone in the unwalled hamlet. Choose **Skirmish** to try the starting village, the winter fortress, or the royal citadel. Skirmishes leave the campaign unchanged.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Look around. In browsers without pointer lock, drag or use the arrow keys. |
| Left mouse | Hold to draw, release to shoot. Tap for a quick shot. |
| Right mouse | Focus in battle. In town, drag to pan or click to cancel placement. |
| W A S D, Shift, Space | Move, sprint, jump |
| F | Melee |
| E | Climb or descend a defense. Hold near a fire to extinguish it. |
| 1, 2, 3 | Independent judgment, guard posts, prioritize fires |
| Q | Rally the garrison to your position or release the rally |
| Enter | Advance a quiet interval when the prompt appears |
| P or Escape | Pause battle |
| Mouse wheel, R | Zoom the planning map, rotate the placement tool |

The field manual covers the city systems. Click buildings to manage, move, repair or upgrade them. Drag a rampart line or use **Enclose town** to put up a perimeter. The flame icon shows neighboring plots at risk and well coverage. Assign each recruit a post. Check **Ledger** for staffing, trade, taxation, growth, projected income and morale before the next attack.

The victory condition is to defeat every attacker while keeping the great hall and the warden alive. A lost battle changes nothing in the settlement. Victory preserves damage, wounds and deaths. Fallen veterans may recover or die, and soldiers retire after 60 sieges. Titles, training and building improvements pass to succeeding wardens.

Watch for crows rising above the firs as each stage begins. Attackers start in a hollow 42 metres behind the tree line and follow winding trails through the forest. In the first siege the lead group reaches the clearing about 15–18 seconds in. You can spot them between trunks before their markers fade in. The whole forest moves outward as Greyhaven expands.

## Campaign and presentation

- 520 separately authored story entries in 13 books, 104 petitions with two possible outcomes each and 13 rival commanders. The opening has two stages. Later sieges use three stages with deterministic attack schedules and generated tactical reports.
- Four resources, 13 structure types including the hall, eight settlement tiers, six trade routes and 22 upgrade lines with 217 ranks. The town occupies one expanding grid, up to 21 by 21 plots.
- Three.js renders original stylized 3D models, a painted sky, textured terrain and weather. Fallen attackers and guards collapse under gravity and stay where they land until the battle ends. Bodies collide with terrain and buildings, and resume falling if a supporting structure collapses. Bodies can intersect one another. Clothing and gear may clip. Disable blood in Settings if desired.
- Procedural instrumental music and battle sounds start after interaction. Use the low graphics setting to reduce resolution and turn off shadows on slower machines.
- The built-in image generation tool produced the [title artwork](assets/greyhaven.png), [panoramic sky](assets/sunset.png), [ground and masonry textures](assets/surfaces.png) and [distant fir textures](assets/firs.png). [Prompts and asset notes](assets/ART.md) are included.

## Design research

No mechanic has unanimous approval. The design favors features with recurring praise, while preserving the depth of a persistent settlement.

- [PC Gamer’s Cataclismo review](https://www.pcgamer.com/games/strategy/cataclismo-review/) discusses expressive wall layouts, reusable construction plans and fast repairs. Greyhaven offers drag building, a perimeter blueprint, repair all and undo.
- [A Thronefall player review](https://steamcommunity.com/id/joevplan/recommended/2239150) describes the choice between income and immediate defense and the cost of repeatedly placing troops. Greyhaven saves posts and lets guards react to danger.
- [PC Gamer’s The Last Spell feature](https://www.pcgamer.com/turn-based-strategy-meets-tower-defence-as-you-fight-to-destroy-magic-forever-in-this-brutal-roguelike/) examines specialized heroes and attacks across several fronts. Greyhaven combines role-based defenders with persistent training.
- [GameSpot’s Sanctum 2 review](https://www.gamespot.com/reviews/sanctum-2-review/1900-6408828/) covers the appeal of combining first-person action with a defense plan. The same plots are used for overhead planning, collision, fire, movement and the first-person scene.

## Verification and licenses

Run `node --test` with a current Node.js installation. Tests cover campaign content and schedules, combat, fire, orders, progression, planning, trade, save validation and ragdoll motion. They do not substitute for a full human playthrough or a performance benchmark across hardware.

Redistribution notices are included for [Three.js](vendor/THREE-LICENSE.txt), [Cinzel](assets/Cinzel-LICENSE.txt) and [Source Sans 3](assets/Source-Sans-LICENSE.txt).
