# KILNSTRIKE — Two-Player Fighting Game

[![Kilnstrike on make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jnesarimas-create/kilnstrike-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/jnesarimas-create/kilnstrike-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A sunlit, high-altitude mountain pottery-foundry martial arts fighter for the
make.fun bounty [`best-two-player-fighting-game-20261129-1200`](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200). Two fighters on
one screen, health bars, moves with distinct reach and recovery, and a round
that ends with a winner — judged from its screenshots and source outline.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No network, no libraries: pure Canvas 2D and
procedural Web Audio, deterministic 60 Hz fixed timestep.

- **P1** — A/D move (hold back to block), W jump, S crouch, F light, G heavy,
  H special, R throw (F+G also throws)
- **P2** — Arrow keys, J light, K heavy, L special, U throw (J+K also throws)
- **Modes** — Two players, versus AI, training (hitboxes, hurtboxes and frame
  data on screen). Best of 3 rounds, 99-second clock, Kiln Meter.
- **Enter** — menu / rematch after a match ends.

## Fighters

- **MARA, the Bell-Mender** (950 HP) — mid-range polearm zoner. Cobalt indigo,
  bronze glaive. Pike Thrust reaches 215 px; Low Sweep knocks down; Rising
  Bell-Arc is the anti-air; Resonant Wave is a 340 px travelling bell-wave.
- **TARK, the Kiln-Breaker** (1080 HP) — close-range heavy brawler. Vermilion
  crimson, forged kiln-gauntlet. Molten Haymaker hits for 155; Kiln Leap
  closes the gap over lows; Furnace Crusher is unblockable for 50 meter.
- **ORIN, the Glaze-Runner** (920 HP) — agile rushdown. Deep emerald, twin
  crescent kiln-sickles. Fast 4-frame jab, dive-angle air slash, dash-cancel
  mix-ups.

Mara controls space at 180–230 px; Tark wins inside 130 px or by baiting a
whiffed Pike Thrust (19 frames of recovery) and punishing with a Haymaker.

## Feel

Hitstop freezes both fighters 4–12 frames on contact (plus 3 on counter-hit)
while sparks, defender micro-jitter and camera punch keep moving. Blocks read:
a cyan geometric shield arc with blue sparks, distinct from the gold jagged
star of a hit. An 8-frame input buffer fires the latest buffered attack on
frame 1 out of stun; lights cancel into heavies and specials. Counter-hits
deal +20% damage and call out COUNTER!

## Revision 1

Built from Gemini's "KILNSTRIKE" plan. Three fighters, full move sets,
hitstop/block/throw-tech systems, VS AI, training overlay, deterministic
`?shot=` scenario runner for the four screenshots (counter-hit cover, block,
whiff-punish spacing, match winner), and a dossier written by the kit's
vendored `buildDossier`.

### Verification (all green)

- Headless combat suite `tests/combat.test.mjs`: **22/22 pass** — fighter
  data, hitboxes, frame data, hitstop freeze, block, low vs down-back,
  counter-hit (+20%), throw connect + tech, meter, KO/round/match winners,
  AI 600 ticks, determinism, all 4 shot scenarios freeze on capture.
- Headless Chromium playtest (`playtest.mjs`, cached Playwright Chromium):
  **CLEAN** — zero console/page errors, zero network requests, P1/P2
  keyboard input and mouse click exercised, all 4 `?shot=` frames captured
  at 1280×800 JPEG q91 (93–108 KiB each, under the 256 KiB cap) with the
  expected game state (cover: Mara 646 / Tark 389, hitstop 9, timer 58;
  block: Mara blockstun, full HP, timer 74; spacing: projectile in flight,
  timer 66; winner: matchEnd, Tark 0 HP, Mara win, timer 41).
- Dossier determinism: `MAKEFUN_OUTPUT_DIR=out1/out2 node main.ts` —
  `diff -r out1 out2` empty; `dossier.json` (633,570 B, text 98,661 chars
  under the 163,840 cap) is byte-for-byte what a fresh `buildDossier`
  call returns, and repeat calls agree.
- Gates: `game/` 16 files, 97,689 B; `index.html` 834 B; screenshots 4 ×
  ≤ 256 KiB; vendor `makefun-game.ts` SHA-256 matches the kit
  (`dc671875…4376129`).
- Contact sheet (`contact-sheet.jpg`, 768×648) visually inspected: all 4
  shots readable at thumbnail scale, zero HUD overlap.

## Revision 2

Gemini audited Revision 1 at **4% — NOT READY**: stick-figure capsule
anatomy, a backwards block shield, a flagpole-tall glaive through the K.O.
text, a hit spark disconnected from the weapon tip, HUD text over heads,
and Canvas2D miter-spike glitches. This revision is a full visual overhaul
of the same engine — no move rebalancing, no frame-data changes.

### What changed, per blocker

1. **Fighter silhouettes** (`render-fighter.js`, rewritten): filled,
   ink-outlined (2.5–3 px) multi-part polygonal anatomy with rim
   highlights, front/back limbs shaded differently, bent-knee dynamic
   poses. Mara: flared indigo split-coat with centre slit and brass hem,
   scarf ribbon, forked bronze glaive through both hands. Tark: ~1.5×
   wider hunched torso, iron furnace-collar and pauldron, one massive
   molten-amber kiln-gauntlet + angled buckler. Hitstun snaps the chest
   and head back; blockstun is a crouched brace; slam-recovery slumps
   over the floor crack; the KO kneels with the gauntlet on the floor.
   Weapon-motion ribbon arcs trail the glaive (gold), gauntlet (ember)
   and sickles (jade) during active frames.
2. **Block** (`combat.js`, `vfx.js`): block/hit/counter events now spawn
   at the real contact plane — block at the defender's front guard
   (`def.x + facing·(bodyW/2 + 8)`, chest height) with `dir`, hits clamped
   to the defender's body at the attacker's range. The shield arc bulges
   toward the attacker; BLOCKED sits in open sky on a dark-lacquer pill
   (y 220); the glaive guards diagonally hip-to-shoulder (~216 px shaft),
   never above the head.
3. **Cover**: Mara lunges, glaive level into Tark's mid-chest, Tark
   snapped back in hitstun; the gold star anchors on the contact point;
   COUNTER! / 2 HIT stack on pills in open upper-right sky (x ≈ 865,
   y 215/252); warm hit-flash vignette + speed lines radiate from the hit.
4. **Miter spikes** (`hud.js`, `vfx.js`): `lineJoin = 'round'` +
   `miterLimit = 2` before every `strokeText`; all badges render on
   rounded dark-lacquer pills with brass borders.
5. **Winner** (`hud.js`, `match.js`, `shots.js`): dark-lacquer/brass
   victory banner plate (x 380–900, y 148–330) with K.O., MARA WINS ·
   2–1 and a PRESS ENTER FOR REMATCH pill; the planted glaive is short,
   leans slightly and is gripped by Mara's hand, its fork clearing the
   plate; Mara wins at 380 HP (~40%, was 950); ROUND 3 · FINAL under the
   timer; bold lit brass-medallion win pips.
6. **Spacing**: ~260 px separation; Tark hunched in Cinder Slam recovery,
   gauntlet low by a bold glowing cinder fissure; Mara's Resonant Wave
   crescent crosses the gap while her glaive stays pulled back with a
   short fork, clear of Tark's face; WHIFF PUNISH! on a pill in open
   upper-centre sky.
7. **Stage + shadows** (`stage.js`, `render-fighter.js`): soft dark-warm
   elliptical contact shadows that shrink/fade with jump height; smooth
   quadratic-curve mountain ridges; the flat band below the parapet is
   now recessed courtyard architecture (arch niches, balustrade pilasters
   every 160 px, wall lantern glows, bottom depth shadow); organic
   five-blob clouds; weathered tiles with seeded shade, speckles and
   hairline cracks; kiln with cylindrical shading, drifting chimney
   smoke and warm firelight bounce on the floor; pottery rack with
   varied amphora/bowl/jar silhouettes and rim highlights.
- **Arcade HUD** (`hud.js`): portrait medallions flanking the health
  bars, skewed beveled bars with bright gold damage-lag and a white
  leading edge, segmented Kiln meters that glow at ≥50, and a centred
  bottom keybind bar.
- **Dynamic camera** (`main.js`): `cameraX`/`cameraZoom` — 1.12× cover,
  1.10× block, 0.98× spacing, 1.06× winner; live play punches in on
  close range, hitstop and KO; the floor stays pinned to the screen
  bottom and the view never leaves the stage. `drawWorld()` is shared
  by the live loop and the `?shot=` paint loop; the HUD stays
  untransformed.

### Verification (all green)

- Headless combat suite `tests/combat.test.mjs`: **22/22 pass** (same
  suite as Rev 1; event positions changed, only event *types* are
  asserted, so no test changes were needed).
- Headless Chromium playtest: **CLEAN** — zero console/page errors, zero
  network requests, all 4 `?shot=` frames captured at 1280×800 JPEG q91
  (117–126 KiB each) with the expected game state (cover: Mara 646 /
  Tark 389, hitstop 9, timer 58; block: Mara blockstun, full HP, timer
  74; spacing: projectile in flight, timer 66; winner: matchEnd, Tark
  0 HP, Mara 380 HP, timer 41).
- Dossier determinism: `MAKEFUN_OUTPUT_DIR=out1/out2 node main.ts` —
  `diff -r out1 out2` empty; `dossier.json` (779,467 B, text 122,633
  chars under the 163,840 cap), cover index 0, schema
  `makefun/dossier/v1`, 4 images in order.
- Gates: `game/` 16 files, 121,688 B (≤135 KiB); `index.html` 834 B;
  screenshots 4 × ≤ 256 KiB.
- Contact sheet (`contact-sheet.jpg`, 768×648, 100,431 B) visually
  inspected: all 4 shots readable at thumbnail scale, zero HUD overlap,
  zero text-over-head, zero weapon-through-text. The spacing glaive was
  caught passing through Tark's face on first inspection and pulled
  back; the block glaive was caught poking above Mara's head and
  shortened to shoulder height; the winner fork was caught touching the
  banner plate and lowered.

### Visual fixes found by inspecting the shots

- Fighters scaled up (bodyH 152–168 → 228–252 px) so they read at
  thumbnail scale; hitbox heights now scale with bodyH; jump retuned
  (JUMP_VY −25, GRAVITY 2.0).
- The glaive no longer overshoots its move: thrust poses keep the hands
  near the body and the pole slides through them so the blade lands just
  past the move's range; the hook/haymaker fist lands on the move's range.
  Guard poses raise the glaive steeply so it never crosses the opponent;
  the win pose plants it in the ground beside Mara (never poking the HUD).
- Stage: jagged triangle-wave peaks (was smooth sine dunes), soft-edged
  mist gradient, crenellated wall, domed kiln with brick courses, chimney
  and arched fire mouth, a pottery rack with visible glazed pots, and
  grounded stone lanterns (the floating paper lanterns are gone).
- `?shot=` mode now fills the 1280×800 viewport exactly and hides the
  help text, so a page screenshot is the game frame itself.
- The Resonant Wave projectile is a large glowing bronze crescent with a
  trail (was a faint 26 px arc); the BLOCKED badge floats above the
  fighters and the shield arc is larger; match-end clears the round-take
  announcement so only "K.O." shows; the winner pair stands left of
  centre so the planted glaive never crosses the banner text.
- One engine bug fixed during testing: throws used to resolve instantly
  on press, so a tech could never happen; throws are now real moves that
  resolve in their active frames, and a tech cancels the defender's own
  throw. The whiff crack now marks the move's full range.

## Revision 3

Gemini audit of Rev 2: 18% — NOT READY. All five blockers addressed:

1. **Human anatomy rebuild (render-fighter.js).** Tark is now a V-taper
   heavyweight: broad rounded deltoid caps, armored iron collar, belted
   waist, bare skin arms (darker skin on the back arm), dark foundry
   trousers so the red torso never merges into the legs, and a thick
   leather belt with a brass buckle. His striking hand is an angular
   forged-iron gauntlet (segmented plates, glowing molten-amber knuckle
   vents); his guard forearm carries a sleek elongated iron vambrace
   along the forearm itself. Mara has a tapered martial tunic with a
   waist sash, split-coat hems, multi-segment fluttering scarf ribbons,
   a swept-back hair bun, and a true bronze forked glaive (wrapped shaft,
   brass collar, crimson silk tassel, curved twin-pronged crescent bronze
   blades with gleaming edge highlights). No flat grey circles anywhere;
   no identical dot-eye faces (Tark: swept hair, strong jaw/beard, stern
   angled brow, no headband; Mara: bun, headband, almond eye; Orin:
   topknot). Hitstun snaps Tark's torso/head back-right with the face
   raised clear of the strike line; the KO kneel is on one bent knee,
   gauntlet braced on the floor venting embers, head bowed.
2. **Shot 3 spacing (shots.js, vfx.js).** Fighters separated to a 340 px
   on-screen body gap, measured in pixels (Mara 410, Tark 900). Tark lunges into a whiffed
   Cinder Slam and is stuck in recovery over a bold dark-charred crater
   with glowing amber fissures and rising steam wisps, ~130 px short of
   Mara and never under her foot. Mara is in casting follow-through,
   glaive swung back/up over her shoulder, and the Resonant Wave is a
   high-contrast chest-height (y ≈ 475) crescent with a dark-indigo rim,
   molten-gold fill/core and trailing sonic rings, mid-gap at capture.
3. **Shot 1 cover (combat.js, match.js, main.js, vfx.js).** Hit/block
   event heights now follow the move height (mid ≈ chest), so the
   molten-gold starburst anchors on the exact glaive-tip contact point
   (measured: star centroid 4 px from the tip). The 1.12× cover camera is
   clamped so the left kiln is fully framed. Impact burst upgraded:
   dark-rimmed 8-point star, hot-white core, bronze weapon smear,
   dark-outlined flying sparks, directional hitstop shock-rays.
4. **Arcade HUD (hud.js).** Empty round pips are deep charcoal (#1e1917)
   in a bronze border; lit pips are glowing gold (#ffd447) with a white
   specular dot. Damage-lag is a bright gold chip held frozen in ?shot=
   frames (it used to ease away during the capture wait). Health bars
   have a glossy top highlight and inner shadow bevel. Portraits are
   miniature illustrated faces (Mara: bun/headband; Tark: beard + furnace
   collar). Kiln meters shortened to 270 px with a 50% EX notch and
   molten-amber rim glow at ≥50%; the keybind strip sits centred between
   them with ≥24 px gaps and a 14 px bottom margin. Winner banner has
   ornate bronze corner brackets and a larger MARA WINS · 2–1.
5. **Block VFX (vfx.js).** Tark's fist trail terminates at the cyan shield
   plane and never crosses onto Mara's side; the shield is now three
   layers (dark-indigo rim, cyan mid, electric-cyan core) with 9 sharp
   cyan-white diamond sparks spraying along the shield tangent and a
   pale dust puff sliding behind Mara's back boot.
- **Stage (stage.js).** The "light-switch" lantern boxes are gone;
  pilasters now carry recessed vertical carved flutes, the mountain
  ridges have a sunlit crest highlight, kiln brick courses curve with
  the dome, and chimney smoke is softer (alpha 0.35).
- **Verification:** node --check clean; combat suite 22/22; playtest
  CLEAN (0 console/page errors, 0 network requests); dossier
  deterministic (main.ts run twice, diff -r empty); dossier text
  142,496 / 163,840 B; game/ 141,426 B; all 4 shots 120–128 KiB.

## Revision 4

Gemini audit of Rev 3: 32% — NOT READY. All five blockers addressed:

1. **Tark's anatomy rebuilt from geometric primitives (render-fighter.js).**
   The torso is now a smooth bezier barrel-chest tapering organically
   into a narrower belted waist — zero sharp corners, no trapezoid, no
   flat bottom edge — with a dark side-plane, a warm sunlit upper chest
   highlight and a sun rim along the right torso edge. The round
   shoulder balls are deleted (the curved torso top reads as sloping
   trapezius) and the horizontal neck bar is gone: a curved asymmetrical
   iron furnace-pauldron sits on the lead shoulder only (dark brushed
   steel, brass rim highlight, 2 rivets) and the furnace collar is a
   curved band dipping in the middle behind the head with 2 amber vent
   dots. Arms are articulated: tapered upper arm (Tark's bicep 1.25×)
   through a bent elbow into a tapered forearm — no bicep-bulge disc,
   no lumpy peach blob. The gauntlet is a sculpted multi-plate iron
   boxing gauntlet (rounded knuckle dome, highlight, plate seams,
   glowing molten-orange fissure LINES, riveted wrist cuff) — never a
   grey cube with three yellow dots. The vambrace now wraps the guard
   forearm (a band wider than the forearm, drawn along its axis). The
   head is a true side profile (rounded back, nose bump, angular
   flat-bottomed jaw) with swept hair, a flat-bottomed angular beard
   hugging the jawline (no smile curve), stern angled brow and narrow
   eye. The KO kneel slumps FORWARD (~40°): one knee planted, other leg
   bent forward with foot flat, torso bowed down, gauntlet on the floor.
2. **True martial-arts poses and clear faces (render-fighter.js,
   combat.js).** A torso-tilt system rotates chest/head/hands around the
   hip: Mara lunges +16° in the thrust, Tark recoils −18° in hitstun,
   the guard braces −12°, the KO slumps +0.2 rad; knees bend 25–40°
   (deeper in attacks/guard/crouch) and Mara's split-coat skirt tapers
   along her leg stride and follows the lean. Mara's thrust line drops
   ~23 px to mid-chest (hands lowered, hitY 0.8 → 0.72) so the starburst
   lands on Tark's chest, clear of his face; her wave follow-through
   pulls both hands behind the shoulder line so the pole passes behind
   her head, never across her eyes. The glaive head is a wider crescent
   fork (44·s blades, ±0.38 rad spread, bright bevel highlight, brass
   collar, multi-segment crimson tassel) and the thrust tip is clamped
   to the move's range so it lands exactly on the hit spark.
3. **Round/pip logic + K.O. bar fixed (shots.js, hud.js).** 01-cover is
   now ROUND 3 with 1–1 pips (legal and more dramatic). In 04-winner,
   a dead fighter's damage-lag is forced to 0, so Tark's health bar is
   100% dark empty at thumbnail scale.
4. **Kinetic VFX (vfx.js).** The cover hit-flash replaces the uniform
   toothpick rays with 12 tapered speed-streaks (pointed tips at the
   impact, wide outer ends, longer in the recoil direction, dark-amber
   outer + hot white-gold core), a translucent bronze thrust cone
   trailing the glaive blade into the contact point, and 11 glowing
   ember shards behind Tark's recoil — plus a rear-foot dust burst
   behind Mara's back boot and ember sparks trailing the glaive tip.
   The Resonant Wave is a multi-layered glowing crescent energy blade
   (warm-bronze aura, molten-gold crescent thickest at the nose with
   razor-thin tips, hot white-ivory leading edge, 3 trailing sonic
   ripples, golden dust motes) with no heavy black outline and no
   bell-core dot. The Cinder crater is jagged radiating dark fractures
   around an angular glowing molten-orange core, with molten fissure
   lines and 5 flying stone chips. 02-block gains a molten-amber
   gauntlet trail terminating at the shield plane. 04-winner embers
   are brighter (alpha 0.85) with a golden breeze swirl around Mara's
   scarf and tassel. COUNTER! / 2 HIT badges tightened (y 218/250) with
   a molten-gold accent slash on COUNTER!'s left edge.
5. **Illustrated HUD portraits (hud.js).** Both medallions are now
   three-quarter busts clipped to the inner circle with two-tone cel
   shading: Mara facing right (cobalt collar + golden scarf edge,
   sculpted bun and swept bangs, crisp gold headband, determined angled
   eye, warm rim light on indigo); Tark facing left (brushed-iron
   furnace-collar edge, crimson shoulder trim, square-jawed bearded
   profile, furrowed fierce brow, molten-amber rim light on deep
   charcoal). No dot-eye circles, no U-curve smiley beards.
- **Stage & light (stage.js, render-fighter.js).** Consistent
  upper-right warm sun key-light (rim highlights on torsos, pauldron,
  gauntlet, glaive, arches). The sky gains a warm haze band above the
  ridge line, a faint misty pagoda and kiln chimney whose rooflines
  clear the far ridge, and 3 tiny drifting ember motes — all at 8–12%
  opacity so the fighters and badges still pop.
- **Verification:** node --check clean on all edited files; combat suite
  22/22; playtest CLEAN (0 console/page errors, 0 network requests;
  cover round 3 hitstop 9 timer 58, block Mara blockstun timer 74,
  spacing 1 projectile timer 66, winner matchEnd Tark 0 HP timer 41);
  dossier deterministic (main.ts run twice, diff -r empty); dossier text
  161,861 / 163,840 B (1,979 B headroom — thin; the next revision will
  need to golf first); game/ 160,791 B; all 4 shots 122–130 KiB. Pixel
  checks: 3 very-pale streak px inside Tark's head box on 01-cover
  (face 100% clear of the burst); 04-winner Tark-bar yellow px = 0.
  Post-inspection fixes: upward hit-flash streaks capped at 20 px so
  none crosses the defender's face; torso waist taper strengthened
  (waW = shW × 0.62) with stronger centre/side shading (0.32/0.42).

## Revision 5

Gemini audit of Rev 4: 44% — NOT READY. All five blockers addressed:

**Golf first (dossier cap).** Rev 4's dossier text was 161,861 /
163,840 B (1,979 B headroom). Comment stripping + blank-line collapse
(script `kilnstrike-aside/golf.mjs`, backups in
`kilnstrike-aside/golf-backup-rev4/`) freed 30,191 B; dossier text is
now 133,847 / 163,840 B (29,993 B headroom). No identifier golf was
needed. The "stray red square" on Tark's torso (03-spacing,
04-winner) was diagnosed by pixel sampling as his own back-hand fist
(skin #c98a5e) landing mid-torso — the back arm was drawn behind the
torso with only the fist showing on top — and is fixed by the pose and
draw-order changes below, not by deleting geometry.

1. **Tark's "red box / mailbox / toaster" silhouette eliminated
   (render-fighter.js).** Torso narrowed ~25% (base 40 → 30, with
   bulk 1.5 → shW 45·s) and sculpted into an anatomical S-curve:
   broad chest, cinched waist (0.55× shoulder), flared hips
   (hipW 0.72× shoulder, belt/sash respanned to the hip width). The
   iron pauldron is tight to the deltoid (max extent 1.08 → 0.72×
   shoulder, top lowered, brass trim and rivets pulled in, white
   specular added). Arms and legs are true 2-segment limbs: elbows
   are computed perpendicular to the shoulder→hand axis, bowed
   toward down-back, bent when the hand is near the chest and nearly
   straight when extended; joint discs round the knees and elbows so
   no zig-zag plank remains. The back forearm is now drawn after the
   torso (upper arm stays behind it), so the arm visibly connects to
   the hand instead of a lone fist floating on the torso. Every
   back-hand position was moved off the torso midline: guard near the
   chin, chambered at the hip, hanging at the side in KO and slam
   recovery. 04-winner's defeated kneel is rebuilt: rear knee and
   shin on the floor, front foot planted flat, torso slumped forward,
   head bowed low, both arms hanging limp, gauntlet on the stone.
2. **Cover wagon-wheel spokes replaced with directional impact VFX
   (vfx.js, render-fighter.js).** The 12 thick 360° cream-and-brown
   planks are gone. In their place: 7 razor-tapered asymmetric
   streaks — 3 long forward bursts toward Tark's recoil, 2 short
   jagged sparks back toward Mara, 2 fine gold dust trails arcing
   upward — amber outer with a white-gold core tapering to a sharp
   point, no cream fill, no brown outline, no blunt ends. The impact
   star is smaller (46 → 34) and Mara's thrust fork is longer
   (44·s → 60·s) with a wider splay (0.38 → 0.50 rad), so the twin
   bronze crescent blades are clearly visible splaying from the
   impact point, with the crimson tassel streaming backward. The
   lunge is physical: Mara's front knee drives deeper forward with
   the rear leg extended back, and Tark's head and chest snap
   back-right with his rear heel lifting off the floor (hitstun
   recoil 28 → 34, head 24 → 30).
3. **Mara's stiff column and origami legs upgraded
   (render-fighter.js).** Her indigo tunic tapers from shoulders to a
   sash-cinched waist (0.58× shoulder) and flares into a flowing
   split-coat skirt that follows her stride. Her scarf is a tapered
   cubic-bezier ribbon rippling in a smooth S-curve with a soft
   shadow fold at the shoulder. 03-spacing's casting pose: front hand
   raised high and clear of her face, glaive held steep (angle −2.2
   → −1.75) with the pole and both hands clear of her chin, rear
   hand pulling back at her hip. 04-winner's victory pose: rear hand
   naturally on her hip/sash (no tiny chest loop), lead hand gripping
   the planted polearm vertically beside her with the tip on the
   stone floor.
4. **Block shield and foot dust rebuilt (vfx.js).** The heavy
   black-outlined cyan macaroni C is gone. The shield is a radiant
   tapered crescent: a wide soft cobalt glow, a bright cyan mid-layer
   and a white-cyan core, with two fiery amber sweep arcs curving
   behind it where Tark's fist terminates at the shield plane, plus
   3–4 sharp diamond sparks bursting outward. Skid dust is now
   overlapping soft-edged warm-beige translucent puff wisps (wide
   flat ellipses that rise as they fade) with varied sizes and
   positions — no more uniform grey ooo beads on 01-cover, 02-block
   or the Cinder Slam crater.
5. **Fighter presence scaled up (main.js, shots.js, vfx.js).**
   Dynamic camera zoom 1.28× on 01-cover and 02-block, 1.12× on
   03-spacing, 1.20× on 04-winner (Gemini's 1.22× for the winner
   would have driven the planted glaive's fork blades into the K.O.
   banner, so the pole was shortened 170·s → 150·s and the zoom set
   to 1.20×, keeping the fork clear of the banner by ~8 px). The
   camera now clamps cx so the left kiln stays fully framed at every
   zoom (kiln min x = 0 on all four shots). Callout badges moved
   lower in world space (COUNTER! 218 → 300, 2 HIT 250 → 332,
   BLOCKED 220 → 300) so they clear the HUD at 1.28× zoom.
- **Further improvements.** 03-spacing's Resonant Wave deepened to a
  richer amber core (#ff8c1a) with a brighter white leading edge and
  a bronze outer glow; the crater's straight orange sticks replaced
  with three jagged branching fissures plus a hotter white-gold core
  and its stone chips kept. Two-tone cel shading strengthened
  (highlight 0.32 → 0.38, shadow 0.42 → 0.50) with a warm rim-light
  line and a metallic specular on Tark's pauldron. HUD micro-polish:
  Mara's cobalt collar deepened (#16294f → #0f1f3d), Tark's forehead
  highlight streak removed by shrinking the orange rim arc clear of
  his face corner, and a dark outline added around the health bars.
  04-winner atmosphere: 8 drifting embers (first two larger and
  brighter) near defeated Tark, golden breeze swirl kept around
  Mara's scarf.
- **Verification:** node --check clean on all edited files; combat
  suite 22/22; playtest CLEAN (0 console/page errors, 0 network
  requests; cover round 3 hitstop 9 timer 58, block Mara blockstun
  timer 74, spacing 1 projectile timer 66, winner matchEnd Tark 0 HP
  timer 41); dossier deterministic (main.ts run twice with
  MAKEFUN_OUTPUT_DIR, diff -r empty); dossier text 133,847 /
  163,840 B (29,993 B headroom); game/ 132,779 B; all 4 shots
  129–134 KiB. Pixel checks: kiln min x = 0 on all four shots
  (fully framed); Mara's head top ~y 308 on 01-cover (fighter
  ~41% of frame height, up from Rev 4's ~35%); COUNTER! badge at
  screen y ~140, clear of the HUD and of both fighters' heads;
  winner fork blades clear of the K.O. banner by ~8 px. Visual
  inspection (full size + thumbnail): no wagon-wheel spokes, no
  macaroni C shield, no ooo dust beads, no stray red square on
  Tark's torso, Mara's face clear in 03-spacing, no tiny blue loop
  on Mara's chest in 04-winner, zero HUD overlap, zero
  text-over-head, zero weapon-through-text. Residual: in
  03-spacing Tark's hunched slam-recovery torso still reads as a
  broad red mass at thumbnail scale (his back, correctly hunched,
  with belt and gauntlet breaking it up at full size); fighters
  reach ~41% of frame height on the close-combat shots versus the
  ~42–48% target — the gap is the geometric limit of a 252 px
  fighter at Gemini's specified 1.28× zoom.

## Revision 6

Gemini audit of Rev 5: 53% — NOT READY. Rev 5 introduced three
regressions (orange arc across Mara's face on 02-block, banana-wing
glaive blades burying Tark's face on 01-cover, Mara's bun/glaive tip
grazing the K.O. banner on 04-winner) while the kiln-clamped camera
shoved the Cover and Winner compositions off-center and Tark's plank
arm / red-slab back still read as geometric primitives. All five
blockers addressed; no golf needed (dossier text 133,847 B at Rev 5,
29,993 B headroom).

1. **02-block orange fist-trail across Mara's face (vfx.js,
   render-fighter.js).** Root cause found by pixel sampling: the
   shield particle's amber arcs were drawn at centre ± (0.55–0.88)π,
   which with the defender-facing centre (π) lands both arcs on
   Mara's side. Moved to centre ± (0.15–0.42)π at radius r·0.86
   (attacker side only); the 6 block sparks now fly back toward
   Tark (vx = dir·0.8, was −dir·0.8). Tark's punching arm is extended
   (block shot spacing widened 140 → 170 px so the arm has ~61 px of
   reach; hitbox still connects, 14 px overlap) with clear
   chin-to-gauntlet separation, and his rear guard vambrace is tucked
   angled across his ribcage. Mara's blockstun glaive tip is pulled
   back (chest.x + 58·s → +32·s) so the bronze blade braces against
   the cyan shield instead of poking through it. Pixel proof: the
   true shield plane is screen x ≈ 739 (Mara is pushed to world
   x 769.1 by block time, not her 725 start) — **0 neon-orange px
   on Mara's side of that plane (amber bbox max x 714) and 0 in her
   face box**. The 37 px an early probe flagged were the amber arcs
   and #ff7a2a sparks, all on Tark's side — the probe had used the
   wrong (start-position) plane.
2. **01-cover banana-wing blades, buried face, stiff arm, off-center
   camera (render-fighter.js, vfx.js, shots.js, stage.js).** Thrust
   fork sleek again (60·s → 36·s, splay 0.50 → 0.24 rad) with clean
   tapered metallic points; thrust contact dropped to mid-sternum
   (hitY 0.72 → 0.66, y ≈ 470); Tark's hitstun recoil strengthened
   (chest −38·rec, head −34·rec, back hand flung back-down for a
   ~110° elbow). Camera now centered on the fighters (cx = 640 on
   all four shots; the kiln clamp is deleted) and the stage re-framed
   symmetrically: left kiln moved inward to world x ≈ 205, right
   pottery rack to x ≈ 1075. All four shots recentered by equal
   fighter shifts (cover 540/740, block 725/555, spacing 395/885,
   winner 550/730). Pixel proof: **0 gold px in the tight Tark
   face box (880–935, 350–395)**; kiln leftmost brown px x = 8
   (fully framed, not sliced); clash dead-center, no ~40% empty
   left half.
3. **04-winner banner collision, lopsided framing, chest swirl,
   kneel silhouette (hud.js, render-fighter.js, shots.js).** K.O.
   banner raised 22 px in Rev 6's first pass (y 148–330 → 96–278)
   and a further 6 px after measurement (→ 90–272); Mara at world
   x 550, Tark at 730 (camera centered on 640). Pixel proof:
   **banner bottom 269, Mara's bun top 314 → 45 px sky gap** (≥40
   required); planted fork top 341 → 72 px gap. The light-blue
   C-arc was root-caused by experiment: disabling the chest light
   line + centre light panel removed the arc in 03-spacing, but the
   winner arcs persisted — they were the matchEnd golden breeze
   swirl (gold at low alpha over dark blue reads grey-blue). Both
   sources are now deleted (chest line + centre light panel from
   render-fighter.js, breeze swirl arcs from vfx.js); the dark side
   panel remains for cel shading. Mara's victory pose has her lead
   hand gripping the planted pole at mid-shaft and her rear hand on
   her sash (no chest loop, no horizontal blue rod). Tark's kneel
   is rebuilt to a ~37° slump (chest forward/lower, head bowed in
   front of the shoulder line, front hand bracing the gauntlet on
   the floor, bent arm, knee overrides). Final torso crops show a
   clean flat-blue torso with only a narrow vertical shading edge —
   no swirl in either shot.
4. **Tark's plank arm & red-slab hunched back (render-fighter.js).**
   elbowFor now enforces a minimum bend of ~6·s (never a ruler-
   straight 180° lock); Tark's hunched torso is broken up by a dark
   forged-leather foundry cross-strap with brass buckle, a distinct
   dark-charcoal lower rib/waist tunic panel above the belt, and a
   curved shaded deltoid contour. His slam-recovery arm is bent at
   the elbow (no straight vertical plank) and his rear vambrace is
   compacted (±13·s → ±10·s, 19·s → 15·s wide).
5. **03-spacing Resonant Wave as a razor crescent (vfx.js,
   render-fighter.js).** The wave is now a closed tapered lune
   (outer arc R 56 meeting an offset inner arc r 53.6, centre
   −11.6, so both tips converge to razor-sharp points): burnt-bronze
   outer aura, molten-amber #ff8c1a body, hot-white leading edge,
   trailing sonic ripples, spark motes. Mara's casting
   follow-through is loosened (torso +8° forward, lead hand extended
   forward releasing the wave, glaive swung back behind her shoulder
   at −1.95 rad, anchored on the back hand). Pixel proof: wave amber
   bbox x 654–849, y 370–487; 1 brown px near Mara's head box —
   face clear.
- **Further improvements:** Mara's split-coat gets flowing curved
  hems + an inner shadow wedge between panels; her sash is lightened
  (7·s → 5·s, slightly curved) and her head gains sculpted chin/nose
  side-profile curves. 01-cover thrust cone is shortened (190/150 →
  110/80) with 7 dark-rimmed molten ember flecks behind Tark's
  recoil. 03-spacing crater fissures are lengthened with 7 stone
  chips and 2 steam wisps off the gauntlet. Stage: sun-wash gradient
  across the courtyard tiles, wall-arch inner shadow toned down
  0.35 → 0.31. HUD: health-bar gloss 0.28 → 0.38, 2 HIT tucked
  332 → 328 under COUNTER!.
- **Verification:** node --check clean on all 7 edited files;
  combat suite 22/22; playtest CLEAN (0 console/page errors, 0
  network requests; cover round 3 hitstop 9 timer 58 p2hp 389,
  block Mara blockstun timer 74, spacing 1 projectile timer 66,
  winner matchEnd Tark 0 HP timer 41); dossier deterministic
  (main.ts run twice with MAKEFUN_OUTPUT_DIR, diff -r empty);
  dossier text 135,616 / 163,840 B (28,224 B headroom); dossier.json
  856,111 B; game/ 134,548 B; all 4 shots 132–135 KiB. Visual
  inspection (full size + crops): clash centered with kiln left and
  pottery right, shield clean with arcs on Tark's side, wave a razor
  crescent, banner high with a 45 px gap, no C-arc on Mara's torso
  in either shot, zero HUD overlap, zero text-over-head, zero
  weapon-through-text. Residual: Mara's scarf still reads as thin
  yellow sticks at thumbnail scale; fighter height ~41% on the
  close-combat shots (geometric limit of a 252 px fighter at 1.28×
  zoom).


## Revision 7

Gemini audited Rev 6 at 64% (NOT READY, #15–#40 range) with 4 blockers;
all 4 are fixed here, verified by pixels.

- **Blocker 1 — 02-block contact gap (shots.js, render-fighter.js,
  vfx.js):** block spacing tightened 170 → 150 px (p1x 725 → 710,
  p2x 555 → 560); Mara's guard re-posed so both hands grip the
  mid-shaft held diagonally (~60°) across her chest, and the shaft
  now passes exactly through the shield centre (pole from
  (hip.x+4, hip.y−12) to (hip.x+86, hip.y−152) crosses local x=+52
  at local y=−201.6 = shield centre); the bronze fork rises above
  the shield, clear of Tark's fist. The orange arc inside the shield
  cup and the 6-dot orange trail across the gap are deleted; two
  short tapered molten-amber speed arcs now curve behind Tark's
  advancing gauntlet only (new `fisttrail` particle at the gauntlet).
  Pixel proof: 0 neon-orange px on Mara's side of the shield plane
  (x>719); 0 in the true gap (x 675–720); the 19 remaining orange px
  are the gauntlet's own molten fissures at its front edge (x 660–
  675); 70 brown shaft px at the shield centre; 674 amber px in the
  fisttrail zone; 239 dark-grey gauntlet px touching the shield's
  left edge.
- **Blocker 2 — Tark's plank arm & box-slump (render-fighter.js):**
  KO pose rebuilt — torso narrowed 0.62× (kills the 126 px flat
  horizontal top edge), hip→chest axis 38.5° from vertical
  (shoulders clearly higher than hips), head bowed below the
  shoulder line, front knee bent with foot planted, rear shin flat
  on the tiles, front arm braced onto the resting gauntlet with a
  10·s enforced elbow bend, rear arm relaxed along his side, rear
  vambrace shortened (±10·s → ±7·s). Slam-recovery torso leaned to
  ~50° (chest lean+62, torsoLen·0.75), head on the collar, front
  hand moved forward to (96, −28) so the arm angles down-forward
  with a 14·s enforced elbow bend (~147°) and the gauntlet plants
  at the crater's edge, rear arm tucked up-back for balance.
  Grounded arms narrow 0.8×. Pixel proof: KO crimson torso bbox
  131 × 138 px (taller than wide — a column, not a slab), top edge
  sloping down-forward; winner crop shows a readable kneeling
  defeated warrior at full size and thumbnail.
- **Blocker 3 — 01-cover muddy impact (vfx.js, render-fighter.js):**
  the heavy black stroke is removed from the hit star; the impact
  is now a molten-orange outer flare star (size 46) → gold 8-point
  star (34) → pure-white core (22), with the twin bronze prongs
  piercing the bright centre. The two backward thrust-cone
  triangles are replaced by one short tapered gold cone hugging the
  forward blade end (46 px). The attack trail arc moved to the
  forward half (angles −1.1…+0.5, was π−1.1…π+0.5) so it no longer
  sweeps back across Mara's thigh. Ember flecks and recoil shards
  are biased up/right behind Tark's back/shoulders. Pixel proof:
  star core mean RGB (247, 163, 68); 0 pale-yellow px on Mara's
  thigh; 0 bright-gold px on Tark's thigh.
- **Blocker 4 — casting hand, scarf, tassel (render-fighter.js):**
  wave pose front hand extended to chest.x+52, chest.y−32 (~53 px
  out in front of her chest) with a pale-gold casting glint at the
  palm; rear hand holds the glaive swept behind her shoulder.
  Mara's scarf is now a tapered filled S-wave ribbon band
  (13 → 3.5 px, antique gold #e0b44c, ink outline, shaded underside
  fold, second thinner sash ribbon) with per-pose endpoints
  (streaming back in lunge, whipping up in block, curling down-back
  in cast, billowing in win). A 3-segment crimson silk tassel helper
  now hangs from the bronze collar in every weapon branch — cover,
  block, spacing, win, and KO. Pixel proof: 170 skin px in the
  casting-hand zone; 115 antique-gold scarf px behind Mara in
  spacing; 259 crimson tassel px at the spacing glaive; 450 crimson
  px at the cover impact; 357 crimson px at the planted fork in
  winner.
- **Further improvements:** Mara's forearm gets a dark indigo
  sleeve-rim shadow separating it from her chest; her win rear hand
  sits clearly on her sash; both heads gain hair highlights and
  Tark's brow thins (3·s → 2.5·s). 03-spacing crater cracks are now
  zig-zagging tapered fissures with glowing amber interior veins,
  and the steam is brighter (alpha 0.45 → 0.6, size 6 → 7). Stage:
  soft warm radial firelight glow on the tiles in front of the kiln
  firebox, pottery rim highlight sharpened (0.55 → 0.75). Winner:
  3 drifting embers rise past Mara's victory stance. HUD: timer
  medallion gains a subtle vertical bevel highlight; COUNTER! / 2
  HIT pills gain a drop shadow.
- **Verification:** node --check clean on all 5 edited files;
  combat suite 22/22; playtest CLEAN (0 console/page errors, 0
  network requests; cover round 3 hitstop 9 timer 58 p2hp 389,
  block Mara blockstun timer 74, spacing 1 projectile timer 66,
  winner matchEnd Tark 0 HP timer 41); dossier deterministic
  (main.ts run twice with MAKEFUN_OUTPUT_DIR, diff -r empty);
  dossier text 141,609 / 163,840 B (22,231 B headroom); dossier.json
  868,693 B; game/ 140,607 B; all 4 shots 134–137 KiB. Visual
  inspection (full size, crops, contact sheet + thumbnail): luminous
  borderless cover star with visible fork blades and Tark's face
  clear; block contact reads fist → shield → shaft → fork with no
  gap; casting hand open toward the wave; KO reads as a kneeling
  defeated warrior; banner gap still 45 px; no C-arc on Mara's
  torso; zero HUD overlap, zero text-over-head, zero
  weapon-through-text. Residual: Mara's scarf is still thin at
  thumbnail scale (now a real ribbon, not sticks); fighter height
  ~41% on the close-combat shots (geometric limit of a 252 px
  fighter at 1.28× zoom); Tark's slam-recovery arm is a braced
  near-vertical arm by design (it bears weight on the gauntlet),
  with a visible ~147° elbow kink.

## Revision 8

Gemini audited Rev 7 at 73% (NOT READY, #10–#25 range — "one tight
polish pass away from clearing 80–85%") with 4 blockers; all 4 are
fixed here, verified by pixels.

- **Blocker 1 — 02-block gauntlet-through-shield & ~22 px fist-to-
  shaft gap (vfx.js):** block spacing is NOT changed (150 px kept —
  the relative geometry is spacing-invariant: the hit connects on
  the same first active frame either way), so the fix is the shield
  itself: the shield particle size 40 → 48, moving the crescent rim
  onto the gauntlet nose (pre-fix the gauntlet nose sat at screen
  ~668 with the shield centre at 719, r ≈ 51 screen ≈ 40 world).
  Pixel proof (row scan): at y=385 the gauntlet dark fill ends at
  x=648, its light rim at 654, and the bright cyan core now sits at
  660 — a 6 px core-to-fist gap bridged by the translucent glow
  band (which spans ~646–674 and touches the fist); at y=395 the
  core is at 666 vs the rim at 654. Zero gauntlet px cross right of
  the shield arc; 77 brown shaft px at the shield centre; 0
  neon-orange px on Mara's side. The block-shield crop reads
  fist → shield → shaft with no visible air gap.
- **Blocker 2 — Mara's hollow "teacup-handle" scarf loop
  (render-fighter.js):** the two converging black-outlined ribbons
  are replaced by ONE continuous solid-filled antique-gold silk
  band (tapered 13 → 3.5 px, delicate dark-ochre edge #7a5418 at
  1.2 px, shaded underside fold) plus a separate shorter dark-gold
  (#b98a3e) underside tail ending at 0.55× the main tip so the two
  never reconnect into a closed hollow loop. In 01-cover the
  scarf's trailing curve is lifted ~16 px (endY 4 → −12, lift
  −10 → −24, dip 16 → 2) so it streams in open grey mountain space
  above the back end of her horizontal glaive shaft. Pixel proof:
  90 antique-gold scarf px behind Mara on the cover; 0
  antique-gold px at the glaive butt (scarf clear of it); no closed
  hollow gap in any shot (verified visually at full size and
  thumbnail). Note: pale-cream counts in the scarf zones are
  meaningless — the background mist #efe3cf matches the old second
  ribbon #f2ead6 — so the single band was judged visually.
- **Blocker 3 — 01-cover glaive blades swallowed by the starburst
  (render-fighter.js, vfx.js):** the impact draw order is split
  into two passes — `drawVfx(ctx, state, layer)` with the outer hit
  stars (molten-orange 46, gold 34) and ALL ground dust carrying
  `behind: true` so they render before the fighters, while the
  white core, sparks, shield, diamonds, and projectiles stay in the
  front layer. The twin bronze crescent prongs are now drawn OVER
  the outer glow and pierce into the bright white core, and the
  crimson tassel anchor is moved one wrap-ring back along the shaft
  (tipX − dx·30·s instead of 8·s) so it streams clear of the
  starburst. Pixel proof: bronze inside the star bbox 2,050 px
  (was 1,642 in Rev 7, +25%); 174 crimson tassel px streaming
  down-left of the star edge; star core mean RGB (238, 155, 63);
  0 pale-yellow px on Mara's thigh; 0 bright-gold px on Tark's
  thigh.
- **Blocker 4 — Tark's "arm growing out of beard" & flat 03-spacing
  back (render-fighter.js):** a crimson deltoid cap (r=9.5·s, iron
  rim arc) is drawn over the top of Tark's grounded bare bicep in
  both 03-spacing and 04-winner, and his bowed chin/beard is
  tucked slightly clear of the shoulder line (KO head at
  chest.x+20, chest.y−headR+12). The top of the grounded bicep is
  narrowed 15% (×0.85) with a curved muscle/shadow contour along
  the inner elbow. In 03-spacing the slam-recovery torso is tilted
  ~15° more upright (chest lean+44, torsoLen·0.85 — back line
  40° → ~25° from vertical) with the rear arm angled back-up
  (backHand −44, hip.y−48) so the grey vambrace reads as a natural
  forearm. Pixel proof: spacing shoulder scan at x=854 shows
  skin → tan → dark beard → crimson cap band (452–480, 28 px) →
  crimson torso; Tark's crimson torso top edge now varies (left
  436, mid 450, right 431 — no longer flat); KO torso bbox still
  131 × 138 px (a column, not a slab).
- **Further improvements:** 03-spacing steam is rebuilt as 3 wispy
  ivory (#f4faf4) S-curl ribbons (5 tapering circles along a sine
  rise, particle size 7 → 14, alpha 0.5 → 0.72) — visible now
  (115 loose-ivory px in the steam zone vs 18 in a control zone,
  up from 0). 01-cover skid dust now renders behind Mara's boot
  layer (dust particles carry `behind: true`) and drifts further
  left behind her heel; her gripping front forearm is lengthened
  +8·s along the shaft. 04-winner: rear hand rests on her sash
  (−16, hip.y−14) with a rounded 0.75× elbow disc, and her lead
  hand shows clean wrapped fingers around the planted shaft (348
  skin px at the grip). 01-cover: Tark's trailing back arm extends
  ~10 px outward-downward (−40, chest.y+42), and an ultra-subtle
  warm corner vignette (radial gradient 0.72 → 1, 8% darkening at
  the extreme corners, cover only) is added. The rear vambrace is
  narrowed (15·s → 11·s, ±7·s → ±5·s) so it reads as a band on the
  forearm, not a grey fin.
- **Verification:** node --check clean on all edited files;
  combat suite 22/22; playtest CLEAN (0 console/page errors, 0
  network requests; cover round 3 hitstop 9 timer 58 p2hp 389,
  block Mara blockstun timer 74, spacing 1 projectile timer 66,
  winner matchEnd Tark 0 HP timer 41); dossier deterministic
  (main.ts run twice with MAKEFUN_OUTPUT_DIR, diff -r empty);
  dossier text 145,742 / 163,840 B (18,098 B headroom); dossier.json
  871,473 B; game/ 144,673 B; all 4 shots 132–137 KiB. Visual
  inspection (full size, crops, contact sheet + thumbnail): cover
  starburst with gleaming fork blades and streaming tassel; block
  contact reads fist → shield → shaft with the shield touching the
  fist; scarf is a single solid band in all 4 shots; Tark's
  grounded arm is separated from his beard by the crimson cap;
  03-spacing back is tilted upright with visible steam curls;
  winner banner gap still 45 px (bun top 314, banner bottom 269),
  planted fork tip 99 px below the banner, 232 crimson tassel px
  on the planted glaive; zero HUD overlap, zero text-over-head,
  zero weapon-through-text. Residuals: the shield core sits 6–12 px
  from the gauntlet's front face across rows (the translucent glow
  bridges it and the crop reads as contact; pushing the arc
  further left would re-clip the fist, the exact Rev 7 defect);
  Tark's slam-recovery arm is still a long braced arm by design
  (now with a visible ~145° elbow kink); fighter height ~41% on
  the close-combat shots (geometric limit of a 252 px fighter at
  1.28× zoom); the rear vambrace still reads as a grey bar on his
  back at thumbnail scale, though narrower and angled.

