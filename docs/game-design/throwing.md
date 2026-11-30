# 6.7 Throwing and flight

> **28 November 2026.** The beach ball uses its Owner physics for live throws. The Boathouse supplies one shared frisbee. Grab or catch it with Interact, hold Use to aim and release to throw. The holder publishes its pose and velocity. Another visitor can catch it in flight. A remaining visitor takes over its glide when the owner leaves. Classic item flight and shared gift pickup below are historical.

If a wall leaves too little room to release the ball or disc, the aim dots disappear and the toy stays in hand.

- **What and how it plays.** The generic item landing rules below describe the retired classic flight. Hold to charge (a meter and a dotted aim preview show), release to throw. One module
  (`throw.ts`) aims, charges, previews and launches everything you hold, the ball included; each kind has a profile of
  numbers (`throw-curve.ts`). The preview follows each thing's own flight, so the ball's dots follow the ball's linear
  damping. Everything but the ball flies on a scripted path that bounces off scenery up to 6 times and comes to rest; a thing that lands in
  water is lost; a seed plants itself where it lands. The frisbee is thrown flatter and glides: lift with airspeed,
  heavy drag and a fade to the left as it slows.
- **Controls.** Click or pad RT (hold, release); pad B puts a wind-up away; touch Toss.
- **Sync kind (retired classic flight).** Local flight, Lockstep landing. The thrower computes the path and submits `gift.toss` with the launch
  and the landing cell; every client replays the flight from the launch; only the landing is shared state.
- **Tuning** ([src/physics/flight.ts](../../src/physics/flight.ts), [src/player/throw-curve.ts](../../src/player/throw-curve.ts)). Throws leave
  from head height (the ball from the hand), aimed at a point 30 m along the camera and a little high, a full charge in
  0.9 s, plus half your velocity and a small lift (1.5 m/s up, frisbee 0.5).
  Power 8 + 20 × charge (frisbee 9 + 15 × charge) m/s. Drag 0.002/m; frisbee lift 0.05 per (m/s)², max 0.85 g, drag
  0.009, fade 1.6 m/s² below 18 m/s. Bounce keeps 30 % into the surface and 55 % along it (frisbee 12 % and 80 %);
  rests under 2 m/s on a surface flatter than about 53°. Max 8 s of flight.
- **Files.** [src/player/throw.ts](../../src/player/throw.ts), [src/player/throw-curve.ts](../../src/player/throw-curve.ts), [src/physics/flight.ts](../../src/physics/flight.ts), [src/player/hands.ts](../../src/player/hands.ts).
- **Known issues and limits.** Paths on different machines only need to look alike (raycasts use the physics engine).

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
