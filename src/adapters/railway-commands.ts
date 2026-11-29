// Durable command receipts for non-predicted actions in the railway session.
import type { RailwayMirror } from '../world/railway-replicate.ts';
import type { ServerPacket } from '../world/replicate.ts';
import { RULE_STEPS } from '../world/room-clock.ts';

/** Non-predicted commands share the railway session, request sequence and bounded window. */
export type CommandAccepted = {
  op: string;
  fields: Readonly<Record<string, unknown>>;
  epoch: number;
  request: number;
  tick: number;
};
export type CommandRefusal = Omit<CommandAccepted, 'tick'> & {
  reason: 'refused' | 'taken' | 'rate' | 'order' | 'session' | 'storage' | 'unknown';
};
type Command = Omit<CommandAccepted, 'tick'> & { wire: Record<string, unknown> };

export function createRailwayCommands(rail: RailwayMirror) {
  const commands = new Map<number, Command>();
  const commandAccepted = new Set<(event: CommandAccepted) => void>();
  const commandRefused = new Set<(event: CommandRefusal) => void>();

  function refuseCommand(command: Command, reason: CommandRefusal['reason']) {
    commands.delete(command.request);
    const { op, fields, epoch, request } = command;
    for (const fn of commandRefused) fn({ op, fields, epoch, request, reason });
  }
  function settleCommands(p: ServerPacket) {
    // A refill can carry the only durable receipt; unlike visual effects these notifications must survive it.
    if (!rail.synced() || p.m) return;
    for (const command of commands.values()) {
      const { op, fields, epoch, request } = command;
      const refusal = p.rej?.find(([e, r]) => e === epoch && r === request);
      if (refusal) {
        const reason = refusal[2];
        refuseCommand(
          command,
          reason === 'order' || reason === 'session' || reason === 'taken' || reason === 'rate' ? reason : 'refused',
        );
      } else if (p.ok?.some(([e, r, n]) => e === epoch && r === request && n > 0)) {
        commands.delete(request);
        for (const fn of commandAccepted) fn({ op, fields, epoch, request, tick: Math.floor(p.tk / RULE_STEPS) });
      } else if (p.ack?.[0] === epoch && p.ack[1] >= request) {
        // An ack alone is not proof of success: an outcome can have aged out of the bounded server history.
        refuseCommand(command, 'unknown');
      }
    }
  }

  return { commands, commandAccepted, commandRefused, refuseCommand, settleCommands };
}
