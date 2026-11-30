import { CheckedSystem, CheckedType, createCheckedWorld } from '../../src/ecs/becsy-runtime.ts';

export async function packageProbe() {
  function room(initial: number) {
    class Value {
      static schema = { n: CheckedType.float64 };
      declare n: number;
    }
    let seen = 0;
    let violate = false;
    class Read extends CheckedSystem {
      rows = this.query((q) => q.current.with(Value).read);
      override execute() {
        const entity = this.rows.current[0]!;
        seen = entity.read(Value).n;
        if (violate) entity.write(Value).n = -1;
      }
    }
    return createCheckedWorld([Value, Read]).then((world) => {
      world.createEntity(Value, { n: initial });
      return {
        world,
        read: () => seen,
        violate: () => {
          violate = true;
        },
      };
    });
  }
  const [a, b] = await Promise.all([room(13), room(29)]);
  await a.world.execute(0, 0);
  await b.world.execute(0, 0);
  const values = [a.read(), b.read()];
  a.violate();
  let write = '';
  try {
    await a.world.execute(1, 1);
  } catch (error) {
    write = String(error);
  }
  await b.world.execute(1, 1);
  await b.world.terminate();
  // A failed frame is poisoned. Discard it. terminate() would wait for the failed frame to end.
  class First extends CheckedSystem {
    order = this.schedule((s) => s.before(Second));
  }
  class Second extends CheckedSystem {
    order = this.schedule((s) => s.before(First));
  }
  let cycle = '';
  try {
    const world = await createCheckedWorld([First, Second]);
    await world.terminate();
  } catch (error) {
    cycle = String(error);
  }
  return { values, survivor: b.read(), write, cycle };
}
