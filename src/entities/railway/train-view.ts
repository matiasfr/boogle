import type { ModernEra } from './engine.ts';
// Local train presentation. Server rows and the shared mover clock alone choose the decks' poses.
import * as THREE from 'three/webgpu';
import { seatMarker } from './seat-marker.ts';
import { railwayMirror } from '../../world/game-world.ts';
import { playerCarId, benchPlaces } from '../../sim/seats.ts';
import { addPingHint, nearPingDeck } from '../../player/ping-hints.ts';
import type { RailwayAdapter } from '../../adapters/railway-session.ts';
import type { RailwayAccepted } from '../../adapters/railway-effects.ts';
import type { OwnedView } from '../../render/owned-view.ts';
import type { Platform } from '../../physics/platforms.ts';
import { aboard, carry, toPlatform, fromPlatform } from '../../physics/platforms.ts';
import { instantiate } from '../../prefab/instantiate.ts';
import { FIXED, PLAYER_R, reducedMotion, SCENERY_GROUP } from '../../constants.ts';
import { camera } from '../../render/scene.ts';
type CabFace = import('./engine-kit.ts').CabFace;
import { giftBundle, giftTrip, workGiftTrip } from './gift-deck.ts';
import { createPennant } from './works-signal.ts';
import { roomWorks } from '../../sim/railway-queries-room.ts';
type LinePoint = import('../../place/layout.ts').LinePoint;
import { raycastClosest, rayHit, setShapes, stepAlpha, teleport, type Shape } from '../../physics/engine.ts';
import { me } from '../../player/player.ts';
import { remotes } from '../../netplay/net.ts';
import { createWakePresentation } from '../../render/wake-presentation.ts';
import { emit } from '../../render/particles.ts';
import { whistle, chuff, thump, bell, cordPull, clank } from '../../render/machine-sfx.ts';
import { dustRing } from '../../render/particle-effects.ts';
import { GOLD_ROPE } from '../../render/gold-rope.ts';
import {
  LINE_HALTS,
  TRAIN_PHASE,
  TRAIN_HOME,
  trainAlong,
  trainDir,
  trainWakeAt,
  trainRequestable,
  trainEngineEra,
  type RailTrain,
} from '../../sim/railway-train.ts';
import { LINE2, RAIL_LINES, RAIL_TRAINS, RAIL_HALTS } from '../../sim/railway-lines.ts';
import { LINE2_STATIONS } from '../../sim/railway-line2-layout.ts';
import { STEEL } from '../../sim/railway-ring-layout.ts';
import { routeAhead } from '../../sim/railway-queries-trade.ts';
import { TRADE, lineRoute } from '../../sim/railway-trade-layout.ts';
import { WORKS } from '../../sim/railway-works-layout.ts';
import { line2Active, line2Trains } from '../../sim/railway-queries-line2.ts';
import {
  boiler as boilerRow,
  aperture,
  rail as railRow,
  train as trainRow,
  works as worksRow,
} from '../../sim/railway-rows.ts';
import {
  railTrainAsked,
  railTrainHeld,
  trainStops,
  railPlatformEnd,
  railCallPlatform,
} from '../../sim/railway-queries-trains.ts';
import { COACH_SEATS } from './coach-kit.ts';
import { spareFlights } from './halt-yard-flights.ts';
import { gorgeRiderPlatform } from './rider-platform.ts';
import { coachStepAmount, poseCoachSteps } from './coach-motion.ts';
import { gorgeStop, runLine } from '../../sim/railway-lap.ts';
import { QUARRY_LOADER, line2Lat, endMergeM, departureHalt, sidingOffset, onSiding } from './line2-path.ts';
import { isRowLine, rowLat } from './row-path.ts';
import type { Car } from './car.ts';
import { BOTTOM, carAlong, carPath, mirroredLat, poseOnPath } from './car-path.ts';
import type { CarRole } from './cars.ts';
import {
  KIT_FLATBED,
  KIT_FLATBED_LOOK,
  STEEL_CAR,
  ridesOn,
  consistOf,
  consistBounds,
  roleIndex,
  offsetOf,
  wearsLong as rowLong,
  wearsTail as rowTail,
} from './cars.ts';
import {
  CAR_BUFFERS,
  ENGINE_BUFFERS,
  couplingCapacity,
  deckAt as vehicleDeck,
  trainPlaces,
  type Vehicle,
} from './car-spacing.ts';
import { createCouplings } from './couplings.ts';
import type { TrainAhead } from './path-refuge.ts';
import type { Interactable } from '../../player/hands.ts';
import { createBoxBatch, footingParts, footingFrame } from './works-box-view.ts';
import { createKitBoard, kitMarks, legKitFlight } from './kit-board.ts';
import { legYardFlight, legYardSpot } from './leg-yard.ts';
import { RAIL_LEGS, legRack } from '../../sim/railway-route.ts';
import { LEG_KIT_MOST, legKitDrop, legRow, legsServed } from '../../sim/railway-queries-route.ts';
import { ROW_LINE, isTradeLine } from '../../sim/railway-route.ts';

const BRASS = '#c79a3e';
/** Steel, the island's orange (ring-island/view.ts, ring-steel/view.ts). */
const STEEL_BLOCK = '#e8742c';
/** Far Head's stop on line 2: its facing crossover is the line's end until the pier is laid. */
const FAR_HEAD = 2;
/** The Railhead's stop on line 2: where the wagon's ring footings come off. */
const RAILHEAD = 4;
/** Whether line 2's open end (its last open stop) turns trains on a crossover (Ring Island's; the greybox route's High
 * Gorge): a train leaving it crosses out to the offset track there. Far Head's is read on its own (FAR_HEAD). */
const crossoverEnd = (stops: readonly number[]) =>
  RAIL_LINES[LINE2]!.halts[stops.length - 1]?.end?.kind === 'crossover';
/** The passenger car's upgrade (roof, lamps; assets/src/passenger-car.py `car_upgrade`) is built and switched off: no
 * upgrade rule exists yet. The hook is here: pass what the room says about the car's upgrade in its place. */
const PASSENGER_CAR_UPGRADED = false;
const LAMP = { on: '#ffa31a', off: '#4b3a22' } as const;
/** The hold lamp (docs/plans/generic-lines.md, 4): red beside the stop lamp while the train stands held by the block
 * ahead or the headway at an end, doors open; out the moment it goes. */
const HOLD = { on: '#ff3b2a', off: '#3e2420' } as const;
/** Seconds for a footing to hop between a rack and its carrier. */
const FOOT_HOP_S = 0.9;
/** The cab doors' default (docs/agent-calls.md): each swings out about 100° on its back post in 0.25 s when any
 * player is within 1.2 m of its doorway, and shuts 0.6 s after the last one leaves. A local view of positions every
 * tab already has: no state, op or presence of its own, and never solid. */
const DOOR = { open: (100 * Math.PI) / 180, swingS: 0.25, near: 1.2, holdS: 0.6 } as const;
/** Parked (owner, 10 November: "I don't think the engine needs to open its doors when we walk in yet"): the doors
 * stay shut as drawn; true brings the swing back. They were never solid, so walking in doesn't wait on them. */
const DOORS_SWING = false;
/** The cab's cutaway (owner, 11 November: with Buddy in the cab the follow camera saw its back wall), the rooms' recipe
 * (src/entities/town/rooms.ts): while you're inside a cab (engine.ts, `inEngineCab`), its roof lifts off and each wall on the camera's
 * side sinks to a kerb, on your tab alone. Colliders stay; a shadow-only shell keeps the cab's shade. Someone watching
 * from outside sees the cab whole, on theirs. Local: positions every tab already has, no state, op or presence. */
const CUT = {
  reveal: 0.24, // s for a wall or the roof to get out of the way (instant with reduced motion)
  nearWall: 0.8, // m inside a wall: a camera this close to it, or past it, has it cut away
  farWall: 1.5, // and it comes back only this far inside: no flicker at the line
  kerb: 0.1, // of a wall's height left standing, so the cab's outline still reads
  lift: 3, // m the roof rises as it goes
} as const;
type FootPlace = (k: number, out: THREE.Vector3) => THREE.Vector3;

export async function createRailwayTrains(
  adapter: RailwayAdapter,
  owner: OwnedView,
  depotPlace: (k: number, out: THREE.Vector3) => THREE.Vector3,
  homeBins: readonly THREE.Vector3[],
  quarryLogBin: () => THREE.Vector3,
) {
  const [layout, rail, look, kit, wagon, crates, load, pieces, sounds, engineKit, carKit, shape, folk, land, { flat }] =
    await Promise.all([
      import('../../place/layout.ts'),
      import('./rail-kit.ts'),
      import('../../place/look.ts'),
      import('../../place/look-kit.ts'),
      import('../../render/wagon-look.ts'),
      import('../../render/crates.ts'),
      import('./train-load.ts'),
      import('../../place/pieces.ts'),
      import('../../render/fanfare.ts'),
      import('./engine-kit.ts'),
      import('./car-kit.ts'),
      import('./engine.ts'),
      import('../../place/folk.ts'),
      import('../../place/land.ts'),
      import('../../render/flat.ts'),
    ]);
  // The mark (boiler-first-choice plan, step 8): the gold rope it was hauled on stays lashed round each fitted boiler,
  // two rings and a knot in the rope's own material (shared with the rope; never disposed here).
  const lashMaterial = flat(GOLD_ROPE, 0.7);
  let clock = -1,
    answerPending = false,
    secondVisible = false;
  // The footing wagon, a fourth car behind whichever of line 2's trains it couples to (the sim's `wagon`, per row);
  // it waits under the land until then.
  owner.cleanup(() => RAIL_TRAINS.forEach((_, slot) => folk.folk.setRiders(slot, 0, null)));
  const up = new THREE.Vector3(0, 1, 0);
  const axleMarks: [number, number] = [0, 0];
  const engineFrame = { x: 0, z: 0, yaw: 0, hx: 0, front: 0, back: 0 };
  const wagonRock = new THREE.Group();
  // One train a RAIL_TRAINS slot (v26: line 1's, then line 2's two), each posed on its line from its own row.
  const trains = RAIL_TRAINS.map(({ line, cargo: workTrain }, slot) => {
    let bodySpec: typeof shape.STEAM_ENGINE | (typeof shape.MODERN_ENGINES)[ModernEra] = shape.STEAM_ENGINE;
    const consist = consistOf({ line, wagon: false, steel: false, workTrain });
    const model = look.LOOK.kit
      ? kit.trainLook(consist, () => false, owner, engineKit, line === LINE2 ? 'answer' : 'train')
      : wagon.wagonLook(consist, false, owner);
    if ('step' in model) owner.animate(model.step, 8);
    const cars = consist.map(({ spec, role }, n) => {
      const car = rail.makeCar(
        spec,
        model.cars[n]!,
        () => {
          if (slot === 0 && role === 'engine') step();
        },
        {},
        owner,
      );
      car.platform.id = `railway:train${slot}-${n}`;
      car.platform.shared = true;
      car.speedLimit = 30;
      return car;
    });
    const carByRole = (role: Parameters<typeof roleIndex>[1]) => cars[roleIndex(consist, role)]!;
    const meshByRole = (role: Parameters<typeof roleIndex>[1]) => model.cars[roleIndex(consist, role)]!;
    const rider = consist.some((c) => c.role === 'rider') ? carByRole('rider') : null;
    if (rider) {
      for (const prefab of ['railway.coach-body', 'railway.coach-underframe'] as const)
        instantiate(
          prefab,
          { id: `train${slot}:${prefab}`, prefab, pos: [0, 0, 0], parent: rider.platform.id },
          { owner, parent: { platform: rider.platform, root: rider.rock, frame: rider.rock } },
        ).setEnabled(true);
    }
    const coachSteps: THREE.Object3D[] = [];
    rider?.rock.traverse((part) => {
      if (part.name.startsWith('coach_step_')) coachSteps.push(part);
    });
    // The engine is a compound (docs/plans/engine-previz.md, "Collider"): its deck box is the frame and footplate up to
    // the cab floor, and the cab's walls either side of each doorway, its roof, steps and (once fitted) the boiler stand
    // on it. Its decks are stacked: you ride the floor, the boiler's top or the roof, whichever your feet are on.
    const engine = carByRole('engine'),
      centre = -engine.rock.position.y; // the body's centre over the rail line
    const solid = (b: ReturnType<typeof bodySpec.solids>[number]): Shape => ({
      kind: 'box',
      hx: (b.x[1] - b.x[0]) / 2,
      hy: (b.y[1] - b.y[0]) / 2,
      hz: (b.z[1] - b.z[0]) / 2,
      offset: { x: (b.x[0] + b.x[1]) / 2, y: (b.y[0] + b.y[1]) / 2 - centre, z: (b.z[0] + b.z[1]) / 2 },
    });
    const deck: Extract<Shape, { kind: 'box' }> = {
      kind: 'box',
      hx: engine.spec.hx,
      hy: engine.hy,
      hz: engine.spec.hz,
    };
    // The low rectangular water tank sits around the work engine's barrel, forward of the cab doors.
    const tankTop = shape.ENGINE_BOILER.y + 0.12;
    const tankBack = bodySpec.cab.zFront + 0.12;
    const tankFront = shape.ENGINE_BOILER.zFront - 0.16;
    const tankWidth = engine.spec.hx - 0.08;
    const tankSolids: Shape[] = [];
    if (workTrain) {
      const h = tankTop - bodySpec.cab.floor;
      const tank = new THREE.Mesh(new THREE.BoxGeometry(2 * tankWidth, h, tankFront - tankBack), flat('#695744', 0.55));
      tank.position.set(0, tankTop - h / 2, (tankFront + tankBack) / 2);
      owner.add(tank);
      meshByRole('engine').add(tank);
      tankSolids.push({
        kind: 'box',
        hx: tankWidth,
        hy: h / 2,
        hz: (tankFront - tankBack) / 2,
        offset: { x: 0, y: tank.position.y - centre, z: tank.position.z },
      });
    }
    let fitted = true;
    const fit = (on: boolean) => {
      fitted = on;
      setShapes(engine.body, [deck, ...bodySpec.solids(on).map(solid), ...tankSolids]);
    };
    fit(false);
    engine.platform.topAt = (x, z, feet) => {
      const y = feet === undefined ? -Infinity : feet + centre;
      const top = bodySpec.deckAt(x, z, y, fitted);
      return (
        (workTrain && Math.abs(x) <= tankWidth && z >= tankBack && z <= tankFront && y >= tankTop - 0.3
          ? Math.max(tankTop, top)
          : top) - centre
      );
    };
    const crateDeck = crates.deck(meshByRole('kit'), () => {}, owner.root);
    // The kit car carries the cargo (the deck above): a freight car, loaded or empty, with stakes and boards and no seats
    // (owner, 10 November: "if there's cargo then it shouldnt have seats"). The players' car is the passenger car, a knifeboard of four seats.
    const fittings = wagon.cargoFittings(owner);
    // On the rock with the deck, as the passenger car's bench is: level boards on a pitched deck cross its planks.
    fittings.position.y = carByRole('kit').hy - carByRole('kit').rock.position.y;
    owner.add(fittings);
    carByRole('kit').rock.add(fittings);
    if (workTrain) {
      const front = carByRole('player');
      const boards = wagon.cargoFittings(owner);
      boards.position.y = front.hy - front.rock.position.y;
      owner.add(boards);
      front.rock.add(boards);
    } else {
      const car = carByRole('player');
      // The knifeboard (docs/plans/passenger-car-previz.md, Four): one back-to-back bench down the middle, two seats a
      // side, riders facing out over the halt decks. The fittings are the kit's (car-kit.ts); the bench has no solid,
      // so the aisle and a walk along the deck stay open, and Sit snaps you on, as the stools did.
      // On the car's rock, so the bench takes the deck's pitch on a grade and its shudder (owner, 10 November: "the
      // sitting and bench do not follow the normal of the rail"); the rock's origin sits under the mesh's.
      // Its own body (owner, 14 November: "clearly just overlaid on a cargo car ... those spokes that stick out"):
      // the fit brings an underframe, sides and steps, and takes the flatbed's rail rack off this car (car-kit.ts).
      const places = benchPlaces(slot);
      const reserved = seatMarker(owner, car.rock, 0.32);
      owner.animate(() => {
        const hold = railwayMirror?.synced() && railwayMirror.seats.hold(adapter.read.pid);
        const i = hold ? places.indexOf(hold.id) : -1;
        reserved.visible = i >= 0 && car.y > -30;
        if (reserved.visible) {
          const side = i < 2 ? 1 : -1;
          reserved.position.set(side * 0.45, car.hy + 1.02 - car.rock.position.y, side * (i % 2 ? 0.45 : -0.85));
        }
      }, 45);
      const fit = carKit.passengerCar(PASSENGER_CAR_UPGRADED, car.rock);
      fit.position.y = car.hy - carKit.CAR_DECK - car.rock.position.y;
      owner.add(fit);
      car.rock.add(fit);
      instantiate(
        'railway.car-bench',
        {
          id: playerCarId(slot),
          prefab: 'railway.car-bench',
          pos: [0, car.hy, 0],
          parent: car.platform.id,
        },
        {
          owner,
          parent: { platform: car.platform, root: car.mesh, frame: car.rock },
          gates: { open: () => car.y > -30 },
        },
      ).setEnabled(true);
    }
    // The fitted boiler: the same part that waits on its pedestal and is hauled on the rope (boiler-view.ts), set in
    // the engine's saddles with its back end in the cab as the backhead, and the gold rope lashed round it.
    const boiler = engineKit.makeEngineBoiler();
    boiler.add(engineKit.engineLashing(lashMaterial));
    const boilerGeometries = new Set<THREE.BufferGeometry>();
    const boilerMaterials = new Set<THREE.Material>();
    boiler.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || part.material === lashMaterial) return;
      boilerGeometries.add(part.geometry);
      for (const mat of Array.isArray(part.material) ? part.material : [part.material]) boilerMaterials.add(mat);
    });
    boiler.position.copy(engineKit.BOILER_CENTRE);
    owner.add(boiler);
    meshByRole('engine').add(boiler);
    // The longer boiler (ring-island-build2, V2): its body and boiler stand in for the short ones while the train's row
    // wears boiler 1 (`rail.install`, taken up at the Village). The cab, doors, drivers and collider are the short
    // engine's; the frame's extra 0.5 m ahead is drawn only.
    const long = engineKit.engineLong(lashMaterial);
    const longParts = [long.body, long.boiler, long.lashing];
    for (const part of longParts) {
      part.visible = false;
      owner.add(part);
      meshByRole('engine').add(part);
    }
    owner.cleanup(() => longParts.forEach((part) => part.removeFromParent()));
    // The stop lamp (docs/plans/works-late-game.md, step 1): amber on the cab's roof at its front, lit while the train
    // runs to a stop someone asked for, so the platform sees it is coming in. Out when it stops.
    const lampMaterial = new THREE.MeshBasicNodeMaterial({ color: workTrain ? '#ffb633' : LAMP.off });
    const stopLamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), lampMaterial);
    stopLamp.position.set(0, bodySpec.cab.roofTop + 0.08, bodySpec.cab.zFront);
    owner.add(stopLamp);
    meshByRole('engine').add(stopLamp);
    const { bundle, timber, stones } = giftBundle(owner, lashMaterial);
    bundle.rotation.y = Math.PI / 2;
    const bundleCar = workTrain ? 'player' : 'kit';
    bundle.position.set(0, carByRole(bundleCar).spec.top, carByRole(bundleCar).spec.hz - 0.45);
    meshByRole(bundleCar).add(bundle);
    const railBundle = new THREE.Group();
    const iron = flat('#63798b', 0.65);
    for (const offset of [-0.15, 0.15]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 1.65), iron);
      bar.position.set(offset, 0.16, 0);
      owner.add(bar);
      railBundle.add(bar);
    }
    railBundle.position.copy(bundle.position);
    railBundle.position.z -= 1;
    railBundle.visible = false;
    meshByRole(bundleCar).add(railBundle);
    const pennant = createPennant(owner);
    pennant.position.y = 3.3;
    pennant.scale.setScalar(0.45);
    pennant.visible = false;
    meshByRole('engine').add(pennant);
    const holdMaterial = new THREE.MeshBasicNodeMaterial({ color: HOLD.off });
    const holdLamp = new THREE.Mesh(stopLamp.geometry, holdMaterial);
    holdLamp.position.set(0.32, bodySpec.cab.roofTop + 0.08, bodySpec.cab.zFront);
    owner.add(holdLamp);
    meshByRole('engine').add(holdLamp);
    owner.cleanup(() => {
      stopLamp.removeFromParent();
      holdLamp.removeFromParent();
      stopLamp.geometry.dispose();
      lampMaterial.dispose();
      holdMaterial.dispose();
    });
    owner.cleanup(() => {
      boiler.removeFromParent();
      for (const g of boilerGeometries) g.dispose();
      for (const m of boilerMaterials) m.dispose();
      for (const c of cars) c.mesh.visible = false;
      // A cached kit model must not retain the retired physics/seat graph. Its wheel callback sees no parent.
      for (const c of model.cars) c.removeFromParent();
    });
    const solidLoad = load.solidTrainLoad(carByRole('kit'), crateDeck);
    // Steel's own car (docs/plans/fourth-car.md, V1), one a line 2 train, built as the wagon's car is: the last car
    // while the train's row wears the longer boiler, under the land otherwise. A flat deck you can stand on, no seats.
    // Garage step 4: on a trade line the same tail car is the Strong boiler's kit flatbed (role `cargo`, ./cars.ts),
    // coupled while the row wears Strong. `steel` names the tail car either way.
    const steelRock = new THREE.Group();
    const steel =
      !workTrain && (line === LINE2 || isTradeLine(line) || line === ROW_LINE.cave)
        ? rail.makeCar(line === LINE2 ? STEEL_CAR : KIT_FLATBED, steelRock, () => {}, {}, owner)
        : null;
    if (steel) {
      steel.platform.id = `railway:train${slot}-steel`;
      steel.platform.shared = true;
      steel.speedLimit = 30;
      owner.cleanup(() => {
        steel.mesh.visible = false;
        steelRock.removeFromParent();
      });
    }
    let modernBody: ReturnType<typeof engineKit.engineBody> | undefined;
    const locoRoot = meshByRole('engine');
    const steamParts = [...locoRoot.children].filter((o) => o !== stopLamp && o !== holdLamp);
    const models = new Map<ModernEra, ReturnType<typeof engineKit.engineBody>>();
    function setBody(era: ModernEra | undefined) {
      const next = era ? shape.MODERN_ENGINES[era] : shape.STEAM_ENGINE;
      if (next === bodySpec) return;
      if (modernBody) modernBody.root.visible = false;
      modernBody = era ? models.get(era) : undefined;
      if (era && !modernBody) {
        modernBody = engineKit.engineBody(era);
        models.set(era, modernBody);
        owner.add(modernBody.root);
        locoRoot.add(modernBody.root);
      }
      if (modernBody) modernBody.root.visible = true;
      for (const part of steamParts) part.visible = !era;
      locoRoot.userData.modernEngine = !!era;
      const previousCab = bodySpec.cab;
      bodySpec = next;
      engine.spec = next.car;
      engine.platform.hx = deck.hx = next.car.hx;
      engine.platform.hz = deck.hz = next.car.hz;
      deck.hy = (next.car.top - BOTTOM) / 2;
      deck.offset = {
        x: 0,
        y: next.car.top - deck.hy - centre,
        z: era ? (shape.MODERN_ENGINES[era].front - shape.MODERN_ENGINES[era].back) / 2 : 0,
      };
      fit(fitted);
      if (me.body && carry.on === engine.platform && !carry.seat) {
        const point = toPlatform(engine.platform, me.body.position, me.yaw, { x: 0, y: 0, z: 0, yaw: 0 });
        const feet = point.y + centre - PLAYER_R;
        const onRoof =
          feet >= previousCab.roofTop - 0.18 && point.z >= previousCab.roofZ[0] && point.z <= previousCab.roofZ[1];
        const inCab = shape.inEngineCab(point.x, feet, point.z, true, previousCab);
        let platform = engine.platform;
        if (onRoof || inCab) {
          const cab = next.cab;
          const t = Math.max(0, Math.min(1, (point.z - previousCab.zBack) / (previousCab.zFront - previousCab.zBack)));
          point.x = Math.max(-cab.hx + 0.55, Math.min(cab.hx - 0.55, point.x));
          point.z = cab.zBack + 0.55 + t * (cab.zFront - cab.zBack - 1.1);
          point.y = (onRoof ? cab.roofTop : cab.floor) - centre + PLAYER_R + 0.02;
        } else {
          const car = carByRole('player');
          platform = car.platform;
          point.y = car.hy + PLAYER_R + 0.02;
          const world = { ...point };
          let best = -1;
          for (const x of [-0.6, 0.6])
            for (const z of [1.15, -1.15]) {
              fromPlatform(platform, { ...point, x, z }, false, world);
              let gap = Infinity;
              for (const r of remotes.values())
                if (r.entered && r.avatar)
                  gap = Math.min(gap, Math.hypot(world.x - r.avatar.position.x, world.z - r.avatar.position.z));
              if (gap > best) {
                best = gap;
                point.x = x;
                point.z = z;
              }
            }
        }
        const world = fromPlatform(platform, point, false, { ...point });
        teleport(me.body, world.x, world.y, world.z);
        carry.on = platform;
        const velocity = platform.body.velocity;
        me.body.velocity.set(velocity.x, velocity.y, velocity.z);
      }
      const lampZ = era ? next.cab.roofZ[1] - 0.48 : next.cab.zFront;
      stopLamp.position.set(0, next.cab.roofTop + 0.08, lampZ);
      holdLamp.position.set(0.32, next.cab.roofTop + 0.08, lampZ);
    }
    return {
      slot,
      line,
      consist,
      setBody,
      get modernBody() {
        return modernBody?.root.visible ? modernBody : undefined;
      },
      carByRole,
      meshByRole,
      model,
      riderCar: rider ? { mesh: rider.rock, top: 0.7, seats: COACH_SEATS } : null,
      coachSteps,
      coachStepDown: 0,
      coachStepSide: 0,
      cars,
      steel,
      /** The steel car is coupled as drawn: the row wears the longer boiler and a live fit's puff has covered it. */
      carOn: false,
      deck: crateDeck,
      /** Garage step 4: a Strong train's flatbed draws the second section's kit as the kit car draws its own (the same
       * crates), from the row's logs and rails past one section's bill: the hold's cue at the railhead. */
      tailDeck: steel && line !== LINE2 ? crates.deck(steelRock, () => {}, owner.root) : null,
      tailCount: -1,

      solid: solidLoad,
      // A kit car says whose kit it carries (./kit-board.ts; the greybox route's step 4 review, answer j): line 2's and
      // the greybox route's own lines' (greybox-leg2.md, step 4: "the kit board's number").
      board:
        line === LINE2 || isRowLine(line)
          ? createKitBoard(owner, meshByRole('kit'), carByRole('kit').spec.top, carByRole('kit').spec.hz)
          : null,
      boiler,
      long,
      wears: 0,
      pennant,
      bundle,
      railBundle,
      timber,
      stones,
      shudder: 0,
      /** The platform beat (docs/plans/garage-install-moment.md, G5): this view has drawn the train since the last
       * restore, and the seconds into its longer boiler going on, or -1. */
      seen: false,
      beat: -1,
      /** Seconds into its scale-in after joining from the shed (JOIN_S), or -1. */
      join: -1,
      lamp: { mesh: stopLamp, material: lampMaterial, on: false },
      hold: { mesh: holdLamp, material: holdMaterial, on: false },
      fit,
      get bodySpec() {
        return bodySpec;
      },
      fitted: () => fitted,
      doors: ((model as { doors?: THREE.Object3D[] }).doors ?? []).map((mesh) => ({ mesh, angle: 0, held: 0 })),
      cab: (model as { cab?: ReturnType<typeof engineKit.engineBodyWithCab> }).cab ?? null,
      cut: { roof: 0, back: 0, front: 0, left: 0, right: 0 } as Record<CabFace, number>,
      last: null as ReturnType<typeof trainRow> | null,
      count: -1,
      puffs: 0,
      speed: 0,
      /** Whether it is drawn on its line (not hidden, joining from the shed or waiting under the land). */
      out: false,
    };
  });
  /** The platform beat's times, seconds from the row's change: the swap under the puff, the squash's length, the toot. */
  const BEAT = { swap: 0.4, couple: 0.7, squash: 0.18, toot: 1.2 } as const;
  const BEAT_STEAM = new THREE.Color('#e9eef2');
  /** A shed train's scale-in (the greybox route's step 4 review, answer f: "shed trains, no shed"): the second its
   * cars take to grow where it joins, standing at the Village, so no train blinks into being. */
  const JOIN_S = 1;
  /** How high over the rails a kit crate's arc tops out when its rack is across a track (m, the crate's centre):
   * 1.3 m over an engine's cab roof (ENGINE_CAB.roofTop, 3.3 m), 0.6 m for its far corner as it tumbles. */
  const HOP_OVER = 4.6;
  const beatAt = new THREE.Vector3();
  const first = trains[0]!;
  /** Line 2's trains: the ones that carry the kit and the footing wagon. */
  const cargo = trains.filter((tr) => tr.line === LINE2);
  /** The trains whose kit car carries a leg's kit: line 2's and the greybox route's own lines'. */
  const kitTrains = trains.filter((tr) => tr.line === LINE2 || isRowLine(tr.line));
  const wagonCar = rail.makeCar(wagon.WAGON_CAR, wagonRock, () => {}, {}, owner);
  owner.cleanup(
    addPingHint((aim) => {
      let nearest: THREE.Vector3 | undefined;
      for (const tr of trains) {
        if (!tr.out) continue;
        for (const c of carsOf(tr)) {
          const at = nearPingDeck(
            aim,
            new THREE.Vector3(c.x, c.y + c.hy, c.z),
            c.yaw,
            c.spec.hx * c.mesh.scale.x,
            c.spec.hz * c.mesh.scale.z,
          );
          if (at && (!nearest || aim.start.distanceToSquared(at) < aim.start.distanceToSquared(nearest))) nearest = at;
        }
      }
      return nearest && { k: 'train', at: nearest };
    }),
  );
  wagonCar.platform.id = 'railway:wagon';
  wagonCar.platform.shared = true;
  wagonCar.speedLimit = 30;
  owner.cleanup(() => {
    wagonCar.mesh.visible = false;
    wagonRock.removeFromParent();
  });
  /** The train the footing wagon is coupled to now, or null. */
  const wagonTrain = () => cargo.find((tr) => trainRow(adapter.read.world(), tr.slot).wagon) ?? null;
  // The loader follows the footing carrier role, falling back to the kit deck before coupling.
  const kitCar = (tr: (typeof trains)[number]) => tr.carByRole('kit');
  const footingCar = (tr: (typeof trains)[number]) =>
    trainRow(adapter.read.world(), tr.slot).wagon ? wagonCar : kitCar(tr);
  const deckPoint = new THREE.Vector3();
  /** Local base of a footing slot on its carrier. Consume the shared scratch vector immediately. */
  function deckSlot(tr: (typeof trains)[number], k: number) {
    const car = footingCar(tr);
    return deckPoint.set(
      0,
      car === wagonCar
        ? 0.63 + Math.floor(k / 2) * (0.9 + 0.02)
        : car.spec.top - car.rock.position.y + Math.floor(k / 2) * 0.92,
      k % 2 ? 0.8 : -0.8,
    );
  }
  /** The cars that grow in with a joining train: its own, and its steel car (a fleet row that joins after the install
   * takes the fit as it stands there, so the car comes on mid-growth and stays coupled). */
  const roleCar = (tr: (typeof trains)[number], role: CarRole): Car =>
    role === 'wagon' ? wagonCar : role === 'steel' || role === 'cargo' ? tr.steel! : tr.carByRole(role);
  /** The tail car's role: line 2's steel car, a trade line's Strong flatbed (garage step 4). */
  const tailRole = (tr: (typeof trains)[number]): CarRole => (tr.line === LINE2 ? 'steel' : 'cargo');
  // A cave engine may still wear its inherited Village boiler until it reaches West landing.
  const wearsLong = (tr: (typeof trains)[number], row: number) =>
    rowLong(tr.line === ROW_LINE.cave && (row === 2 || row === 3) ? LINE2 : tr.line, row);
  const wearsTail = (tr: (typeof trains)[number], row: number) => !!tr.steel && rowTail(tr.line, row);
  // Cache available role-to-car collections once. A line without a steel car never selects a steel layout.
  const carLayouts = new Map(
    trains.map((tr) => [
      tr,
      [false, true].map((wagon) =>
        [false, true].map((steel) => {
          if (steel && !tr.steel) return null;
          const consist = consistOf({
            line: tr.line, // Car roles belong to the original consist.
            workTrain: RAIL_TRAINS[tr.slot]!.cargo,
            wagon,
            steel: steel && tr.line === LINE2,
            strong: steel && tr.line !== LINE2,
          });
          return {
            consist,
            bounds: consistBounds(consist),
            cars: Object.freeze(consist.map(({ role }) => roleCar(tr, role))),
          };
        }),
      ),
    ]),
  );
  const layoutOf = (tr: (typeof trains)[number], wagon: boolean, steel: boolean) =>
    carLayouts.get(tr)![Number(wagon)]![Number(steel)]!;
  const grown = (tr: (typeof trains)[number]) => layoutOf(tr, false, !!tr.steel).cars;
  /** Every car drawn as part of this train, in consist order. */
  const carsOf = (tr: (typeof trains)[number]) => layoutOf(tr, wagonTrain() === tr, !!tr.steel && tr.carOn).cars;
  /** The lateral at s (m) of train `tr` on `row`'s track: right-hand running (docs/plans/running-side.md, v45). Going
   * out (track 0) it is on the original track, 0; going home (track 1) on the offset one, 4 m to the west between the
   * turnouts, easing over each 20 m turnout. Line 2 reads its open end from the room's rows (./line2-path.ts: Far
   * Head's crossover, the Pier's stub, the Railhead's stub that moves with `head`, Ring Island's crossover). Local. */
  const formations = layout.LINKS.map((l) => layout.FORMATION[l.id]);
  /** Every line's open stops (the greybox route's rows read their open end from them), line 2's and where its end
   * merges, read once a frame through the read facade (step) and on a restore. */
  let stopsAll: readonly (readonly number[])[] = [],
    stops2: readonly number[] = [],
    merge2 = 0;
  // View reads of the track and its halts follow the accepted running line.
  const trackLine = (slot: number) => runLine(slot, stops2.length > gorgeStop + 1);
  const readStops = (w: ReturnType<typeof adapter.read.world>) => {
    stopsAll = RAIL_LINES.map((_l, k) => trainStops(w, k));
    stops2 = stopsAll[LINE2]!;
    merge2 = endMergeM(stops2);
  };
  readStops(adapter.read.world());
  function latOf(tr: (typeof trains)[number], row: Readonly<RailTrain>, s: number) {
    if (tr.line === LINE2)
      return (
        line2Lat(row, s, stops2, merge2, true) + (RAIL_TRAINS[tr.slot]!.cargo && onSiding(row) ? sidingOffset(s) : 0)
      );
    // The greybox route's own lines (./row-path.ts): right-hand running about the row's centre.
    if (isRowLine(tr.line)) return rowLat(tr.line, row, s, stopsAll[tr.line]!);
    if (!row.track) return 0;
    return layout.offsetLat(formations[tr.line]!, s, true) ?? 0;
  }
  /** Whether a homeward train takes a crossover out: Far Head's while it is line 2's end, Ring Island's once it is,
   * and either for a train that stood there (or was turning back there) as the line grew past it (`left`). */
  const crossing = (tr: (typeof trains)[number], row: Readonly<RailTrain>) =>
    row.track === 1 &&
    trackLine(tr.slot) === LINE2 &&
    (stops2.length - 1 === FAR_HEAD ||
      crossoverEnd(stops2) ||
      RAIL_LINES[LINE2]!.halts[departureHalt(row)]?.end?.kind === 'crossover');
  /** The path a car of `line` is posed on, unless it is the layout's own line (lines 1 and 2's start): line 2's goes
   * on past the layout's pier head (./line2-path.ts, local metres from ORIGIN); the greybox route's own lines are their
   * rows (./row-path.ts, world metres). */
  const a2: LinePoint = { x: 0, z: 0, ux: 0, uz: 1 };
  // A train's vehicles and where each stands along its line, engine first (car-spacing.ts), reused each step.
  const vehicles: Vehicle[] = [],
    made: Vehicle[] = [],
    stock: Car[] = [],
    standAt: number[] = [];
  const couplings = createCouplings(owner, couplingCapacity(RAIL_TRAINS.length));
  const seatMatrix = new THREE.Matrix4();
  const askAt = new THREE.Vector3(),
    riderAt = new THREE.Vector3();
  /** Whether `pid` rides `tr` (your own feet on one of its cars; a friend's avatar within 6 m of one). */
  function riderOf(tr: (typeof trains)[number], pid: string) {
    // Standing on a car or sitting in one of its chairs: a seated rider's own ask rang no bell (review, 14 November).
    if (pid === adapter.read.pid) return ridesOn(aboard(), carsOf(tr));
    const avatar = [...remotes.values()].find((r) => r.pid === pid && r.entered)?.avatar;
    if (!avatar) return false;
    avatar.getWorldPosition(riderAt);
    return carsOf(tr).some((c) => Math.hypot(c.x - riderAt.x, c.z - riderAt.z) < 6);
  }
  let boilerFlying = () => false;
  const makeWake = (tr: typeof first, rust: typeof look.rustTrainU) =>
    createWakePresentation(
      {
        flatbed: tr.carByRole('player'),
        loco: tr.carByRole('engine'),
        look: tr.model,
        shudder: (a) => {
          tr.shudder = a;
          if (!a)
            tr.cars.forEach((c) => {
              c.rock.rotation.z = c.rock.position.x = 0;
            });
        },
        setRust: (v) => {
          rust.value = v;
        },
        setFire: () => {},
        setLamps: () => {},
        setSlip: (rate) => {
          const m = tr.model as { slip?: { rate: number } };
          if (m.slip) m.slip.rate = rate;
        },
        distance: (x, z) => Math.hypot(tr.carByRole('player').x - x, tr.carByRole('player').z - z),
      },
      owner,
      { fanfare: sounds.fanfare, dustRing: pieces.dustRing },
    );
  const wake = makeWake(first, look.rustTrainU);
  const answer = makeWake(cargo[0]!, look.rustAnswerU);
  const lastRack = RAIL_LEGS.map((_g, k) => {
    const row = legRow(adapter.read.world(), k);
    return { logs: row.rackLogs, rails: row.rackRails };
  });
  let flyingLogs = 0,
    flyingRails = 0,
    unloading = false;
  // Hidden only until the first whole state is in, never for a full pending window (read.whole()).
  const chimney = new THREE.Vector3(),
    smoke = new THREE.Color('#ece8e0');
  function step() {
    const w = adapter.read.world(),
      target = adapter.read.tickNow(),
      on = line2Trains(w),
      shown = adapter.read.whole();
    readStops(w);
    if (clock < 0 || Math.abs(target - clock) > 3) clock = target;
    else clock += FIXED * 10 + Math.max(-0.02, Math.min(0.02, (target - clock) * 0.05));
    const coupled = wagonTrain();
    const works = shown && on ? roomWorks(w) : null;
    trains.forEach((tr) => {
      // The pennant identifies trains serving the works' current line.
      tr.pennant.visible =
        !RAIL_TRAINS[tr.slot]!.cargo && !!works && !works.done && works.halt?.line === trackLine(tr.slot);
      const row = trainRow(w, tr.slot),
        joined = stops2.length > gorgeStop + 1,
        running = runLine(tr.slot, joined),
        mirror = tr.line !== running,
        // The deck and every seat follow the running path after the sixth lay.
        path = carPath(tr.line, running, joined),
        // The layout's line, for a train on no path of its own (line 1).
        line = path ? null : layout.LINKS[tr.line]!.line;
      // Asleep, a row stands at its home; awake, wherever the room's clock puts it.
      const runningAlong = trainAlong(row, running, clock);
      const along = carAlong(runningAlong, mirror);
      tr.speed = on ? Math.abs(trainAlong(row, running, clock + 0.1) - runningAlong) : 0;
      // A joined cave consist keeps its lateral on the same physical rail.
      const lat = (x: number) => (mirror ? mirroredLat(row, x, stops2, merge2) : latOf(tr, row, x));
      // A fleet row in the shed (the greybox route) is not on the line until it joins.
      const hidden = !shown || (tr.line !== 0 && !secondVisible) || row.phase === TRAIN_PHASE.SHED;
      // The track the train is drawn on: its line, set across by `lat` (the up track). Each car stands its offset
      // along that track, not along the line, and a coupling stretches where a bend would put one deck in the next
      // (car-spacing.ts: inside a bend the up track is the shorter, and cars spaced by the line's metres closed up
      // into each other). Bodies, seats, the cab's cutaway and the camera all read the cars these poses move.
      const trackAt = (s: number, out: { x: number; z: number }) => {
        if (path) path.at(s, a2);
        else layout.lineSmoothAt(line!, s, a2);
        const l = lat(s);
        out.x = a2.x - a2.uz * l;
        out.z = a2.z + a2.ux * l;
      };
      const era = on ? shape.modernEra(trainEngineEra(tr.slot, row.boiler)) : undefined;
      const spec = era ? shape.MODERN_ENGINES[era] : undefined;
      tr.setBody(era);
      const pose = (c: Car, at: number) => {
        const axle = spec && c === tr.carByRole('engine') ? spec.axle : 1.1;
        if (path) poseOnPath(c, path, at, lat, axle);
        else rail.poseCarOnLine(c, line!, at, 1, lat, axle);
      };
      // Joining, the cars grow from the train's middle (car 1's spot): each car's place along the track closes in
      // by its scale, so the couplings stay shut.
      made.length = 0;
      stock.length = 0;
      const put = (c: Car, d: number, buffers: Vehicle['buffers'] = CAR_BUFFERS) => {
        const v = (vehicles[made.length] ??= { d: 0, hx: 0, back: 0, front: 0 });
        const modernEngine = spec && c === tr.carByRole('engine');
        v.d = modernEngine ? (1.6 + 0.6 + spec.coupler) * c.mesh.scale.x : d;
        if (modernEngine) v.pivots = spec.pivots;
        else delete v.pivots;
        v.hx = c.spec.hx;
        v.back = modernEngine ? spec.back : c.spec.hz;
        v.front = modernEngine ? spec.front : c.spec.hz;
        v.buffers = modernEngine ? spec.buffers : buffers;
        made.push(v);
        stock.push(c);
      };
      tr.cars.forEach((c, n) =>
        put(c, tr.consist[n]!.offset * c.mesh.scale.x, tr.consist[n]!.role === 'engine' ? ENGINE_BUFFERS : CAR_BUFFERS),
      );
      if (tr === coupled) put(wagonCar, offsetOf(layoutOf(tr, true, false).consist, 'wagon'));
      if (tr.steel)
        put(tr.steel, offsetOf(layoutOf(tr, row.wagon, true).consist, tailRole(tr)) * tr.steel.mesh.scale.x);
      // On today's track the line's metres are the track's.
      const spaced = mirror || lat(along + made[0]!.d) !== 0 || lat(along + made.at(-1)!.d) !== 0 || lat(along) !== 0;
      trainPlaces(trackAt, along, made, standAt, spaced);
      tr.cars.forEach((c, n) => {
        const mark = standAt[n]!;
        pose(c, mark);
        if (spec && tr.consist[n]!.role === 'engine' && tr.modernBody) {
          vehicleDeck(trackAt, mark, made[n]!, engineFrame, axleMarks);
          c.x = engineFrame.x + (path?.ox ?? layout.ORIGIN.x);
          c.z = engineFrame.z + (path?.oz ?? layout.ORIGIN.z);
          c.yaw = engineFrame.yaw;
          const height = (s: number) => (path ? path.y(s) : layout.railY(line!, s));
          const backY = height(axleMarks[0]),
            frontY = height(axleMarks[1]);
          c.y = backY + (frontY - backY) * (-spec.pivots[0] / (2 * spec.axle)) + BOTTOM + c.hy;
          c.pitch = Math.atan2(frontY - backY, spec.axle * 2);
          for (const [i, truck] of tr.modernBody.bogies.entries()) {
            const pivot = axleMarks[i === 0 ? 1 : 0];
            trackAt(pivot - spec.truckAxle, truck.rear);
            trackAt(pivot + spec.truckAxle, truck.front);
            const yaw = Math.atan2(truck.front.x - truck.rear.x, truck.front.z - truck.rear.z);
            truck.mesh.quaternion.copy(truck.rest);
            truck.mesh.rotateOnWorldAxis(up, yaw - c.yaw);
          }
        }
        if (hidden) c.y = -60;
      });
      tr.out = !hidden;
      if (tr === coupled) {
        pose(wagonCar, standAt[stock.indexOf(wagonCar)]!);
        if (hidden) wagonCar.y = -60;
      }
      if (tr.steel) {
        const was = tr.steel.y > -30;
        pose(tr.steel, standAt[stock.indexOf(tr.steel)]!);
        if (hidden || !tr.carOn) tr.steel.y = -60;
        else if (!was) standClear(tr.steel);
      }
      tr.solid();
    });
    if (!coupled) wagonCar.y = -60;
  }
  /** A car that arrives where you stand (the steel car couples under a puff, at the tail, where the room is after an
   * install) would close its box round you: nothing pushes a player out of a kinematic body. You are set on its deck
   * instead, where you stood, on this tab alone; the deck's edge lets you slide off if you were at its side. */
  function standClear(c: Car) {
    const b = me.body;
    if (!b) return;
    const rx = b.position.x - c.x,
      rz = b.position.z - c.z,
      cos = Math.cos(c.yaw),
      sin = Math.sin(c.yaw);
    const top = c.y + c.hy;
    if (
      Math.abs(rx * cos - rz * sin) >= c.spec.hx + PLAYER_R ||
      Math.abs(rx * sin + rz * cos) >= c.spec.hz + PLAYER_R ||
      b.position.y - PLAYER_R >= top ||
      b.position.y + PLAYER_R <= top - c.spec.top
    )
      return;
    teleport(b, b.position.x, top + PLAYER_R + 0.02, b.position.z);
    b.velocity.set(b.velocity.x, Math.max(0, b.velocity.y), b.velocity.z);
  }
  function drawLoad(tr: typeof first, kit: number, freight: number, origin: number) {
    const capacity = tr.deck.held.length;
    const count = Number.isFinite(kit) ? Math.max(0, Math.min(capacity, Math.floor(kit))) : 0;
    const goods = TRADE.yards[origin - 1]?.goods;
    const loaded = goods && Number.isFinite(freight) ? Math.max(0, Math.min(capacity - count, Math.floor(freight))) : 0;
    let changed = tr.count !== count;
    if (changed) {
      for (const c of tr.deck.held) c?.mesh.removeFromParent();
      tr.deck.held.fill(null);
      for (let i = 0; i < count; i++) crates.putCrate(tr.deck, i, 'fill');
      tr.count = count; // kit count only: its existing unload flights must never include freight
    }
    for (let i = count; i < capacity; i++) {
      const held = tr.deck.held[i];
      // A departing kit keeps its slot until its existing hop releases it. Freight itself never flies (A1, N3).
      if (held?.kind === 'fill') continue;
      const kind = i < count + loaded ? goods : undefined;
      if (held?.kind === kind) continue;
      held?.mesh.removeFromParent();
      tr.deck.held[i] = null;
      if (kind) crates.putCrate(tr.deck, i, kind);
      changed = true;
    }
    if (changed) tr.solid();
  }
  /** Garage step 4: a coupled Strong flatbed carries the kit that rides on, up to one section's bill, and the kit car
   * what is past it, the bill the next railhead takes; so a train held at a railhead with its second bill shows it on
   * the flatbed (the hold's cue). Crates are eighths of the units aboard, as the kit car's always were. */
  const BILL = 2 * LEG_KIT_MOST;
  const strongTail = (tr: typeof first) => !!tr.tailDeck && tr.carOn;
  const unitsOf = (row: RailTrain) =>
    Number.isFinite(row.logs + row.rails)
      ? row.logs - (row.gift ?? 0) - (row.workLogs ?? 0) + row.rails - (row.giftRails ?? 0)
      : 0;
  const kitShown = (tr: typeof first, row: RailTrain) =>
    Math.ceil((strongTail(tr) ? Math.max(0, unitsOf(row) - BILL) : unitsOf(row)) / 8);
  const tailShown = (tr: typeof first, row: RailTrain) =>
    strongTail(tr) ? Math.min(tr.tailDeck!.held.length, Math.ceil(Math.min(BILL, unitsOf(row)) / 8)) : 0;
  function drawTail(tr: typeof first, row: RailTrain) {
    const d = tr.tailDeck;
    if (!d) return;
    const n = tailShown(tr, row);
    if (n === tr.tailCount) return;
    for (const c of d.held) c?.mesh.removeFromParent();
    d.held.fill(null);
    for (let i = 0; i < n; i++) crates.putCrate(d, i, 'fill');
    tr.tailCount = n;
  }
  // ---------------------------------------------------------------- the footing wagon and its footings
  const batch = createBoxBatch(owner, 96 + cargo.length * WORKS.loaderCap * 14);
  const footFlights: {
    train: (typeof trains)[number];
    from: THREE.Vector3;
    slot: number;
    toPier: boolean;
    toRing?: boolean;
    t: number;
  }[] = [];
  let places: { works: FootPlace | null; pier: FootPlace | null; ring?: FootPlace | null } = {
    works: null,
    pier: null,
  };
  const fm = new THREE.Matrix4(),
    lm = new THREE.Matrix4(),
    fv = new THREE.Vector3(),
    fq = new THREE.Quaternion(),
    fsc = new THREE.Vector3();
  /** World centre of the base of aboard slot `k`, and the wagon's yaw. */
  function aboardWorld(tr: (typeof trains)[number], k: number, out: THREE.Vector3) {
    const a = deckSlot(tr, k);
    const car = footingCar(tr);
    car.mesh.updateMatrixWorld(true);
    fm.multiplyMatrices(car.rock.matrixWorld, lm.makeTranslation(0, a.y, a.z));
    fm.decompose(out, fq, fsc);
    return out;
  }
  const inboundByTrain = new Int32Array(RAIL_TRAINS.length);
  const inbound = () => {
    let n = 0;
    for (const f of footFlights) if (!f.toPier && !f.toRing) n++;
    return n;
  };
  const toPier = () => footFlights.filter((f) => f.toPier).length;
  const toRing = () => footFlights.filter((f) => f.toRing).length;
  /** Where a flying footing lands: the wagon's slot, the pier rack's or the railhead rack's. */
  const landing = (f: (typeof footFlights)[number], out: THREE.Vector3) =>
    f.toRing ? places.ring!(f.slot, out) : f.toPier ? places.pier!(f.slot, out) : aboardWorld(f.train, f.slot, out);
  function flightPosition(f: (typeof footFlights)[number], out: THREE.Vector3) {
    if (f.t < 0) return out.copy(f.from);
    const u = Math.min(1, f.t / FOOT_HOP_S);
    landing(f, out).lerpVectors(f.from, out, u);
    out.y += Math.sin(u * Math.PI) * 1.6;
    return out;
  }
  const loaderPoint = new THREE.Vector3(),
    loaderOffset = new THREE.Vector3(0, 1.04, 0);
  function loaderHook() {
    for (const f of footFlights)
      if (!f.toPier && !f.toRing && f.t >= 0 && footingCar(f.train) !== wagonCar)
        return flightPosition(f, loaderPoint).add(loaderOffset);
    return null;
  }
  function drawWagon() {
    batch.begin();
    inboundByTrain.fill(0);
    for (const f of footFlights) if (!f.toPier && !f.toRing) inboundByTrain[f.train.slot]!++;
    const coupled = wagonTrain();
    const foot = coupled ? trainRow(adapter.read.world(), coupled.slot).foot : 0;
    if (wagonCar.mesh.visible) {
      wagonCar.mesh.updateMatrixWorld(true);
      const frame = wagonRock.matrixWorld;
      batch.part(frame, 0, 0.3, 0, 2.2, 0.35, 3.2, '#77766b');
      for (const x of [-0.85, 0.85]) for (const z of [-1, 1]) batch.part(frame, x, 0.05, z, 0.25, 0.5, 0.5, '#3a3c3c');
      // The fitted brass cradle: two seats, eight arms and the top rails that hold the stacks upright.
      const height = 1.1;
      for (const z of [-0.8, 0.8]) batch.part(frame, 0, 0.55, z, 1.5, 0.16, 1.3, BRASS);
      for (let r = 0; r < 8; r++)
        batch.part(
          frame,
          r % 2 ? 0.95 : -0.95,
          0.5 + height / 2,
          [-1.35, -0.25, 0.25, 1.35][r >> 1]!,
          0.1,
          height,
          0.1,
          BRASS,
        );
      for (const x of [-0.95, 0.95]) batch.part(frame, x, 0.52 + height, 0, 0.12, 0.12, 2.9, BRASS);
      const aboard = Math.max(0, foot - (coupled ? inboundByTrain[coupled.slot]! : 0));
      for (let k = 0; k < aboard; k++) {
        const a = deckSlot(coupled!, k);
        footingParts(batch, fm.multiplyMatrices(frame, lm.makeTranslation(0, a.y, a.z)));
      }
    }
    for (const tr of cargo) {
      const car = footingCar(tr);
      if (car === wagonCar || !car.mesh.visible) continue;
      const n = Math.max(0, trainRow(adapter.read.world(), tr.slot).foot - inboundByTrain[tr.slot]!);
      car.mesh.updateMatrixWorld(true);
      for (let k = 0; k < n; k++) {
        const a = deckSlot(tr, k);
        footingParts(batch, fm.multiplyMatrices(car.rock.matrixWorld, lm.makeTranslation(0, a.y, a.z)));
      }
    }
    for (const f of footFlights) {
      if (f.t < 0) {
        // Not off yet: it still stands where it was, on the rack or the wagon.
        footingParts(batch, footingFrame(fm, f.from.x, f.from.y, f.from.z, wagonCar.yaw));
        continue;
      }
      const u = Math.min(1, f.t / FOOT_HOP_S);
      const p = flightPosition(f, fv);
      footingParts(batch, footingFrame(fm, p.x, p.y, p.z, footingCar(f.train).yaw, Math.sin(u * Math.PI) * 0.3));
    }
    batch.commit();
  }
  // Steel riding home on a line 2 train (ruling C: any train's, up to STEEL.trip), two abreast: on its steel car once
  // it has one, on the kit car's deck until then. The steel car is drawn here too (greybox: a flatbed, low stakes and
  // an orange stripe down each side). It is aboard when the row says so, with no hop from the works' rack or into the
  // Roundhouse bay.
  const STEEL_CAR_PARTS = 15;
  const steelBatch = createBoxBatch(owner, RAIL_TRAINS.length * (STEEL.trip + STEEL_CAR_PARTS));
  function drawSteel() {
    steelBatch.begin();
    const w = adapter.read.world();
    for (const tr of trains) {
      const car = tr.steel && tr.steel.mesh.visible ? tr.steel : null;
      if (car) {
        car.mesh.updateMatrixWorld(true);
        const f = car.rock.matrixWorld,
          { hx, hz, top } = car.spec;
        // A trade line's Strong flatbed (garage step 4) is timber with dark stakes; line 2's steel car is grey and orange.
        const kitBed = tr.line !== LINE2;
        steelBatch.part(f, 0, top - 0.2, 0, hx * 2, 0.4, hz * 2, kitBed ? KIT_FLATBED_LOOK.deck : '#6f7275');
        for (const x of [-0.85, 0.85])
          for (const z of [-1, 1]) steelBatch.part(f, x, 0.15, z, 0.25, 0.5, 0.5, '#3a3c3c');
        for (const x of [-hx, hx]) {
          steelBatch.part(f, x, top - 0.2, 0, 0.05, 0.16, hz * 2 - 0.1, kitBed ? KIT_FLATBED_LOOK.stake : STEEL_BLOCK);
          for (const z of [-hz + 0.15, hz - 0.15])
            steelBatch.part(f, x * 0.96, top + 0.15, z, 0.1, 0.3, 0.1, '#1e1e22');
        }
      }
      const kitCar = tr.carByRole('kit'),
        n = tr.line === LINE2 && line2Trains(w) ? Math.min(trainRow(w, tr.slot).steel ?? 0, STEEL.trip) : 0;
      if (!n || kitCar.y < -30) continue;
      const frame = car ? car.rock : tr.meshByRole('kit');
      frame.updateWorldMatrix(true, false);
      for (let i = 0; i < n; i++)
        steelBatch.part(
          frame.matrixWorld,
          i % 2 ? 0.45 : -0.45,
          (car ? car.spec.top : 0.7) + 0.2,
          -0.9 + (i >> 1) * 0.9,
          0.8,
          0.4,
          0.5,
          STEEL_BLOCK,
        );
    }
    steelBatch.commit();
  }
  function stepFootFlights(dt: number) {
    for (let i = footFlights.length - 1; i >= 0; i--) {
      const f = footFlights[i]!;
      f.t += dt;
      if (f.t < FOOT_HOP_S) continue;
      footFlights.splice(i, 1);
      const to = landing(f, fv);
      thump(to.x, to.z);
      dustRing(to.x, to.y + 0.05, to.z, 6, 1, 0.2);
    }
  }
  /** The wagon's live arrival edges: at the quarry the footings the row took hop from the Works rack onto the cradle,
   * at the pier they hop off onto the pier rack. Racks and the wagon hold their shown count until each one lands. */
  function footArrivals(tr: (typeof trains)[number], row: RailTrain, last: RailTrain) {
    if (row.phase !== TRAIN_PHASE.STAND) return;
    const arrived = last.phase !== TRAIN_PHASE.STAND || last.at !== row.at;
    const works = worksRow(adapter.read.world());
    if (arrived && row.at === 1 && row.foot > last.foot && places.works) {
      wagonCar.mesh.updateMatrixWorld(true);
      for (let i = 0; i < row.foot - last.foot; i++)
        footFlights.push({
          train: tr,
          // The rack has already given them: they were its top footings, above what it keeps.
          from: places.works(works.rack + i, new THREE.Vector3()),
          slot: last.foot + i,
          toPier: false,
          t: -0.3 * i,
        });
    }
    if (arrived && row.at === 3 && row.foot < last.foot && places.pier) {
      wagonCar.mesh.updateMatrixWorld(true);
      const n = last.foot - row.foot;
      for (let i = 0; i < n; i++)
        footFlights.push({
          train: tr,
          from: aboardWorld(tr, last.foot - 1 - i, new THREE.Vector3()),
          slot: works.pierRack - 1 - i,
          toPier: true,
          t: -0.3 * i,
        });
    }
    // Past the Pier the wagon's footings are the ring's: they hop off at the Railhead onto its rack (R4b mounts
    // `places.ring`; without it the footings just leave the wagon).
    if (arrived && row.at === RAILHEAD && row.foot < last.foot && places.ring) {
      wagonCar.mesh.updateMatrixWorld(true);
      const n = last.foot - row.foot,
        rack = aperture(adapter.read.world()).rack;
      for (let i = 0; i < n; i++)
        footFlights.push({
          train: tr,
          from: aboardWorld(tr, last.foot - 1 - i, new THREE.Vector3()),
          slot: rack - 1 - i,
          toPier: false,
          toRing: true,
          t: -0.3 * i,
        });
    }
  }
  let skipGiftFlights = true;
  owner.cleanup(
    adapter.onCorrected(() => {
      skipGiftFlights = true;
    }),
  );
  function restore() {
    skipGiftFlights = true;
    const w = adapter.read.world(),
      on = line2Trains(w);
    clock = adapter.read.tickNow();
    readStops(w);
    secondVisible = on;
    flyingLogs = flyingRails = 0;
    for (const flight of legKitFlight) flight.poured.length = 0;
    for (const flight of legKitFlight) flight.logs = flight.rails = 0;
    legYardFlight.logs = legYardFlight.rails = 0;
    lastRack.forEach((rack, k) => {
      rack.logs = legRow(w, k).rackLogs;
      rack.rails = legRow(w, k).rackRails;
    });
    unloading = false;
    footFlights.length = 0;
    for (const tr of kitTrains) crates.clearCrates(tr.deck);
    wake.reset(on ? (clock - railRow(w).trains) / 10 : -1);
    const answerAt = trainWakeAt(LINE2, railRow(w).trains);
    answer.reset(on ? (clock - answerAt) / 10 : -1);
    answerPending = on && clock < answerAt;
    trains.forEach((tr) => {
      const last = { ...trainRow(w, tr.slot) };
      tr.last = last;
      tr.railBundle.visible = (last.giftRails ?? 0) > 0 || !!(last.spareBill && last.rails);
      tr.stones.visible = last.workStone > 0;
      tr.timber.visible = !last.workStone;
      tr.bundle.visible = last.gift + last.workLogs + last.workStone > 0 || !!(last.spareBill && last.logs);
      tr.count = -1;
      folk.folk.resetRiderShuffle(tr.slot, last.riders, tr.riderCar);
      // A restore or a late join shows the rows only: no beat, and the next frame's fit is not an edge.
      tr.seen = false;
      tr.beat = -1;
      tr.join = -1;
      for (const c of grown(tr)) {
        c.mesh.scale.setScalar(1);
        c.rock.position.y = -(BOTTOM + c.hy);
      }
      tr.carOn = on && wearsTail(tr, last.boiler ?? 0);
      tr.meshByRole('engine').scale.set(1, 1, 1);
      drawLoad(tr, kitShown(tr, last), last.freight, last.freightOrigin);
      tr.tailCount = -1;
      drawTail(tr, last);
    });
    step();
    trains.forEach((tr) => {
      tr.cars.forEach(rail.snapCar);
      if (tr.steel) rail.snapCar(tr.steel);
    });
    rail.snapCar(wagonCar);
  }
  // ---------------------------------------------------------------- the cab doors
  const near = new THREE.Vector3(),
    toCar = new THREE.Matrix4();
  const people: THREE.Vector3[] = [];
  function swingDoors(dt: number) {
    if (!DOORS_SWING) return;
    people.length = 0;
    if (me.body) people.push(near.set(me.body.position.x, me.body.position.y - PLAYER_R, me.body.position.z).clone());
    for (const r of remotes.values()) if (r.entered && r.avatar) people.push(r.avatar.position.clone());
    for (const tr of trains) {
      const loco = tr.meshByRole('engine');
      if (!tr.doors.length || !tr.carByRole('engine').mesh.visible) continue;
      toCar.copy(loco.matrixWorld).invert();
      const c = tr.bodySpec.cab,
        mid = (c.door.z[0] + c.door.z[1]) / 2,
        half = (c.door.z[1] - c.door.z[0]) / 2;
      const modernDoors = tr.modernBody?.doors;
      if (modernDoors) {
        modernDoors.forEach((d, i) => {
          const side = i === 0 ? 1 : -1;
          const by = people.some((p) => {
            near.copy(p).applyMatrix4(toCar);
            return (
              Math.hypot(near.x - side * c.hx, Math.max(0, Math.abs(near.z - mid) - half)) <= DOOR.near &&
              Math.abs(near.y - c.floor) < 2.5
            );
          });
          d.held = by ? DOOR.holdS : Math.max(0, d.held - dt);
          d.open = Math.min(1, Math.max(0, d.open + (d.held ? dt : -dt) / DOOR.swingS));
          d.mesh.position.z = d.z - 2 * half * d.open;
          d.mesh.position.x = d.x + side * 0.16 * d.open;
        });
        continue;
      }
      tr.doors.forEach((d, i) => {
        const side = i === 0 ? 1 : -1;
        const by = people.some((p) => {
          near.copy(p).applyMatrix4(toCar);
          const dz = Math.max(0, Math.abs(near.z - mid) - half);
          return Math.hypot(near.x - side * c.hx, dz) <= DOOR.near && Math.abs(near.y - c.floor) < 2.5;
        });
        d.held = by ? DOOR.holdS : Math.max(0, d.held - dt);
        const goal = d.held > 0 ? DOOR.open : 0,
          rate = (DOOR.open / DOOR.swingS) * dt;
        d.angle += Math.max(-rate, Math.min(rate, goal - d.angle));
        d.mesh.rotation.y = side * d.angle;
      });
    }
  }
  // ---------------------------------------------------------------- the cab cutaway
  const cabLocal = new THREE.Vector3(),
    camLocal = new THREE.Vector3();
  let cutTrain: (typeof trains)[number] | null = null;
  /** You (`cabLocal`: your middle and feet in the car's frame) inside `tr`'s cab (engine.ts, `inEngineCab`); `keep`
   * widens it, so a step back in the doorway doesn't flicker it. */
  function inCab(tr: (typeof trains)[number], keep: boolean) {
    return tr.carByRole('engine').mesh.visible && tr.bodySpec.cabContains(cabLocal.x, cabLocal.y, cabLocal.z, keep);
  }
  function cutCab(dt: number) {
    const b = me.body;
    const step = reducedMotion ? 1 : dt / CUT.reveal;
    // Which cab you're in: the one you were in, while you still are, else any you've stepped into.
    let found: typeof cutTrain = null;
    if (b) {
      const p = b.interpolatedPosition;
      for (const tr of trains) {
        if (!tr.cab && !tr.modernBody) continue;
        const loco = tr.meshByRole('engine');
        // This frame's pose (drawCar just moved it), not the last render's: a moving train is a step further on.
        loco.updateWorldMatrix(true, false);
        toCar.copy(loco.matrixWorld).invert();
        cabLocal.set(p.x, p.y - PLAYER_R, p.z).applyMatrix4(toCar);
        if (inCab(tr, tr === cutTrain)) {
          found = tr;
          camLocal.copy(camera.position).applyMatrix4(toCar);
          break;
        }
      }
    }
    cutTrain = found;
    for (const tr of trains) {
      const c = tr.bodySpec.cab;
      if (!tr.cab && !tr.modernBody) continue;
      const on = tr === found;
      let any = false;
      for (const f of engineKit.CAB_FACES) {
        let hide = on;
        if (on && f !== 'roof') {
          const gap = tr.cut[f] > 0 ? CUT.farWall : CUT.nearWall,
            q = camLocal;
          const toWall =
            f === 'back' ? q.z - c.zBack : f === 'front' ? c.zFront - q.z : f === 'right' ? c.hx - q.x : q.x + c.hx;
          hide = toWall < gap;
        }
        const t = (tr.cut[f] = hide ? Math.min(1, tr.cut[f] + step) : Math.max(0, tr.cut[f] - step));
        if (t > 0) any = true;
        if (tr.modernBody) {
          for (const panel of tr.modernBody.faces[f]) panel.visible = t < 0.5;
          continue;
        }
        const mesh = tr.cab!.faces[f],
          e = t * t * (3 - 2 * t);
        mesh.visible = f !== 'roof' || t < 1;
        if (f === 'roof') mesh.position.y = e * CUT.lift;
        else sink(mesh, 1 - (1 - CUT.kerb) * e, c.floor);
      }
      if (!tr.cab || tr.modernBody) continue;
      // A door sinks with its wall.
      tr.doors.forEach((d, i) => {
        const t = tr.cut[i === 0 ? 'right' : 'left'];
        sink(d.mesh, 1 - (1 - CUT.kerb) * t * t * (3 - 2 * t), c.floor);
      });
      tr.cab.shadow.visible = any;
    }
  }
  /** Squash `mesh` (its geometry in the car's frame, its origin on the car's) down onto the cab floor. */
  function sink(mesh: THREE.Object3D, s: number, floor: number) {
    mesh.scale.y = s;
    mesh.position.y = floor * (1 - s);
  }
  owner.animate(({ now, dt }) => {
    trains.forEach((tr) => {
      tr.cars.forEach((c) => rail.drawCar(c, stepAlpha()));
      if (tr.steel) rail.drawCar(tr.steel, stepAlpha());
    });
    rail.drawCar(wagonCar, stepAlpha());
    // A drawbar and buffers between each pair of vehicles as they are drawn (couplings.ts).
    couplings.begin();
    for (const tr of trains) {
      const list = carsOf(tr);
      for (let n = 1; n < list.length; n++)
        couplings.link(
          list[n - 1]!,
          list[n]!,
          n === 1,
          n === 1 && 'coupler' in tr.bodySpec ? tr.bodySpec.coupler : undefined,
        );
    }
    couplings.end();
    swingDoors(dt);
    cutCab(dt);
    drawWagon();
    drawSteel();
    for (const tr of trains)
      if (tr.shudder)
        tr.cars.forEach((c, n) => {
          c.rock.rotation.z = Math.sin(now * 0.073 + n * 1.3) * 0.018 * tr.shudder;
          c.rock.position.x = Math.sin(now * 0.097 + n * 1.3) * 0.035 * tr.shudder;
        });
  }, 7);
  owner.cleanup(() => {
    for (const tr of kitTrains) crates.clearCrates(tr.deck);
  });
  return {
    restore,
    accepted(e: RailwayAccepted) {
      if (e.op === 'rail.call') {
        // A request from aboard rings that train's bell for everyone in earshot; a lever's sounds at its halt. The
        // event names the train when it's yours; a friend's is found by who rides which.
        const line = LINE_HALTS[e.id]?.line;
        // Ring the accepted bell on the train serving that line.
        const tr =
          e.train !== undefined ? trains[e.train] : trains.find((t) => trackLine(t.slot) === line && riderOf(t, e.pid));
        const loco = tr?.carByRole('engine');
        if (!tr || trackLine(tr.slot) !== line || !loco || !riderOf(tr, e.pid)) return;
        bell(loco.x, loco.z);
        return;
      }
      if (e.op !== 'rail.boilerFit') return;

      // Two of the camp's little guys run to the loco's side and bolt the boiler on (step 8).
      const loco = first.carByRole('engine'),
        out = wagon.TRAIN_CARS[0]!.hx + 0.5;
      const x = loco.x + Math.cos(loco.yaw) * out,
        z = loco.z - Math.sin(loco.yaw) * out;
      folk.boltAt(x, z, land.H(x, z));
    },
    /** The hauled boiler is still flying to this loco's saddle (boiler-view.ts). */
    holdBoiler(fn: () => boolean) {
      boilerFlying = fn;
    },
    /** Where the old loco's boiler sits, as a world matrix (the hauled boiler flies to it; boiler-view.ts). */
    boilerSeat(): THREE.Matrix4 {
      first.boiler.updateWorldMatrix(true, false);
      return seatMatrix.copy(first.boiler.matrixWorld);
    },
    /** The little guy's stool on the engine of line `k`'s `n`th train (folk.ts), once it runs: his feet on the
     * footrest, facing forward. Folk has a driver a train. */
    driverSeat(k: number, n: number) {
      const tr = trains.filter((t) => t.line === k)[n];
      if (!tr || (!tr.modernBody && !tr.boiler.visible) || tr.carByRole('engine').y < -30) return null;
      const st = tr.bodySpec.driver;
      return {
        mesh: tr.meshByRole('engine'),
        top: st.footrest,
        up: st.seat - st.footrest - 0.035,
        x: st.x,
        z: st.z,
        yaw: 0,
      };
    },
    /** Every car a train can have, for the little guys' give-way (folk.ts `traffic`): one out of use waits under the
     * land. */
    cars: () => [...trains.flatMap((tr) => [...tr.cars, ...(tr.steel ? [tr.steel] : [])]), wagonCar],
    /** The trains drawn on line `k` now, each as its ends along the line (m) some seconds from now by its accepted
     * row: the leg it is on, or where it stands (path-refuge.ts TrainAhead). */
    onLine: (k: number): TrainAhead[] =>
      // Refuge traffic includes the cave-origin cars running on the lap.
      trains
        .filter((tr) => trackLine(tr.slot) === k && tr.out)
        .map((tr) => (sec: number) => {
          const along = trainAlong(trainRow(adapter.read.world(), tr.slot), k, clock + sec * 10) / 100;
          const row = trainRow(adapter.read.world(), tr.slot);
          const { bounds } = layoutOf(tr, row.wagon, !!tr.steel && tr.carOn);
          const hi = 'frontDrawbar' in tr.bodySpec ? 2.2 + tr.bodySpec.coupler + tr.bodySpec.frontDrawbar : bounds.hi;
          return {
            lo: along + (tr.line === k ? bounds.lo : -hi),
            hi: along + (tr.line === k ? hi : -bounds.lo),
          };
        }),
    isTrain: (platform: Platform | null) =>
      platform === wagonCar.platform ||
      trains.some((tr) => tr.steel?.platform === platform || tr.cars.some((c) => c.platform === platform)),
    /** Aboard a running line: "Request stop: <halt>" for the next halt your own train would run through, from any of
     * its cars; greyed once it stops there anyway. The press pulls the bell cord on this tab and names the train
     * (docs/plans/generic-lines.md, 7: only it serves the ask); the bell rings when the server accepts it. */
    targets(): Interactable[] {
      const w = adapter.read.world(),
        b = me.body;
      if (!line2Trains(w) || !b) return [];
      // Standing on a car or sitting in one of its chairs (a sitter is off the deck: carry.seat).
      const on = aboard();
      const tr = on && trains.find((t) => carsOf(t).some((c) => c.platform === on));
      if (!tr || RAIL_TRAINS[tr.slot]!.cargo) return [];
      // The bell cord requests a stop on the track beneath this car.
      const k = trackLine(tr.slot);
      // The open stops, not their count: a count reads the railhead at its last head.
      const ask = trainRequestable(trainRow(w, tr.slot), k, trainStops(w, k), adapter.read.tickNow());
      if (!ask) return [];
      const id = LINE_HALTS.findIndex((h) => h.line === k && h.stop === ask.stop);
      const halt = LINE_HALTS[id];
      if (!halt) return [];
      const at = askAt.set(b.position.x, b.position.y + 1.2, b.position.z);
      const verb = `Request stop: ${halt.name}`;
      if (ask.requested) return [{ id: 'railway-request-aboard', verb, at, blocked: 'Stop requested' }];
      return [
        {
          id: 'railway-request-aboard',
          verb,
          at,
          run: () => {
            cordPull(at.x, at.z);
            adapter.callTrain(id, ask.dir as -1 | 1, tr.slot);
          },
        },
      ];
    },
    trainFlying: () => ({ logs: flyingLogs, rails: flyingRails }),
    update(dt: number) {
      wake.update(dt);
      answer.update(dt);
      const w = adapter.read.world(),
        tick = adapter.read.tickNow(),
        on = line2Trains(w);
      if (on && !secondVisible) {
        secondVisible = true;
        answerPending = true;
        wake.start();
        first.puffs = 1; // The first steam marks the shared wake tick; the existing wake sequence follows.
      }
      if (answerPending && on && tick >= trainWakeAt(LINE2, railRow(w).trains)) {
        answerPending = false;
        answer.start();
      }
      // Each line's open stops, worked out once for the frame and shared by the lamps.
      const stops = RAIL_LINES.map((_l, k) => trainStops(w, k));
      legKitFlight.forEach((flight) => {
        if (flight.poured.length) flight.poured = flight.poured.filter((active) => active());
      });
      const marks = kitMarks(w, tick);
      // What the open leg's rack gained since the last frame: a yard leg's unload splits between it and the yard.
      const gains = lastRack.map((last, k) => {
        const row = legRow(w, k);
        const gain = { logs: Math.max(0, row.rackLogs - last.logs), rails: Math.max(0, row.rackRails - last.rails) };
        last.logs = row.rackLogs;
        last.rails = row.rackRails;
        return gain;
      });
      trains.forEach((tr) => {
        const row = trainRow(w, tr.slot);
        let riderPlatform;
        const standing = on && row.phase === TRAIN_PHASE.STAND && row.at >= 0;
        if (standing && tr.seen && tr.last?.phase === TRAIN_PHASE.RUN && !tr.last.freight && !row.freight) {
          const engine = tr.carByRole('engine');
          bell(engine.x, engine.z, undefined, 0.04);
        }
        if (tr.riderCar) {
          tr.coachStepDown = Math.max(0, Math.min(0.25, tr.coachStepDown + (standing ? dt : -dt)));
          if (standing) {
            // The platform at this stand belongs to the running line.
            const halt = RAIL_HALTS.findIndex((h) => h.line === trackLine(tr.slot) && h.stop === row.at);
            riderPlatform =
              trackLine(tr.slot) === LINE2 && row.at === gorgeStop
                ? gorgeRiderPlatform(!!row.track && !railPlatformEnd(w, LINE2, row.at, tick, stops[LINE2]))
                : railCallPlatform(w, halt, row.track ? -1 : 1, tick);
            const coach = tr.carByRole('rider');
            tr.coachStepSide = Math.sign(
              (riderPlatform.x / 100 - coach.x) * Math.cos(coach.yaw) -
                (riderPlatform.z / 100 - coach.z) * Math.sin(coach.yaw),
            );
          }
          poseCoachSteps(tr.coachSteps, tr.coachStepSide, coachStepAmount(tr.coachStepDown));
        }
        const riders =
          on && Number.isFinite(row.riders) ? Math.max(0, Math.min(TRADE.riderPlaces, Math.floor(row.riders))) : 0;
        if (tr.riderCar)
          folk.folk.updateRiderShuffle(
            tr.slot,
            riders,
            tr.riderCar,
            tr.last?.phase === TRAIN_PHASE.RUN &&
              row.phase === TRAIN_PHASE.STAND &&
              trackLine(tr.slot) === LINE2 &&
              row.at === routeAhead(w, lineRoute(LINE2), trainDir(tr.last)),
            // The crowd meets the coach at the halt on its running line.
            on && trackLine(tr.slot) === LINE2 && row.phase === TRAIN_PHASE.STAND ? row.at : -1,
            riderPlatform,
            tr.coachSteps,
            tr.coachStepSide,
            tr.seen && (tr.last?.to === row.at || tr.last?.arrived === row.arrived),
            tick,
          );
        tr.board?.set(marks.get(tr.slot) ?? '');
        // Joined from the shed on a live tick: its cars grow in over JOIN_S (their bodies are whole at once).
        if (tr.seen && tr.last?.phase === TRAIN_PHASE.SHED && row.phase !== TRAIN_PHASE.SHED) {
          tr.join = 0;
          whistle(tr.carByRole('engine').x, tr.carByRole('engine').z);
        }
        if (tr.join >= 0) {
          tr.join += dt;
          const u = reducedMotion ? 1 : Math.min(1, tr.join / JOIN_S),
            s = Math.max(0.02, u * u * (3 - 2 * u));
          // Each car grows from the rails under it (its frame hangs BOTTOM + hy under the body's centre).
          for (const c of grown(tr)) {
            c.mesh.scale.setScalar(s);
            c.rock.position.y = -(BOTTOM + c.hy) / s;
          }
          if (u >= 1) tr.join = -1;
        }
        // Amber: on its way to a request stop it will make, its riders' or a lever's it serves (so a train running
        // through a lit lever is dark, and the one behind it lit). Red: held, standing for the block or the headway.
        // The lamp reads requests for the running stops.
        const lit = railTrainAsked(w, tr.slot, tick, stops[trackLine(tr.slot)]);
        if (lit !== tr.lamp.on) {
          tr.lamp.on = lit;
          tr.lamp.material.color.set(lit ? LAMP.on : LAMP.off);
        }
        const held = railTrainHeld(w, tr.slot, tick);
        if (held !== tr.hold.on) {
          tr.hold.on = held;
          tr.hold.material.color.set(held ? HOLD.on : HOLD.off);
        }
        const worn = (on || boilerRow(w).state === 'fitted') && !(tr.slot === 0 && boilerFlying()),
          fit = on ? (row.boiler ?? 0) : 0;
        // The platform beat: the train's own row took a faster fit on a live tick (it stands at the Village). A
        // puff of steam covers the swap, then a clank and a short squash, then a toot. Riders keep their seats: no
        // collider or seat changes.
        const loco = tr.meshByRole('engine');
        // Garage step 4: any change of row plays it (a trade line's swap back too, its flatbed leaving under the steam).
        if (tr.seen && fit !== tr.wears && tr.beat < 0 && !reducedMotion) {
          tr.beat = 0;
          tr.model.chimneyTop.getWorldPosition(beatAt);
          // The same steam at the tail, where the steel car or flatbed comes on (posed there already, under the land)
          // or goes.
          const kitCar = tr.carByRole('kit'),
            tail = wearsTail(tr, fit) || wearsTail(tr, tr.wears) ? tr.steel : null;
          for (let i = 0; i < (tail ? 32 : 18); i++)
            emit({
              x: (i < 18 ? beatAt.x : tail!.x) + (Math.random() - 0.5) * (i < 18 ? 1.6 : 3),
              y: (i < 18 ? beatAt.y - 0.9 : kitCar.y) + Math.random() * 1.2,
              z: (i < 18 ? beatAt.z : tail!.z) + (Math.random() - 0.5) * (i < 18 ? 1.6 : 3),
              vx: (Math.random() - 0.5) * 0.7,
              vy: 0.5 + Math.random() * 0.9,
              vz: (Math.random() - 0.5) * 0.7,
              life: 1.4,
              size: 0.7,
              color: BEAT_STEAM,
              daylight: true,
              alpha: 0.9,
              grow: [1, 2.6],
              fade: 0.6,
              shape: 'dust',
            });
        }
        let wears = fit;
        if (tr.beat >= 0) {
          const before = tr.beat;
          tr.beat += dt;
          const at = (t: number) => before < t && tr.beat >= t;
          if (tr.beat < BEAT.swap) wears = tr.wears;
          if (at(BEAT.swap)) clank(tr.carByRole('engine').x, tr.carByRole('engine').z);
          // The coupling: the steel car is on the tail from the swap, and its own clank lands there after the engine's.
          if (at(BEAT.couple) && wearsTail(tr, fit) && tr.steel) clank(tr.steel.x, tr.steel.z);
          const u = (tr.beat - BEAT.swap) / BEAT.squash;
          const k = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
          loco.scale.set(1 + 0.04 * k, 1 - 0.07 * k, 1 + 0.04 * k);
          if (at(BEAT.toot)) whistle(tr.carByRole('engine').x, tr.carByRole('engine').z);
          if (tr.beat >= BEAT.toot || !on) {
            tr.beat = -1;
            loco.scale.set(1, 1, 1);
          }
        }
        tr.seen = true;
        // A restore, a late join and reduced motion have no beat: the car is there with the row.
        const tailOn = wearsTail(tr, wears);
        // A flatbed that uncouples with this tab's player on it: they are first set on the halt's platform, where
        // the train stands (it changes rows only standing at its depot), never left in the air.
        if (tr.carOn && !tailOn && tr.steel && ridesOn(aboard(), [tr.steel]) && me.body) {
          // The platform at this stand belongs to the running line.
          const halt = RAIL_HALTS.findIndex((h) => h.line === trackLine(tr.slot) && h.stop === row.at);
          if (halt >= 0) {
            const p = railCallPlatform(w, halt, row.track ? -1 : 1, tick);
            const car = tr.steel;
            const peers = [...remotes.values()].flatMap((r) =>
              r.entered && r.avatar ? [{ pid: r.pid, pos: r.avatar.position }] : [],
            );
            // Riders arriving on the same tick reserve successive clear spots in player-id order.
            let ahead = peers.filter(
              (r) =>
                r.pid &&
                r.pid < adapter.read.pid &&
                Math.abs(r.pos.y - car.y) < 3 &&
                Math.hypot(r.pos.x - car.x, r.pos.z - car.z) <= Math.hypot(car.spec.hx, car.spec.hz) + PLAYER_R,
            ).length;
            const y = p.y / 100 + PLAYER_R + 0.05;
            let x = p.x / 100,
              z = p.z / 100;
            const floor = rayHit();
            for (const offset of [0, 1.85, -1.85, 3.7, -3.7, 5.55, -5.55, 7.4, -7.4]) {
              const cx = p.x / 100 + offset * Math.sin(car.yaw);
              const cz = p.z / 100 + offset * Math.cos(car.yaw);
              if (peers.some(({ pos }) => Math.abs(pos.y - y) < 3 && Math.hypot(cx - pos.x, cz - pos.z) < 0.9))
                continue;
              if (
                offset &&
                !raycastClosest(
                  { x: cx, y: p.y / 100 + 0.15, z: cz },
                  { x: cx, y: p.y / 100 - 0.15, z: cz },
                  { mask: SCENERY_GROUP },
                  floor,
                )
              )
                continue;
              x = cx;
              z = cz;
              if (ahead-- === 0) break;
            }
            teleport(me.body, x, y, z);
            me.body.velocity.set(0, 0, 0);
          }
        }
        tr.carOn = tailOn;
        const long = wearsLong(tr, wears);
        if (wears !== tr.wears) {
          tr.wears = wears;
          if (tr.cab) tr.cab.body.visible = !long && !tr.modernBody;
          tr.long.body.visible = long;
          const c = long ? tr.long.chimney : shape.ENGINE_BOILER.chimney;
          tr.model.chimneyTop.position.set(0, c.y, c.z);
        }
        tr.boiler.visible = worn && !long && !tr.modernBody;
        if (tr.modernBody) tr.long.body.visible = false;
        tr.long.boiler.visible = tr.long.lashing.visible = worn && long && !tr.modernBody;
        if (worn !== tr.fitted()) tr.fit(worn);
        if (tr.last && on && row.phase === TRAIN_PHASE.RUN && tr.last.phase !== TRAIN_PHASE.RUN) {
          const engine = tr.carByRole('engine');
          const work = RAIL_TRAINS[tr.slot]!.cargo;
          if (work) chuff(engine.x, engine.z, 1);
          whistle(engine.x, engine.z, undefined, work);
        }
        // A train-fed job's kit unloads at its own halt: Q6's at Far Head, Q7's at the Pier, onto that job's rack.
        const kit = tr.line === LINE2 ? LINE2_STATIONS[line2Active(w)] : undefined;
        if (
          kit?.feed === 'train' &&
          tr.last &&
          row.phase === TRAIN_PHASE.STAND &&
          row.at === kit.kitStop &&
          (tr.last.phase !== TRAIN_PHASE.STAND || tr.last.at !== kit.kitStop) &&
          tr.last.logs - (tr.last.workLogs ?? 0) + tr.last.rails > 0
        ) {
          unloading = true;
          flyingLogs = tr.last.logs - (tr.last.workLogs ?? 0);
          flyingRails = tr.last.rails;
          const count = crates.deckCount(tr.deck, 'fill'),
            logs = flyingLogs,
            rails = flyingRails;
          for (let i = 0; i < count; i++) {
            const to = depotPlace(LINE2_STATIONS.indexOf(kit), new THREE.Vector3());
            to.y += 0.5;
            crates.hopOff(tr.deck, i, to, i * 0.09, () => {
              // A partially owed kit may contain unequal timber and steel. Divide each accepted total over the
              // visible crates so every piece is released exactly once, including a short final crate.
              const share = (n: number) => Math.floor((n * (i + 1)) / count) - Math.floor((n * i) / count);
              flyingLogs = Math.max(0, flyingLogs - share(logs));
              flyingRails = Math.max(0, flyingRails - share(rails));
              if (!flyingLogs && !flyingRails) {
                unloading = false;
                tr.count = -1;
              }
            });
          }
        }
        if (
          !skipGiftFlights &&
          tr.last &&
          RAIL_TRAINS[tr.slot]!.cargo &&
          standing &&
          row.at === 1 &&
          row.freight > tr.last.freight
        ) {
          const deck = tr.meshByRole('kit').getWorldPosition(new THREE.Vector3());
          deck.y += tr.carByRole('kit').spec.top + 0.4;
          pieces.send(
            'stone',
            new THREE.Vector3(QUARRY_LOADER.x, QUARRY_LOADER.top + 0.7, QUARRY_LOADER.z),
            deck,
            { dur: 0.55, apex: 1.6 },
            owner,
          );
        }
        tr.railBundle.visible = row.giftRails > 0 || !!(row.spareBill && row.rails);
        tr.stones.visible = row.workStone > 0;
        tr.timber.visible = !row.workStone;
        tr.bundle.visible = row.gift + row.workLogs + row.workStone > 0 || !!(row.spareBill && row.logs);
        if (
          !skipGiftFlights &&
          tr.last &&
          row.workLogs + row.workStone !== (tr.last.workLogs ?? 0) + (tr.last.workStone ?? 0) &&
          (row.at === 0 ||
            (row.at === 1 && row.workStop === 3) ||
            row.at === (tr.last.workStop === 4 ? 1 : tr.last.workStop))
        ) {
          workGiftTrip(
            owner,
            row,
            row.workLogs + row.workStone - (tr.last.workLogs ?? 0) - (tr.last.workStone ?? 0),
            !!(row.workStone || tr.last.workStone),
            tr.last.workStop === 4,
            tr.bundle,
            homeBins[row.workStone || tr.last.workStone ? 1 : 0]!,
            quarryLogBin,
            depotPlace,
          );
        }
        if (
          !skipGiftFlights &&
          tr.last &&
          !tr.last.spareBill &&
          row.spareBill &&
          standing &&
          (row.at === 1 || row.at === 2)
        )
          spareFlights(owner, row.at, tr.bundle.getWorldPosition(new THREE.Vector3()), row.logs, row.rails);
        const delta = !skipGiftFlights && tr.last ? row.gift - (tr.last.gift ?? 0) : 0;
        giftTrip(owner, w, tr.line, row, delta, tr.bundle, homeBins[0]!, legKitFlight);
        const railDelta = !skipGiftFlights && tr.last ? row.giftRails - (tr.last.giftRails ?? 0) : 0;
        if (railDelta < 0)
          giftTrip(owner, w, tr.line, row, railDelta, tr.railBundle, homeBins[0]!, legKitFlight, 'rail');
        // A leg's kit hops from the car to its rack (the greybox route's step 4 review, answer b: 8 m over the up
        // track at Ring Island, then onto each railhead's), drawn as the Q kits' unload is. The rows moved the units
        // on the tick the train stood; the rack's view draws each once its crate lands (legKitFlight). On any line
        // (greybox leg 2, step 4): line 2's car at High Gorge sets the incline's kit on its first rack, what that
        // rack gained, and the rest into the yard beside it (legYardFlight); the `ns` and `bay` cars onto their heads'.
        const leg =
          tr.last?.legKit && row.phase === TRAIN_PHASE.STAND && (tr.count > 0 || tr.tailCount > 0)
            ? (legsServed(w, tr.line).find((k) => legKitDrop(w, tr.line, k) === row.at) ?? -1)
            : -1;
        if (leg >= 0 && tr.last) {
          const logs = tr.last.logs - row.logs + delta,
            rails = tr.last.rails - row.rails + railDelta,
            keep = kitShown(tr, row),
            tailKeep = tailShown(tr, row),
            // The crates hop off the kit car first, then (a Strong train's) off its flatbed.
            fromKit = Math.max(0, tr.count - keep),
            count = fromKit + Math.max(0, tr.tailCount - tailKeep);
          if (logs >= 0 && rails >= 0 && logs + rails > 0 && count > 0) {
            // A yard leg's rack stands at this drop (its feeder's destination) only while nothing is laid; then line 2
            // sets on it what it gained this frame (the sim's legKitRoom: the rack's lack first, then the yard). Once a
            // section is laid the rack is at the leg's head, and line 2's whole unload goes into the yard.
            const rackGain = gains[leg]!,
              rackFlight = legKitFlight[leg]!,
              yardLeg = RAIL_LEGS[leg]!.line !== tr.line,
              rackHere = !yardLeg || legRow(w, leg).laid === 0,
              onRack = !rackHere
                ? { logs: 0, rails: 0 }
                : yardLeg
                  ? { logs: Math.min(logs, rackGain.logs), rails: Math.min(rails, rackGain.rails) }
                  : { logs, rails };
            rackGain.logs -= onRack.logs;
            rackGain.rails -= onRack.rails;
            const toYard = { logs: logs - onRack.logs, rails: rails - onRack.rails },
              rack = legRack(RAIL_LEGS[leg]!, legRow(w, leg).laid),
              yard = yardLeg ? legYardSpot(leg) : null;
            rackFlight.logs += onRack.logs;
            rackFlight.rails += onRack.rails;
            legYardFlight.logs += toYard.logs;
            legYardFlight.rails += toYard.rails;
            // A rack across a track (Ring Island's, 8.4 m over the up track; High Gorge's, over line 2's up track):
            // the arc tops out HOP_OVER above the rails, so a tumbling crate (0.71 m to its far corner) clears a cab
            // roof (3.3 m) standing under it.
            // The crates split as the units do: the rack's share first, then the yard's.
            const rackCrates =
              toYard.logs + toYard.rails > 0
                ? Math.round((count * (onRack.logs + onRack.rails)) / (logs + rails))
                : count;
            const kitCar = tr.carByRole('kit'),
              aim = rackCrates > 0 || !yard ? { x: rack.x / 100, z: rack.z / 100 } : yard,
              far = Math.hypot(aim.x - kitCar.x, aim.z - kitCar.z) > 6,
              over = far ? kitCar.y - (BOTTOM + kitCar.hy) + HOP_OVER : undefined;
            for (let i = 0; i < count; i++) {
              const first = i < rackCrates,
                there = first ? onRack : toYard,
                n = first ? rackCrates : count - rackCrates,
                j = first ? i : i - rackCrates,
                flight = first ? rackFlight : legYardFlight,
                spot = first || !yard ? { x: rack.x / 100, y: rack.y / 100, z: rack.z / 100 } : yard;
              const to = new THREE.Vector3(spot.x, spot.y + 0.5, spot.z);
              const share = (u: number) => Math.floor((u * (j + 1)) / n) - Math.floor((u * j) / n);
              crates.hopOff(
                i < fromKit ? tr.deck : tr.tailDeck!,
                i < fromKit ? keep + i : tailKeep + i - fromKit,
                to,
                i * 0.09,
                () => {
                  flight.logs = Math.max(0, flight.logs - share(there.logs));
                  flight.rails = Math.max(0, flight.rails - share(there.rails));
                },
                over,
              );
            }
            tr.count = keep;
            if (tr.tailDeck) tr.tailCount = tailKeep;
          }
        }
        drawLoad(tr, unloading && tr.line === LINE2 ? tr.count : kitShown(tr, row), row.freight, row.freightOrigin);
        drawTail(tr, row);
        if (tr.line === LINE2 && tr.last) footArrivals(tr, row, tr.last);
        tr.last = { ...row };
        if (!on) return;
        tr.puffs += tr.speed * dt * 0.25 + (tr.speed < 0.1 ? dt / 2 : 0);
        if (tr.puffs >= 1) {
          tr.model.chimneyTop.getWorldPosition(chimney);
          for (; tr.puffs >= 1; tr.puffs--)
            emit({
              x: chimney.x,
              y: chimney.y,
              z: chimney.z,
              vx: 1.2,
              vy: 1.5 + Math.random() * 0.8,
              vz: (Math.random() - 0.5) * 0.6,
              life: 2.4,
              size: tr === first && tick <= railRow(w).trains + 1 ? 0.75 : 0.3,
              color: smoke,
              alpha: tr === first && tick <= railRow(w).trains + 1 ? 0.85 : 0.35,
              drag: 0.6,
              grow: [1, 3.2],
              fade: 0.6,
            });
        }
      });
      skipGiftFlights = false;
      crates.updateCrates(dt);
      stepFootFlights(dt);
    },
    /** Where footings hop from and to: the Works rack's slot k and the pier rack's (views mounted later set these). */
    footPlaces(set: { works: FootPlace | null; pier: FootPlace | null; ring?: FootPlace | null }) {
      places = set;
    },
    /** Footings in the air: onto the wagon from the Works rack, and off it to the pier rack. */
    footFlying: () => ({ toWagon: inbound(), toPier: toPier(), toRing: toRing() }),
    loaderHook,
    inspect: () => ({
      trains: trains.map((tr) => ({
        // Inspection reports the running line and its matching along coordinate.
        line: trackLine(tr.slot),
        ...trainRow(adapter.read.world(), tr.slot),
        era: trainEngineEra(tr.slot, trainRow(adapter.read.world(), tr.slot).boiler),
        along: trainAlong(trainRow(adapter.read.world(), tr.slot), trackLine(tr.slot), clock),
        cars: carsOf(tr).map((c) => ({
          role:
            c === wagonCar
              ? 'wagon'
              : c === tr.steel
                ? tailRole(tr)
                : tr.consist.find((entry) => tr.carByRole(entry.role) === c)?.role,
          id: c.platform.id,
          x: c.x,
          y: c.y,
          z: c.z,
          riding: carry.on === c.platform,
        })),
        crates: crates.deckCount(tr.deck),
        tailCrates: tr.tailDeck ? crates.deckCount(tr.tailDeck) : 0,
        kitBoard: tr.board?.mark() ?? '',
        joinScale: +tr.carByRole('engine').mesh.scale.x.toFixed(3),
        lashed: tr.boiler.visible || tr.long.boiler.visible,
        longBoiler: tr.long.body.visible,
        stopLamp: tr.lamp.on,
        holdLamp: tr.hold.on,
        crossing: crossing(tr, trainRow(adapter.read.world(), tr.slot)),
        doors: tr.doors.map((d) => +((d.angle * 180) / Math.PI).toFixed(0)),
        cut: Object.fromEntries(Object.entries(tr.cut).map(([f, t]) => [f, +t.toFixed(2)])),
        ...(tr === wagonTrain()
          ? {
              wagon: {
                shown: wagonCar.mesh.visible,
                x: wagonCar.x,
                y: wagonCar.y,
                z: wagonCar.z,
                flying: footFlights.length,
              },
            }
          : {}),
      })),
      legKitFlying: legKitFlight.reduce((sum, f) => ({ logs: sum.logs + f.logs, rails: sum.rails + f.rails }), {
        logs: 0,
        rails: 0,
      }),
      oldTrain: { shown: !line2Trains(adapter.read.world()), rust: look.rustTrainU.value, stop: TRAIN_HOME[0] },
      bolting: folk.bolting(),
    }),
  };
}
