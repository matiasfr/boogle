# 6.9 Social: honk and ping

- **Honk.** T / pad Y / touch Honk: a short cartoon honk with a note over your head. Every honk takes a tone from
  a shared chord that changes every 10 s of shared world time (Am7, Em7, Dm7, C6/9, looping; eight voices from A3 to
  G5, none a semitone apart), so honks heard together always make a chord. Your colour sets your home voice and a
  flavour (reedier on odd colours); each press picks a different shape (honk, short toot, honk-honk up a chord tone,
  low bwomp an octave down) that also steps your voice, so a honk isn't the same twice running. It plays at once,
  never waiting for a beat. When 3 or more different players honk within about 1 s, every client plays their notes
  as a held chord with 14 sparkles per player involved (cooldown 1.2 s). Your own honks are capped at one per
  300 ms; received honks at 3 per sender per second. Distance fades the volume.
- **Ping.** G / middle click / pad D-pad ← / touch Ping: a marker where you aim, labelled "Ball!" (the aim passes
  within 1.6 m of the ball), "Train!" (within 3 m of a train deck), "Rails here!" (within 3 m of a rail stack or the
  next railhead section's bed), or "Look!" in that priority order, in your colour with your name, for
  4 s (0.5 s fade), pinned to the screen edge with an arrow when off screen. Range 90 m, own cooldown 1 s, received
  one per 800 ms per sender.
- **Reply.** Ping within 6° of a friend's live marker or tap their card on touch. Everyone who can still see that ping
  sees your name and “On my way” in your colour and hears your chime. Each reply extends the card by 2 s and shares
  the ping cooldown. “Train!”, “Rails here!” and “On my way” are placeholder words for the owner.
  Honk while someone else's ping is the newest live marker and its card shows your name and a musical note in
  your colour. Each tab updates the same reply row when it hears the honk, at any distance.
- **Ping sound.** Two soft sine notes in your colour's pitch an octave up (a fifth for ball, sixth for train, fourth for rails and third for look),
  quiet, with a gentle onset and a short tail.
- **Sync kind.** Neither is state: reliable room messages `{ t: 'honk', v }` (v: the shape, 0 to 3; missing reads as
  0), `{ t: 'ping', x, y, z, k, seq }` and `{ t: 'ping', k: 'omw', of, seq }`. A reply names the pinger's tab
  (`of`) and the original marker's 16-bit sequence number. Both must match the live marker. Messages are validated
  and rate limited on receipt ([src/sim/social.ts](../../src/sim/social.ts)).
- **Files.** [src/features/honk.ts](../../src/features/honk.ts), [src/features/ping.ts](../../src/features/ping.ts),
  [src/sim/social.ts](../../src/sim/social.ts).
- **Related ideas.** [research/communal-progression.md](../research/communal-progression.md) uses the honk chord as the
  template for together moments.

## Optional accounts

Pause → Options → Account uses the existing menu, controller focus and touch buttons. Guests can **Save PIN**
to keep their current identity, or **Sign in** with a five-digit PIN (a text field with numeric input mode;
spaces/hyphens are accepted and leading zeroes are preserved). No account is required to start playing.
An account keeps identity only: progress stays with each room; name, colour, wardrobe, settings and visit
memory remain on the device. Signing into another identity reloads and does not merge the guest's belongings.
A signed-in player's button for it reads **Switch account** (owner, [18 November](../decisions-controls.md#d-2026-11-18-decisions-page-controls)).

The server generates the PIN. Save PIN and **Replace PIN** show it once, with the warning: “If you lose your
PIN and every device is signed out, you’ll need a new account.” Dismissal clears the reveal. It is never
auto-copied or stored locally. Replace PIN first warns that the old PIN stops working and other devices sign out.
**Sign out** confirms that the player needs the PIN to return, then reloads as a new guest without resetting
the room. An unavailable session shows the account problem with reload, sign-in and sign-out routes. An expired or
replaced session (18 November) has **Sign in** as its main button with focus, no reload, and the whole pause menu
hides the solo island behind a solid dim until the player signs in or resumes;
blocked persistent storage is labelled “this visit only”. Lost create/replace replies recover account status
when possible and offer replacement, never pretend the PIN was saved.

The same account in the same room uses the newer connection. The older one says “You're playing in another tab
or on another device.” **Play here** reloads to take over. Different rooms keep separate progress.

Account credentials stay in `boogle.account` (excluded from look storage evidence). Form/reveal text is private
to the page and excluded from the look text observer; account actions emit no playdata marks. Capture proofs
mask the PIN before taking screenshots. Files: [account-page.ts](../../src/player/account-page.ts),
[account.ts](../../src/player/account.ts), [pause-pages.ts](../../src/player/pause-pages.ts).

## Voice chat

Added for the 9 November playtest. Voice is room-wide by default and off until you press **Join voice** in the
Pause main page. That press opens the mic prompt; on iOS, media is also allowed to play while the mic is open. After
that each listener hears other voices at their chosen range. Pause shows **Mute** / **Unmute** and **Leave voice**, plus a
chip for each person in voice: a green dot glows while they talk, grey means connecting or muted, and coral reads
"Can't connect". While you are in voice a small pill sits beside the corner menu: a mic icon and the names of whoever
is talking, or the count of people in voice. When you are muted the pill greys and the mic is struck through in coral.
Tapping the pill mutes or unmutes. During play, **V** (D-pad ↓ on a pad, which play leaves free) mutes or unmutes;
it does nothing outside voice. It is kept off the controls guide, and while you are in voice the Pause row says
the mute key for your input followed by “mutes”.

- **How.** Audio-only WebRTC between every pair of tabs in voice (a mesh: fine for 2 to 4). Echo cancellation, noise
  suppression and auto gain are on. Public STUN only (Google, Cloudflare), with no TURN relay, so strict NATs and some
  cellular networks can't connect. That pair retries twice, then shows "Can't connect" instead of hanging.
- **Sync kind.** Presence `vc` (1 in voice, 2 muted; missing means not in voice) says who to link to. Of each pair, the
  smaller tab id offers. Offer, answer and ICE are room messages `{ t: 'rtc', to, k, n, ... }` addressed to one tab.
  The server relays each one only to that tab ([src/net/rtc-wire.ts](../../src/net/rtc-wire.ts) shape and size caps,
  its own 20/s bucket) and never into the world or a save. The server relays only between two tabs whose presence both
  carry `vc`, and nothing more to a socket with over 64 KB unsent. A joined tab answers only tabs whose presence says
  they are in voice. It holds an early offer for 3 s while that presence arrives, and ignores a second offer within
  1 s of the link it would replace. A tab that never presses the button opens no mic and no connection, and nobody can
  listen in without showing as in voice.
- **Mic lost.** If the mic track ends (iOS backgrounding, a headset unplugged), you leave voice and Pause says "Mic
  stopped"; Join voice takes a fresh mic.
- **Lifecycle.** Voice stays on while the tab is hidden, if the browser keeps it alive. Leaving voice, closing the page,
  or losing the room closes every link, and the player rejoins whoever is there when the room comes back. A reload is
  a new tab: the old link closes as soon as its presence no longer says `vc`, and the new one is offered to at once.
  Nobody stays linked while the roster doesn't show them in voice. A brief server reconnect doesn't drop calls: the
  room keeps every peer's presence through it.
- **Sound.** Everyone plays each voice from its own `<audio>` element. On Safari the audio session switches
  to play-and-record while the mic is open and back to playback
  after. In Pause, **Hear** offers **Everyone** and **Nearby** even before joining (placeholder copy).
  Nearby remembers each listener's choice locally. Each peer plays at full
  volume through 6 m of horizontal distance, fades along a smoothstep curve and reaches silence at 30 m. Below 5%
  volume their chip dims and adds “· far” (placeholder). The talking dot and HUD still identify distant speakers.
  Nearby uses element volume where supported. On iOS, where element volume is read-only, switching to Nearby
  routes each live voice through its own Web Audio gain directly to the speakers. Game mute and volume leave friends
  audible. Switching back to Everyone restores element playback during the call.
- **Files.** [src/features/voice.ts](../../src/features/voice.ts), [voice.css](../../src/features/voice.css),
  [src/netplay/voice-mesh.ts](../../src/netplay/voice-mesh.ts), [src/net/rtc-wire.ts](../../src/net/rtc-wire.ts), the
  relay in [server/src/host/hosted-room.ts](../../server/src/host/hosted-room.ts). Proof: `node dev/look/voice-proof.ts`.

---

Part of the [game design document](../game-design.md) (as built). Update this file in the same commit as a change a player can see.
