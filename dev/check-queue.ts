import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

type Ticket = {
  pid: number;
  label: string;
  priority: number;
  number: number;
  capacity: number;
  held: boolean;
  claim?: number;
};
type Filed = Ticket & { file: string };

const retrySignal = new Int32Array(new SharedArrayBuffer(4));
function ticketFileOp<T>(action: () => T): T {
  for (let attempt = 0; ; attempt++) {
    try {
      return action();
    } catch (error) {
      const { code } = error as NodeJS.ErrnoException;
      if (process.platform !== 'win32' || attempt === 10 || !['EPERM', 'EACCES', 'EBUSY'].includes(code ?? ''))
        throw error;
      Atomics.wait(retrySignal, 0, 0, 10);
    }
  }
}

function alive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
}

function scan(directory: string): Filed[] {
  return fs.readdirSync(directory).flatMap((name) => {
    if (!name.endsWith('.json')) return [];
    const file = path.join(directory, name);
    let ticket: Ticket;
    try {
      ticket = JSON.parse(ticketFileOp(() => fs.readFileSync(file, 'utf8'))) as Ticket;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
    if (alive(ticket.pid)) return [{ ...ticket, file }];
    ticketFileOp(() => fs.rmSync(file, { force: true }));
    return [];
  });
}

export async function acquireCheckSlot(label = `${path.basename(process.cwd())}: ship-check`) {
  if (process.env.BOOGLE_CHECK_QUEUE === '0') return () => {};
  const capacity = Number(process.env.BOOGLE_CHECK_CONCURRENCY ?? 1);
  if (!Number.isSafeInteger(capacity) || capacity < 1)
    throw new Error('BOOGLE_CHECK_CONCURRENCY must be a positive integer');
  const patience = Number(process.env.BOOGLE_CHECK_WAIT_MS ?? 15 * 60_000);
  if (!Number.isFinite(patience) || patience < 0) throw new Error('BOOGLE_CHECK_WAIT_MS must be a nonnegative number');
  const directory = process.env.BOOGLE_CHECK_QUEUE_DIR ?? path.join(os.tmpdir(), 'boogle-check-queue');
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = path.join(directory, `${process.pid}-${randomUUID()}.json`);
  const temp = file + '.tmp';
  const ticket: Ticket = {
    pid: process.pid,
    label,
    priority: process.env.BOOGLE_CHECK_PRIORITY === '1' ? 1 : 0,
    number: 0,
    capacity,
    held: false,
  };
  const publish = () => {
    fs.writeFileSync(temp, JSON.stringify(ticket));
    ticketFileOp(() => fs.renameSync(temp, file));
  };
  const release = () => {
    ticketFileOp(() => fs.rmSync(file, { force: true }));
    ticketFileOp(() => fs.rmSync(temp, { force: true }));
    process.off('exit', release);
    process.off('SIGINT', interrupt);
    process.off('SIGTERM', terminate);
  };
  const interrupt = () => process.exit(130);
  const terminate = () => process.exit(143);
  process.once('exit', release);
  process.once('SIGINT', interrupt);
  process.once('SIGTERM', terminate);

  const start = performance.now();
  let nextLog = 0;
  const canStart = (all: Filed[]) => {
    const limit = Math.min(capacity, ...all.map((t) => t.capacity));
    return (
      all.filter((t) => t.held).length < limit &&
      !all.some(
        (t) =>
          t.file !== file &&
          !t.held &&
          (t.number === 0 ||
            t.priority > ticket.priority ||
            (t.priority === ticket.priority &&
              (t.number < ticket.number || (t.number === ticket.number && t.file < file)))),
      )
    );
  };
  try {
    publish();
    ticket.number = Math.max(0, ...scan(directory).map((t) => t.number)) + 1;
    publish();
    for (;;) {
      let all = scan(directory);
      // Order admission claims separately from waiters. A late priority arrival can pass a queued
      // builder, but must see any slot the builder acquired during that arrival.
      if (ticket.claim === undefined && canStart(all)) {
        ticket.claim = 0;
        publish();
        ticket.claim = Math.max(0, ...scan(directory).map((t) => t.claim ?? 0)) + 1;
        publish();
        all = scan(directory);
      }
      const claim = ticket.claim;
      if (
        claim !== undefined &&
        !all.some(
          (t) =>
            t.file !== file &&
            t.claim !== undefined &&
            (t.claim === 0 || t.claim < claim || (t.claim === claim && t.file < file)),
        )
      ) {
        ticket.held = canStart(all);
        delete ticket.claim;
        publish();
        if (ticket.held) return release;
      }
      const blockers = all.filter((t) => t.held);
      const behind = blockers.length ? blockers.map((t) => `${t.label} (pid ${t.pid})`).join(', ') : 'other waiters';
      const waited = performance.now() - start;
      if (waited >= patience) throw new Error(`check queue: timed out after ${patience} ms behind ${behind}`);
      if (waited >= nextLog) {
        console.log(`check queue: ${label} waiting behind ${behind}`);
        nextLog = waited + 60_000;
      }
      await delay(Math.min(250, patience - waited));
    }
  } catch (error) {
    release();
    throw error;
  }
}
