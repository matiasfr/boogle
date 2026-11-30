# Alpha acceptance

30 November 2026. Local HOTBOX, world v99. The lockfiles matched the previous checkout. Before the fresh-room run, heartbeat reported an empty bot queue, no active ship and 0.5 of 20 CPUs busy.

| Done means | Command | Seed | Verdict | Busy CPUs, start → end | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1, fresh room | `npm run playthrough -- --long --stall 1200 --wall 14400 --name alpha-accept-1` | Fresh | Health failure after the breaker, tick 7089 | 4.85 → 2.08 | [Report](../../.look/playthrough/alpha-accept-1/report.txt) · [session](../../.look/playthrough/alpha-accept-1/session.jsonl) |

At 2855–2860 game seconds, the bot's walk from the breaker to the outbound Village lever carried it away on the departing Camp train. It walked back, exhausting the 30-second walking budget 7.8 m short of the handle. At failure its position was (936.93, 18.45, −4.84). The driver now waits for the last car to clear that crossing.
