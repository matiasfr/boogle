# Engine era wiring evidence

## 1. Resolve the era

Cold boot of the local production entry with a fresh v101 trains-on room on HOTBOX. The existing red steam train ran into Home (stand at 1400 cm), departed, then stopped at Camp (20700 cm). Opened both the [running view](../engine-eras/wiring/steam-running.png) and [Camp stand](../engine-eras/wiring/steam-camp.png). The slot inspection reported steam throughout.

31 targeted assertions passed across the era, railway component schema, deploy admission and first railway replay shard. The only fixture changes are the worldNs headers of rail-schema and railway-golden. No operation, checkpoint component or stage result changed. No model change or copy edit in this step.

## 2. Steam engine A

The existing A sidecar now supplies the consist, collider, standing decks, driver, door and cutaway through one body specification. Cold-booted the production entry at boiler-camp. The solo fitter took and fitted the real boiler. Slot 0 left Camp at 20700 cm, ran to Home and stood at 1400 cm before its next departure. Opened the [Home arrival](../engine-eras/wiring/steam-home.png). Cab/step, works layout, Home seat-trip and board cue checks passed (the cue test uses Node's module-mock flag). No shared rows or goldens moved.
