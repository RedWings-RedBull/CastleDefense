# Greyhaven • 40 ways to make play easier to understand

The most expensive mistake in Greyhaven is making a sound decision with half the information. The town screen tells you one direction while the next attack may come from four. A useful fix is to give the planner, combat and the after-action report the same facts.

**Keep** the freedom to place a bad wall, make a costly trade, trust a veteran’s judgment, or take a risk. Let players see the consequences before they commit. Put detail behind inspection and make coaching optional.

**Start with P11, P06, P22, P26 and P39.** They address information mismatches that can cost a town or a save. Then test the first three sieges with a player who has never opened the manual. Ask them to point to the hall, find a fire warden’s post, predict the next harvest and explain who has command. Log incorrect predictions separately from lost battles.

This is an expert review of the current game with proposed playtests. No player study was conducted. Priorities reflect likely impact and frequency. Source references identify the relevant module and code location by name.

## First watch

### P01 · Teach one goal before the first horn

The first briefing pairs two survival conditions with an entire control chart. A new player has no landmark for the hall behind them. Put a short objective by the two health bars. Pulse the hall footprint once and reveal movement, focus and interaction hints on first use. Keep the full chart in the manual.

**Playtest** — After ten seconds a new player can point toward the hall and name both loss conditions.

*First pass · main.mjs briefing / hud.mjs drawHud*

### P02 · Teach the player to read the treeline

Crows and the new woodland cue lead the opening group. The game never explains what the birds mean. On the first lift only, show “Watch where the crows rose.” Clear it when the first group emerges. Keep the actual enemy positions hidden.

**Playtest** — Run the first watch without sound. The player looks north before the first red marker appears.

*Next pass · valley.mjs forestCrows / hud.mjs siege*

### P03 · Separate looking from firing in fallback mode

Without mouse capture, dragging with the left button both turns the view and starts a shot. The prompt treats these as separate actions. Offer a dedicated look drag with a visible binding and a separate fire key. Detect capture failure before displaying the relevant hint.

**Playtest** — Turn 180 degrees in a browser without pointer lock. No unintended shot or cooldown occurs.

*First pass · main.mjs mousemove / mousedown*

### P04 · Put practice one click away

Skirmish offers three full sieges. Rehearsing a specific climb, order or fire response means waiting for the right conditions. Add optional short drills using the skirmish save guard and existing buildings. Offer a retry at the exact lesson step.

**Playtest** — A new player can practise a fire call and an ascent without advancing the autosave.

*Next pass · main.mjs preview / skirmish.mjs garrison*

### P05 · Let players remap the watch

Movement, commands and manual prompts each have literal key names. Left-handed players must adapt to the layout. Use one editable binding table for input, help and the manual. Detect duplicate bindings, offer a reset and let continuous actions work as toggles.

**Playtest** — Rebind rally and interact, reload, then compare the manual, HUD and actual keys.

*Next pass · main.mjs keydown / ui.mjs binds / hud.mjs*

## Battle decisions

### P06 · Separate personal orders from company orders

Before a command, guards follow personal assignments. After pressing 1 they all use judgment. Both states light “Auto” and there is no way back during the fight. Show “Personal orders” and “All use judgment” separately. Add a restore action that clears the override while retaining each veteran’s policy.

**Playtest** — Assign a fire warden to hold a post, override that order, restore it, then confirm the individual policy resumes.

*First pass · battle.mjs inputs and defend / hud.mjs*

### P07 · Explain why the company moved

A defender can leave a rally to fight nearby danger or tackle a fire. The player sees a guard ignoring a command. Give the selected company a compact task summary and a pause view listing each name, current task, target and reason for an exception.

**Playtest** — In a mixed emergency the player can identify who is dousing, who is tied up and why.

*First pass · battle.mjs defend / main.mjs pauseMenu*

### P08 · Show the remaining rally time

Q can call the company for twelve seconds or release it. Only a highlight and short toast identify that state. Count down by the Q prompt and switch its label to “Release”. Keep manual cancellation and show where guards will return.

**Playtest** — The countdown freezes on pause and clears immediately on release.

*Next pass · battle.mjs inputs / hud.mjs*

### P09 · Make a wrong interaction recoverable

A nearby fire takes precedence over leaving a wall. Someone pressing E at a burning tower may be unable to descend when expected. When both actions are valid, offer distinct tap and hold actions with two labels. Preserve instant climb at safe structures.

**Playtest** — At a burning gate it is possible to descend or extinguish it deliberately without moving away.

*First pass · battle.mjs interact*

### P10 · Leave a record of missed calls

A stage dispatch fades after 6.5 seconds. A later toast can also replace the latest order acknowledgement. Put the last few stage calls, breaches, orders and fire alerts in the pause menu, with a timestamp and side. Never require reading during combat.

**Playtest** — Pause after two overlapping alerts and recover both messages and the active stage.

*Next pass · main.mjs frame and toast / game.css .dispatch*

## Town layout

### P11 · Show all incoming fronts while building

The plan uses the lead direction. The full briefing lists every side. 506 of 520 schedules use more than one, starting at siege 10. Aggregate the same spawn plan by side and stage on the map. Keep exact hidden routes and times secret. Add a stage switch.

**Playtest** — On the first split attack, every side in the briefing also appears on the planning map.

*First pass · planning.mjs redraw / main.mjs briefing*

### P12 · Let the player inspect then return

“To battle” opens another briefing, but the action reads as a commitment. Backtracking depends on the close control. Label the first action “Review siege”. Give the briefing an explicit “Back to town” that preserves the current tab, zoom and selection.

**Playtest** — Inspect the weather and return directly to the selected tower without starting combat.

*Next pass · planning.mjs refresh / main.mjs briefing*

### P13 · Price the whole wall while dragging

The shop quotes a single segment and the highlighted strip only signals occupancy. A single bad tile rejects the whole purchase. Preview length, full price, exact shortfall and the first blocked plot beside the pointer. Keep atomic placement and make trimming optional.

**Playtest** — Drag six clear tiles at eight wood each with 47 wood. The preview says one wood short before release.

*First pass · planning.mjs tiles and commit / realm.mjs build*

### P14 · Preview what “Enclose town” will leave open

The ring skips occupied border plots. Even the proposed south gate can be unavailable. Overlay the proposed ring, distinguish intact defenses from skipped vulnerable plots, choose a free gate position and show the revised cost before purchase.

**Playtest** — Occupy the south midpoint with a farm. The player sees the problem and can move the gate before paying.

*Next pass · planning.mjs ring and ringCost*

### P15 · Make moving a building predictable

An empty tile accepts a moved building even when a guard is posted there or an adjacency bonus will be lost. Preview affected posts, displaced workers if relevant, and current versus projected yields for both neighborhoods. Offer a return to the original tile.

**Playtest** — Move a mill beyond its farms and see the lost production before committing.

*Next pass · planning.mjs point / realm.mjs production*

## Fire and repairs

### P16 · Separate well protection from fire spread

The risk label says “Well” in place of the neighbor count. Wells slow the fire, and diagonal plots can still ignite. Show both facts. Hover a structure to trace all eight possible links, indicate protected plots and identify the well responsible.

**Playtest** — A protected cottage with four neighbors shows both protection and four paths for spread.

*First pass · planning.mjs redraw / battle.mjs fires*

### P17 · Test firebreaks before spending

The risk overlay only evaluates built plots. Placement changes are hardest to judge where they cost the most. Temporarily add the hovered building to the risk graph. Outline new links, isolated blocks and lost breaks while moving a structure.

**Playtest** — Hover a cottage between two separated blocks. The preview joins them, then cancels cleanly.

*Next pass · planning.mjs redraw and tiles*

### P18 · Give the player a fire triage view

World labels become hard to follow for fires behind the player. Map symbols alone do not show which building is about to fail. Show the most urgent fire with building, direction, spread exposure and responding crew count. Let the player cycle the full list on pause.

**Playtest** — With three fires, the player can locate the threatened hall and tell whether help is coming.

*First pass · hud.mjs map and markers / battle.mjs defend*

### P19 · Make partial repairs practical

The repair controls cover one selected structure or the entire settlement. A damaged capital can make both options tedious. Add a selection brush and a sorted repair list, quoting totals for the selected set. Include a switch for ruined workplaces.

**Playtest** — Repair just the north wall and two farms in one reversible action.

*Next pass · planning.mjs infrastructure / realm.mjs repairAll*

### P20 · Make the repair benefit of upgrading explicit

Upgrading a damaged structure restores its health. A player can spend on repairs immediately before doing the upgrade. Compare repair and upgrade side by side with resulting health and unlock conditions. Show which planned repairs an upgrade would replace.

**Playtest** — Select a damaged tier-one rampart. Its preview makes the full restoration clear.

*Next pass · realm.mjs improve and frontiers / planning.mjs infrastructure*

## Company and veterans

### P21 · Make a recruit’s first assignment explicit

Hiring selects the new guard and enters post placement. A tab change can clear the tool while leaving the recruit at the starting coordinates. Give the new hire a visible pending post state. Offer “Keep default” and “Place now”, with a reminder if the player leaves.

**Playtest** — Recruit two people and switch tabs. Each unconfirmed position remains easy to find.

*Next pass · planning.mjs hire and clear / realm.mjs enlist*

### P22 · Show where soldiers will actually stand

Multiple guards may share a planning tile. The simulation reserves space for the player and moves overflow to nearby positions. Extract the battle’s placement calculation into a shared preview and show actual slots plus overflow destinations. Keep crowded posts legal.

**Playtest** — Assign twelve guards to a wall. Every starting position agrees with the planning preview.

*First pass · battle.mjs takePost / planning.mjs company*

### P23 · Make a post’s usefulness visible

A free tile tells little about a ranger’s reach, lines blocked by buildings or a fire crew’s access to the town. On assignment show reach and blocked lines using the same building tests as combat. Let a fire warden preview routes to vulnerable buildings.

**Playtest** — Place a ranger behind the hall, then on a tower. The preview correctly changes the covered area.

*Next pass · battle.mjs sees and defend / planning.mjs point*

### P24 · Find people by need

The roster lists every veteran in order. At high population it takes repeated inspections to find every wound or approaching retirement. Add filters for role, wounds, post and remaining service. Selecting a name should center their post, and selecting a post should open its roster.

**Playtest** — With 38 defenders, find every wounded ranger in two selections.

*Next pass · planning.mjs company / realm.mjs settle*

### P25 · Explain what a wound puts at risk

The treatment price is visible. Reduced starting health and the increased chance of permanent loss on another fall are easy to miss. Show current and treated health and rescue-adjusted risk if downed. Show how many more victories recovery requires. Keep the decision with the player.

**Playtest** — Compare a healthy soldier with a wounded one before and after improving rescue. The figures match settlement rules.

*First pass · realm.mjs settle / battle.mjs createBattle*

## Economy and trade

### P26 · Expose the actual harvest sequence

The ledger displays net yield. Hunger is assessed before victory spoils and can surprise players expecting the reward to cover a deficit. Show opening stock, production, upkeep, trade, hunger check and spoils in settlement order. Mark estimates that assume buildings survive.

**Playtest** — Create a food deficit smaller than the victory reward. The forecast still warns of hunger.

*First pass · realm.mjs income and settle / planning.mjs ledger*

### P27 · Let two identical farms be distinguished

Worker rows show type and tier, with identical controls for duplicates. Several sites can have different adjacency effects. Give sites short district addresses and a “Find on map” action. Highlight the row and nearby production links together.

**Playtest** — Transfer one worker to the farm next to a staffed mill without guessing which row it is.

*Next pass · planning.mjs staffRow / realm.mjs production*

### P28 · Make automatic staffing visible

A fresh workplace immediately takes available workers. An empty workforce may leave an expensive new building idle. Preview expected workers and idle population after placement. Offer a staffing selector while retaining automatic assignment by default.

**Playtest** — Buy a quarry with one idle worker. Both preview and completed plot show one assigned worker.

*Next pass · realm.mjs build / planning.mjs infrastructure*

### P29 · Show the real value of a smith

A forge can show an empty resource output because its bonus affects combat stats. Further staffing beyond 15 smiths has no marginal effect. Display the current percentage, projected change for both damage stats and the shared cap in the staffing row.

**Playtest** — The sixteenth smith displays zero additional benefit before assignment.

*Next pass · realm.mjs stats and production / planning.mjs staffRow*

### P30 · Give trading routes an explicit priority

Routes run in activation order but appear in catalog order. A market loss can pause a route even with sufficient goods. Show a numbered queue with move controls. Explain each pause as missing labor or a named resource after earlier trades. Recalculate on reorder.

**Playtest** — Make two routes compete for timber, reverse their order and verify that the predicted shipment changes.

*First pass · realm.mjs income / planning.mjs ledger*

## Progression and planning

### P31 · Compare tax policies without spending an undo

The tax dropdown commits immediately. Staffing, morale and population shifts make it difficult to compare policies. Show all five policies against the same current state. List cash, morale change and forecast population, distinguishing this harvest from the next.

**Playtest** — Inspect relief and war levy without changing the save, then commit one decision.

*Next pass · realm.mjs income / planning.mjs ledger*

### P32 · Show the exact result of the next rank

The Upgrades panel summarizes health and two damage stats. Many purchases affect time, reach, mitigation or output instead. Preview the affected value before and after one rank using a cloned town. Include units, caps and any interaction with current staff.

**Playtest** — An upgrade that changes two timings shows both values. A production upgrade shows the net yield difference.

*First pass · planning.mjs talents / realm.mjs stats*

### P33 · Publish the whole hall progression

The hall only advertises the next unlock. The final tier changes capacity and strength while the plot radius stops growing at tier seven. Offer an eight-tier ladder with siege gates, prices, plot dimensions and capacity deltas. Mark the last actual boundary expansion.

**Playtest** — A player at tier six can identify when the town reaches its 21 by 21 footprint.

*Next pass · realm.mjs sizeCost and frontiers*

### P34 · Explain each blocked action in place

A generic stores error or a gate message often appears only after clicking. A short toast then disappears. Keep unaffordable cards inspectable. Show exact deficits or prerequisite tiers, with a shortcut to trade, staffing or the hall as appropriate.

**Playtest** — Choose an unaffordable higher-tier building and identify both unmet conditions without trial purchases.

*Polish · realm.mjs pay and improve / planning.mjs commit*

### P35 · Name the action being undone

Undo stores up to forty snapshots without showing what is next. An accidental extra click can remove an earlier purchase. Label the next undo and add redo until a new branch is made. Delimit the current planning phase from saved council choices.

**Playtest** — Undo a wall and a hire, redo only the hire, then verify that council rewards never duplicate.

*Next pass · planning.mjs commit and undo / main.mjs planning*

## Recovery and return

### P36 · Explain the loss in time to learn

Defeat tells you whether the warden or the hall fell and lists enemy losses. It gives little evidence about the sequence that led there. Keep a short attempt-only record of structural losses, unattended fires and the final threat. Link the first breach to that plot on the restored plan.

**Playtest** — Lose to a chain of fires, inspect the first damaged block and retry with the original town intact.

*First pass · main.mjs result / battle.mjs events*

### P37 · Celebrate automatic promotions and forecast retirements

The settlement loop raises ranks every eight victories and retires veterans after sixty. The result shows retirements after they happen and omits free promotions. Show new ranks, next promotion and last watch notices in the result. Link the retiring guard’s post to a replacement action.

**Playtest** — At service 7 and 59, the player can predict what will happen next and see the correct outcome.

*Next pass · realm.mjs settle / main.mjs result*

### P38 · Make the full remembrance roll accessible

The save retains the roll. The company view only shows its most recent twenty entries. Give the roll an archive with filters for book, fate and name. Separate active soldiers from historical entries with the same name.

**Playtest** — Find the first casualty after thirty more entries without exporting a save.

*Next pass · planning.mjs company / saves.mjs parseSave*

### P39 · Keep failed saves visible

A failed storage write falls back to memory and a temporary warning. The footer can still say “Changes saved locally”. Drive a persistent save badge from the last successful write. Offer export directly from the warning. Keep skirmish status separate.

**Playtest** — Block browser storage. Every affected screen still warns after ten seconds and can export the current town.

*First pass · main.mjs write and saveDialog / planning.mjs refresh*

### P40 · Make returning after a week easy

Continue gives a siege number. Unfinished plans, pending petitions and the last pressing problem require reconstruction. Add a short resume summary with current warden, next action, most urgent repair, food outlook and last council choice. Preserve single-click Continue.

**Playtest** — Return after a petition and after a planning save. Each resume summary accurately identifies what remains.

*Polish · main.mjs menu and planning / realm.mjs income*
