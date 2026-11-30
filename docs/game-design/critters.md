# 6.10 Critters

Critters are Local cosmetics (Math.random allowed). The crossing visitor's pass is timed from the room clock. The fish and gulls belong to the classic island: they are in the scene and updated only while the player is within 160 m of its centre (out past 190 m), see [classic-zone.ts](../../src/island/classic-zone.ts).

At the six outer places, a nearby friend's movement can disturb local animals. Birds lift, schools scatter, and crabs and bark gliders scuttle. Each reacting group can sound once at its site. Flutters, moths and glow-motes stay silent. A jump between distant presence snapshots does not count as an approach. Classic fish, gulls and fireflies hold their resting poses with reduced motion.

Home's minnows follow the live swell at 0.065 m depth with the silver sardine shape. Home and Ring flutter spans use scales of 0.52 and 0.56. The White Wall gulls spread 2.1-scale wings and escort trains in a lane centred 12 m from the track.

| Critter | What | Numbers |
|---|---|---|
| Fish | A boids school in water at least 0.4 m deep (the sea or the cave pond); scatters from swimmers and a splashing ball. | 36 fish, 1.8 m/s cruise, 6 m/s flee, scare within 3.5 m. |
| Gulls | Idle and peck on the sand, burst up when a player runs at them (3 m/s or more within 4.5 m) or the ball lands within 5 m, circle 6 to 12 s, resettle. | 7 gulls, 7 m/s, circle radius 8 to 14 m, 6 to 10 m up. |
| Fireflies | Blinking lights around the meadow and over grass at night. | 60, shown when daylight is under 0.35. |

Home, the Quarry and Ring Island hold resting poses under reduced motion, including wings and tails. In ordinary motion each roost, school or Quarry colony site can sound once when its animals first react. Flocks make a soft wing burst, fish a water plip, and lizards a dry scuttle. A distant site can stay alarmed while a nearby site starts its own cue. Flutters are silent. These local cues reach 18 m on ambience at −18 dB before the bus trim. A habitat can sound again after 3.5 s for birds, 2.5 s for fish or 2 s for scuttles. All share a 0.45 s gap and two concurrent voices. Mute, locked audio and reduced motion suppress the cues.

On Home, [Placeholder: Gorge Minnows] school in the gorge and west cove, [Placeholder: Ridge Gulls] roost along the Camp, gorge and shore, and [Placeholder: Meadow Flutters] drift at the clearing and river edges in daylight. Swimmers and a ball moving faster than 0.6 m/s within 3.5 m scatter the school, runners lift the flock, and walkers stir the clearing. Moving trains and the ball disturb nearby groups. The flock also responds to the track layer waking and nearby tree work.

The [Home feature](../../src/features/critter-home.ts) mounts within 260 m and sleeps beyond 300 m. Full Detail draws up to 40, 12 and 38 instances respectively. Reduced Detail halves each population and disables their shadows.

At Split-rock Works, [Placeholder: Quarry Swifts] wheel above the rim when a train passes, a runner approaches or a seam opens. [Placeholder: Seam Lizards] dart aside and hide when runners come within 4 m or trains pass. When the lap joins, both react to trains from either original line. The two local pools hold 24 and 36 animals at full Detail, half on reduced Detail. They mount within 105 m of the works area centre and sleep beyond 125 m.

On Ring Island, [Placeholder: Crossing Gulls] lift from shore rocks and the outer ends of finished bent caps, then bank alongside incoming trains. [Placeholder: Reef Dartfish] scatter from swimmers and ball splashes. [Placeholder: Clover Flutters] rise as players pass quickly across the meadow in daylight. Full Detail has up to 16, 36 and 28 instances respectively. Reduced Detail halves each population and removes its shadows. The groups mount within 495 m of the area centre and sleep beyond 530 m.

At High Gorge, [Placeholder: Canyon Swallows] circle and dive through the split, flaring up near fast passes and trains emerging from the incline. [Placeholder: Split-Water Fish] dart away from swimmers, ball splashes and moving engines by the halt. Each fish follows the swell with its centre 0.065 m below the local surface, so its back shows from the platform. Its fish keep turning away as a swimmer passes through. Full Detail draws 18 and 36 respectively. Low Detail halves both populations and disables shadows. Reduced motion holds both groups still.

At Bell Rock, [Placeholder: Skerry Terns] roost on the lower shore rocks and upper bay lip, rising when a train on either level passes. [Placeholder: Tide-Pool Minnows] follow the swell between the lower bents and scatter from plunging players, swimmers and passing lower trains. Full Detail draws 18 birds and 36 fish. Low Detail halves each group and disables critter shadows.

Files: [critter-fish.ts](../../src/features/critter-fish.ts), [critter-gulls.ts](../../src/features/critter-gulls.ts),
[critter-fireflies.ts](../../src/features/critter-fireflies.ts). Related research:
[research/creature-ai-and-ecosystems.md](../research/creature-ai-and-ecosystems.md).

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.

At Canopy, [Placeholder: Canopy Flutters] rise in the glide wake around the mother trunks. [Placeholder: Bark Gliders] hop up the bark as a player nears. An inbound bay train lifts the drift beside the halt and sends [Placeholder: Cleft Swifts] wheeling wider and higher over the mouth. Full Detail draws 40, 12 and 16 respectively in three pools. Low Detail halves each group and disables critter shadows. Reduced motion holds the poses still.

Inside the West hood and its return, [Placeholder: Cave Glow-Motes] drift above the rails. A runner underneath or an approaching cave train makes them brighten and swirl. At Saltpan, [Placeholder: Saltpan Skitter-Crabs] scuttle sideways across the pale crust and wet shore rim when a player walks close. They stay clear until the player leaves their home spot. An approaching train stirs the crabs beside the halt. Each habitat releases its pool on departure. Full Detail shows 40 motes or 20 crabs. Low Detail halves each count and keeps the glow. Reduced motion holds both species still and keeps the motes at their baseline brightness.

At Port Quay, [Placeholder: Harbour Pelicans] roost on the seaward lip of the timber-faced quay wall. An approaching train or a runner on the wall lifts them into a slow glide over the basin. [Placeholder: Basin Sardines] school just below the water, flashing and splitting when a player dives among them or a beach ball splashes nearby. Full Detail draws eight birds and 56 fish in two pools. Low Detail halves both groups and turns off bird shadows. Reduced motion holds the resting poses and colours steady.

At the White Wall, [Placeholder: Chalk Gulls] wheel along the six chalk faces and peel away to pace an approaching train. On the deep span, [Placeholder: Deep-Span Fish] dart sideways beneath the passing shadow. Each resident flock has 16 birds and the school has 56 fish. Low Detail halves each count and removes shadows. Reduced motion holds the formations still.

At Lantern Notch, [Placeholder: Lantern Moths] circle the yellow post and drift into the arch opening in daylight. Walk up to the post and their orbits widen. Once the lantern is collected, the moths drift into the arch opening. [Placeholder: Arch Swifts] wheel along the limestone shoulders and sweep through the opening alongside an arriving train.

On the causeway from Bell Rock to Original Island, [Placeholder: Causeway Mullet] swim in a silver school beside the bents. An approaching engine parts the school into two streams before the fish draw together again.

On the Home–Ring crossing, a broad ray [Placeholder: Tide-Crest Manta] rises beside the sea bents for 35 seconds on a four-minute loop. Its back breaks the surface while its belly stays in the water. Friends see the same pass from the room clock. During a disconnect the visitor continues from the last room tick until the connection returns. Ten droplets lift around its wings and nearby listeners hear a soft rush of water. Low Detail retains the silhouette. Reduced motion holds the ray at the midpoint of its surface pass for the window and suppresses the spray and sound.
