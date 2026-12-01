# Ring Island steel in the shared pool

At Home, bring the Bay line to the table in a room with that trade open, its first fit unpaid, no steel landed and a cast on Ring Island's rack. Select Quick. Its one-steel bill should be funded. Capture the install and the rack in a second tab before and after acceptance. The rack should lose one bar and Home should remain empty. The longer boiler should still show 0/1 before the first landing. Check the two-store bill at Port Quay, the Home-first debit when both have stock, and the train collecting the remaining cast bars.

The Bigger cradle in the old plan has been retired. The host test uses Bay Quick, a current first fit with no landed-steel prerequisite. The garage seed that promises all 12 bars at Home still waits for actual landings. Both posts' bill text now distinguishes the rack and a mixed pool. Drafts for the owner's edit are “on Ring Island” and “in Home's bay and on Ring Island”.

The new saved and replicated integer is Steel.spent. A rack-funded install reduces Steel.rack, increases Steel.spent and leaves Shed.spent alone. Include this in the combined namespace history and regenerate test/fixtures/railway-golden.json and server/test/fixtures/world-host-trace.jsonl.gz at sprint end. Even cold worlds acquire the zero field.

Only typecheck and changed-file lint are in the build pass. The new railway-steel-host case, save/load and mirror behavior, install and malformed-save suites, full checks, server and network suites, loop pacing, scenarios, two-tab look and device behavior remain unverified. Checkpoints A and C are covered by the sprint-end verification.
