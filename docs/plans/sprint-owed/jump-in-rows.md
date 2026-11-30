# Before the sprint ships

1. The owner sets the production ADVANCE_KEY himself.
2. The owner replaces a production room himself and keeps its pin and restore command.

## Pause and More

On the live railway Pause opens You. Open Options, then More. Ordinary rooms have no Jump in entry, with Dev on or off. In a tooling jump room More still opens Jump in, with the original stage in the header and only Back to the shared island in the body. Check the lobby's Jump in game-entry button separately. The new menu uses existing words throughout. No copy drafts.

Use dev/look/evals/jump-in-page.ts with an ordinary guest, --query dev=1, and --query from=q1-done. Also look at Dev > Room for the stage selector and New empty room. These looks and the device check are owed.

## How to reach the stages

- In the current room, open Dev > Room > Replace room with stage. Each label maps to its stage ID in JUMPS (src/world/railway-jump.ts). All rows except start are available. Supply the tab's key, type the room name and confirm occupancy. The dock command is boogle.dev.run('room', 'replace', { stage, confirm, override }). The operator equivalent is npm run server -- replace <room> <stage> [--override].
- For start use Dev > Room > New empty room. For any JUMPS ID including start, /?from=<id> still uses POST /jump to create an isolated private room. Invites rejoin that room. dev/look/evals/jump-in.ts exercises this path with --query from=q3-done.
- For an accepted save use npm run look -- --rail-seed <stage> [--eval <file>]. dev/look/rail-seed.ts resolves SEED_STAGES and look-only setups. Scenario authors use writeRailSeed(t.dataDir, room, stage) before opening that local room. npm run checkpoints builds the accepted checkpoints.
- Bot segments use npm run playthrough -- --from <supported start> --to <supported goal>. dev/look/playthrough.ts selects the seeded room and bot setup. Omit --from for the fresh-room acceptance run.

## Sprint-end verification

Run the revised jump-in-page eval, room-replace scenario, unit and server suites, test:net, checkpoints and full check. Retain the played, replaced and restored hashes from dev/peer-test/ws-railway.ts. Verify invalid and duplicate requests, close-time edits, failure after backup, absent-player reset and landing, and personal state on restore. No fixture or namespace change is expected. Stage catalog and landing tests still cover the same data. No runtime proofs taken in the build sprint.

The room-replace scenario now brings Dee back in the same browser after missing the replacement. Check the cleared per-room marker, named notice and stage landing in its after-away still. test/world-reset.test.ts covers the two restore histories: the original wardrobe on a device that stayed away and a cleared wardrobe on a device that visited the replacement. The server suite and net checkpoint already exercise the pin and restore; retain fresh evidence at sprint end.

Implementation choice: keep the existing Jump in page label only where the room has seed metadata, to preserve its header and return route. The legacy menu subset is no longer used to render a player selector. No gameplay or stage changes.

End verification fixed interrupted browser cleanup. A per-room pending birth survives tab closure until boot clears local progress and finishes pruning profile claims.
