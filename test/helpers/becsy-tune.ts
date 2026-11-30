// Differential candidate only. A complete frame, including its failure, belongs to the caller.
import { CheckedSystem, CheckedType, createCheckedWorld } from '../../src/ecs/becsy-runtime.ts';
import { admitsTune, createTune, TUNABLES, type Tune } from '../../src/sim/tune.ts';

export type PilotEdit = {
  op: 'tune.set' | 'tune.commit';
  key: string;
  v: number;
  requestId?: string;
  expectedRevision?: number;
};

export async function checkedTune(initial: Tune = createTune()) {
  class Values {
    static schema = Object.fromEntries(
      [...TUNABLES.map((t) => t.key), 'revision'].map((key) => [key, CheckedType.float64]),
    );
    [key: string]: number;
  }
  let input: PilotEdit | undefined;
  let granted = false;
  let accepted = false;
  let projection = structuredClone(initial);
  class Apply extends CheckedSystem {
    rows = this.query((q) => q.current.with(Values).write);
    override execute() {
      const row = this.rows.current[0]!;
      const edit = input!;
      accepted = admitsTune(edit, row.read(Values).revision!, granted);
      if (!accepted) return;
      const values = row.write(Values);
      values[edit.key] = edit.v || 0;
      values.revision = values.revision! + 1;
      projection = {
        v: Object.fromEntries(TUNABLES.map((t) => [t.key, values[t.key]!])) as Tune['v'],
        revision: values.revision,
        rev: projection.rev + 1,
      };
    }
  }
  const group = CheckedSystem.group(Apply);
  const world = await createCheckedWorld([Values, group]);
  world.createEntity(Values, { ...initial.v, revision: initial.revision });
  const frame = world.createCustomExecutor(group);
  await frame.begin();
  return {
    read: () => projection,
    async apply(edit: PilotEdit, authorized: boolean) {
      input = edit;
      granted = authorized;
      await frame.execute(group, 0, 0);
      await frame.end();
      await frame.begin();
      return accepted;
    },
    async close() {
      await frame.end();
      await world.terminate();
    },
  };
}

/** Admit immediately when idle. Followers, including reads and departure, execute in submission order.
 * A rejected turn poisons its followers. Each caller receives the promise for its own turn. */
export function pilotIngress() {
  let tail: Promise<unknown> | undefined;
  return <T>(turn: () => T | Promise<T>): Promise<T> => {
    const started = tail ? tail.then(turn) : (async () => turn())();
    const own = started.then((value) => {
      if (tail === own) tail = undefined;
      return value;
    });
    tail = own;
    return own;
  };
}
