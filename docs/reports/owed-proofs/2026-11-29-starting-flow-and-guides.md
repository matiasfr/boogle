# Starting flow and guide framing on HOTBOX

The plan was to check the longest revised dialogue at phone width, compare the view from a loaded player's tree before and after turning to the rack, and read the hall board after eight logs arrived.

## Guide card at 390 × 844

![Roundhouse turntable line and Bye at the full emulated viewport](roundhouse-guide-390.jpg)

The turntable instruction wraps onto three lines. The card has 16 px of space on either side, the entire Bye button is visible, and the touch-camera hint sits above the card. This Chromium WebGPU capture on HOTBOX used Node 26.13.0 and build 07f10773d. The harness staged the source line directly in the production conversation card with touch emulation. It passed its completed-frame and error checks under load. The still establishes layout only. The NPC encounter, typewriter animation and physical dismissal were outside this capture.

![Eight revised guide cards, each shown at full viewport width](guide-card-bottoms.jpg)

The fix-round source diff at d81806230 contains eight changed talk strings and three changed approach barks. Each cell preserves the full 390 px width and the bottom 225 px of its viewport. Reading across each row shows the kiln and footings, the pier and idle Quarry, the slab and turntable, then Hooter's High Gorge line and the Foreman's Far Head line. All eight wrap to three lines with both edges clear. Each Bye button measured 326 by 44 px at (32, 756), and all eight appear unobstructed. The separate approach bubbles were outside this card-layout check.

## Camp bill after delivery

![Friend and Guest each see the full painted hall bill after delivery](hall-eight-delivered.jpg)

Friend is on the left and Guest on the right. Each 600 × 390 view shows the entire Station 5 board, including “Needs · logs 8/24”, “rails 0/12” and “Thanks · Guest”. The two-player Camp gift harness placed each camera square to the hall board after the cart unloaded. Its live clock check passed. Both clients paint the complete count with this framing.

![Follow camera looking toward the bill from the hall center](hall-approach-eight.jpg)

In the 960 × 650 follow-camera still, the player stands at the hall center looking at the board. The accepted-seed delivery left eight logs on the bill. The board fits entirely in the viewport. The painted 8/24 is small but legible immediately to the right of the narrow post crossing the labels. Moving in front of the board gives the clearer view in the two-player pair. This sightline alone gives no reason to move the board or its colliders.

## Full back beside the Camp tree

![Three pairs from the same Camp tree, looking at the trunk then turning toward Station 1](loaded-tree-and-rack.jpg)

Each row started from the awake seed. The capture used ordinary chop inputs, checked eight carried logs and zero pending actions, then staged the player beside tree 4. The two cameras in each pair share the same player position. Each source frame was 800 × 550. The three rows use full Detail, full Detail with reduced motion, and lowest Detail with ordinary motion.

Facing the tree, all three show “Logs full” against the trunk and a full eight-slot row. The red intake pennant is outside the view, and the prompt gives no direction to the rack. After the scripted turn, a trunk hides most of the avatar, but the red triangular pennant can be seen just below the higher yellow flag and to the left of the Station 1 bill. The pennant survives both settings. These stills show what the turn reveals. Whether a new player makes that turn unaided remains open, as do later intakes and motion cadence. All three WebGPU pages advanced frames with empty error lists.

Not tested on a device.
