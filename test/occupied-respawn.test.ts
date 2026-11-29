import '../dev/sim/hooks.ts';
import assert from 'node:assert/strict';
import test from 'node:test';

const { me } = await import('../src/player/state.ts');
const { fallRespawn } = await import('../src/entities/player/state.ts');
const { chaseKinematic, makePlayerBody, remotePlayerContact, NOT_SCENERY, GROUP } = await import('../src/physics/physics.ts');
const { physicsReady, teleport, addBody, removeBody, createBody, stepFixed, getMask, forEachContact } =
  await import('../src/physics/engine.ts');
const { BALL_R, BALL_MASS, PLAYER_R, SPAWN } = await import('../src/constants.ts');

type PlayerBody = ReturnType<typeof makePlayerBody>;

async function withLanding(run: (local: PlayerBody, peer: PlayerBody, y: number) => void) {
  await physicsReady;
  const floor = createBody({
    position: { x: 300, y: 79, z: 300 },
    shapes: [{ kind: 'box', hx: 2, hy: 1, hz: 2 }],
  });
  const local = makePlayerBody(false);
  const peer = makePlayerBody(true);
  const y = 80 + PLAYER_R;
  teleport(local, 300, y, 300);
  teleport(peer, 300, y, 300);
  for (const body of [floor, local, peer]) addBody(body);
  try {
    run(local, peer, y);
  } finally {
    for (const body of [peer, local, floor]) removeBody(body);
  }
}

test('an occupied landing holds its footing through ten seconds of remote presence', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    for (let i = 0; i < 600; i++) {
      contact(local, false);
      stepFixed();
    }
    assert.ok(
      Math.hypot(local.position.x - 300, local.position.y - y, local.position.z - 300) < 0.01,
      JSON.stringify(local.position),
    );
    assert.equal(getMask(peer), NOT_SCENERY & ~GROUP.LOCAL_PLAYER);
    teleport(peer, 302, y, 300);
    contact(local, false);
    assert.equal(getMask(peer), NOT_SCENERY);
    teleport(local, 302, y, 300);
    contact(local, false);
    assert.equal(getMask(peer), NOT_SCENERY & ~GROUP.LOCAL_PLAYER);
  });
});

test('the first remote pose can arrive after proxy contact has armed', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    teleport(peer, 302, y, 300);
    contact(local, false);
    stepFixed();
    teleport(peer, 300, y, 300);
    chaseKinematic(peer, 300, y, 300);
    contact(local, false);
    assert.equal(getMask(peer), NOT_SCENERY & ~GROUP.LOCAL_PLAYER);
    stepFixed();
    assert.ok(Math.hypot(local.position.x - 300, local.position.y - y, local.position.z - 300) < 0.01);
  });
});

test('an already visible peer respawning nearby leaves the stationary player in place', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    teleport(peer, 302, y, 300);
    contact(local, false);
    stepFixed();
    for (let i = 1; i <= 60; i++) {
      chaseKinematic(peer, 302 - 2 * Math.min(i / 3, 1), y, 300);
      contact(local, false);
      stepFixed();
    }
    assert.ok(Math.hypot(local.position.x - 300, local.position.z - 300) < 0.01, JSON.stringify(local.position));
  });
});

test('a stale peer pose catching up after a stacked landing leaves the local player in place', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    const dx = -1.25 * 0.8565;
    const dz = -1.25 * 0.5162;
    teleport(peer, 300 + dx, y, 300 + dz);
    teleport(local, 300, y + 0.4, 300);
    for (let i = 0; i <= 60; i++) {
      // The old pose stays clear for six steps, then interpolates to the occupied spot in three.
      const remaining = Math.max(0, 1 - Math.max(0, i - 6) / 3);
      chaseKinematic(peer, 300 + dx * remaining, y + 0.4 * (1 - remaining), 300 + dz * remaining);
      contact(local, false);
      stepFixed();
      assert.ok(Math.hypot(local.position.x - 300, local.position.z - 300) < 0.01, JSON.stringify(local.position));
    }
    assert.equal(getMask(peer), NOT_SCENERY & ~GROUP.LOCAL_PLAYER);
  });
});

test('a ball still hits the exposed side of a buddy during an occupied landing', async () => {
  await withLanding((local, peer, y) => {
    teleport(local, 299.2, y, 300);
    const contact = remotePlayerContact(peer);
    const ball = createBody({
      mass: BALL_MASS,
      position: { x: 301.5, y, z: 300 },
      shapes: [{ kind: 'sphere', r: BALL_R }],
    });
    addBody(ball);
    try {
      ball.velocity.set(-6, 0, 0);
      for (let i = 0; i < 15; i++) {
        contact(local, false);
        stepFixed();
      }
      assert.ok(ball.position.x > 300 + PLAYER_R, JSON.stringify(ball.position));
    } finally {
      removeBody(ball);
    }
  });
});

test('a buddy approaching at walking speed still nudges the local player', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    teleport(peer, 302, y, 300);
    for (let i = 0; i <= 20; i++) {
      chaseKinematic(peer, 302 - i * 5.6 / 60, y, 300);
      contact(local, false);
      stepFixed();
    }
    assert.ok(local.position.x < 299.5, JSON.stringify(local.position));
  });
});

test('players who walk apart after a stacked arrival can nudge each other again', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    for (let i = 0; i <= 40; i++) {
      const distance = Math.min(i, 40 - i) * 5.6 / 60;
      chaseKinematic(peer, 300 + distance, y, 300);
      contact(local, false);
      stepFixed();
      if (i === 0) assert.equal(getMask(peer), NOT_SCENERY & ~GROUP.LOCAL_PLAYER);
      if (i === 20) assert.equal(getMask(peer), NOT_SCENERY);
    }
    assert.ok(local.position.x < 299.5, JSON.stringify(local.position));
  });
});

test('a long fall at terminal speed cannot shove a waiting player', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    // Presence rounds the guest's x/z to centimetres on the waiting player's page.
    const x = 299.99745, z = 300.00326;
    teleport(peer, x, y + 12, z);
    for (let i = 0; i <= 75; i++) {
      chaseKinematic(peer, x, y + Math.max(0, 12 - i * 20 / 60), z);
      contact(local, false);
      stepFixed();
      assert.ok(Math.hypot(local.position.x - 300, local.position.y - y, local.position.z - 300) < 0.01,
        JSON.stringify(local.position));
    }
    // After the fall the peer walks clear, then walks back into ordinary solid contact.
    for (let i = 1; i <= 40; i++) {
      chaseKinematic(peer, x + Math.min(i, 40 - i) * 5.6 / 60, y, z);
      contact(local, false);
      stepFixed();
      if (i === 20) assert.equal(getMask(peer), NOT_SCENERY);
    }
    assert.ok(local.position.x < 299.5);
  });
});

test('a buddy landing an ordinary jump can still make head contact', async () => {
  await withLanding((local, peer, y) => {
    const contact = remotePlayerContact(peer);
    // Jump across from a ledge: the feet reach the head before dropping a normal jump height.
    teleport(peer, 300.3, y + 2.5, 300);
    let touched = false;
    for (let i = 0; i <= 30; i++) {
      const descent = Math.max(0, i - 15) * 5 / 60;
      chaseKinematic(peer, 300.3, y + 2.5 - descent, 300);
      contact(local, false);
      stepFixed();
      forEachContact(local, (_x, _y, _z, other) => { if (other === peer) touched = true; });
    }
    assert.ok(touched);
    assert.equal(getMask(peer), NOT_SCENERY);
  });
});

test('a second fall respawn leaves clearance for a player already at spawn', async () => {
  await physicsReady;
  const previous = me.body;
  const peer = makePlayerBody(true);
  try {
    const first = makePlayerBody(false);
    me.body = first;
    teleport(first, 40, -30, 20);
    fallRespawn();

    assert.deepEqual([first.position.x, first.position.z], [SPAWN.x, SPAWN.z]);
    teleport(peer, first.position.x, first.position.y, first.position.z);
    addBody(peer);
    const second = makePlayerBody(false);
    me.body = second;
    teleport(second, 55, -30, 10);
    fallRespawn();
    assert.ok(
      Math.hypot(second.position.x - peer.position.x, second.position.z - peer.position.z) >= 2 * PLAYER_R,
      'both accepted fall respawns selected the same position',
    );
  } finally {
    removeBody(peer);
    me.body = previous;
  }
});

test('a full spawn ring falls back to the original spawn', async () => {
  await physicsReady;
  const previous = me.body;
  const peers: ReturnType<typeof makePlayerBody>[] = [];
  try {
    const player = makePlayerBody(false);
    me.body = player;
    for (let k = 0; k < 7; k++) {
      teleport(player, 55, -30, 10);
      fallRespawn();
      const peer = makePlayerBody(true);
      const { x, y, z } = player.position;
      assert.ok(peers.every((other) => Math.hypot(x - other.position.x, z - other.position.z) >= 2 * PLAYER_R));
      teleport(peer, x, y, z);
      addBody(peer);
      peers.push(peer);
    }
    teleport(player, 55, -30, 10);
    fallRespawn();
    assert.deepEqual([player.position.x, player.position.z], [SPAWN.x, SPAWN.z]);
  } finally {
    for (const peer of peers) removeBody(peer);
    me.body = previous;
  }
});
