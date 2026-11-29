// Control actions, so every control can live on a Backbone-style gamepad (standard mapping) as well as the
// keyboard and touch. Each action claims one pad slot; src/features/gamepad.ts dispatches pad presses here. The sticks
// are fixed: left moves, right looks. This registry is also the one description of every control: the pause view's
// controls page is generated from it (src/player/guide.ts), so it cannot drift from the code.
//
//   registerAction(id, { pad, key, touch, label, detail, keys, group, order, guide, down, up, held })
//     pad     a slot from PAD (one action per slot; a clash is logged and the later action stays unbound)
//     down    () on press, up () on release, held (dt) every frame while pressed (all optional)
//     key     a KeyboardEvent.code or an array of them that also press the action (one shared listener: no repeats,
//             no Ctrl/Cmd/Alt, nothing while typing in a text field). keys (the guide row) defaults to these codes;
//             give keys too when the row shows more (ping: ['KeyG', 'Mouse1']). A code bound twice warns.
//     touch   the touch label (a string), or { label, className } to also build a .tbtn button in #touch that
//             presses the action
//     mouse   a mouse button (1 middle, 2 right) that presses the action when clicked on the canvas (preventDefault
//             on the press; setMouseGate decides when the game is taking input). Button 0 is the 'use' action's, read by
//             src/player/input.ts, which also does the look drag.
//     the rest describes the control for the guide, see below; guide: false keeps it off the guide (it is covered by
//     another row, or has nothing to show)
//   describeControl(id, { label, detail, keys, pad, touch, group, order, context })
//     a display-only row for a control with no pad action of its own (move, look). It never
//     claims a slot and never dispatches. pad may be a slot, an array of slots, or a stick: 'ls' / 'rs'. Describing
//     the same id again replaces it.
//   listControls()     every action (guide !== false) and described control as plain rows, sorted by GROUPS index,
//                      then order (default 0), then registration order
//   controlProblems()  human-readable gaps in that list (dev-time check, see src/features/controls-check.ts)
//
// Fields of a guide row:
//   label    short, sentence case ("Bring the ball back"); device-specific wording goes in detail
//   detail   a string, or { pad: '...', kbm: '...' } when a note only applies to one device
//   group    id from GROUPS
//   keys     array of alternatives: a KeyboardEvent.code ('KeyE', 'Space', 'ShiftLeft'), a mouse token ('Mouse0' click,
//            'Mouse1' middle click, 'Mouse2' right click, 'Wheel', 'MouseMove'), a combo joined with '+'
//            ('ShiftLeft+Mouse0'), a digit range 'Digit1-8', or a nested array for a cluster shown side by side
//            (['KeyW', 'KeyA', 'KeyS', 'KeyD'])
//   touch    the label of the touch button (or gesture) as the player reads it
//   context  a situation the row only applies in ('swimming', 'holding'); two rows may share a key if one has one
// A control with keys or touch must also have a pad binding (AGENTS.md: every control is playable on a gamepad).
//
// New features that add a key or touch button register an action too. Free slots: freeSlots().
// A key with no pad action of its own binds through onKey(codes, { down, up }), same guard.
//
// Menus and talk boxes read keys through onMenuKey(handler, { edge }): the handler gets a MenuPress (a MenuKey such as
// 'up', 'back' or 'confirm', a digit, repeat, modified, typing, target, preventDefault, stop), never a key code. A button
// that is not a registered action (a bespoke touch hold) wires through touchHold. Everything that listens for raw
// keys, buttons, wheel, touch or pad input lives in this file, input.ts, gamepad.ts and the other files named in
// dev/lint/policy.ts (INPUT_LAYER); the lint rule boogle/input-through-actions enforces it (owner call, 6 November).
//
// To layer behaviour onto another module's action, wrap it from onStart; never overwrite its handlers by hand. An action
// not registered yet takes the wrap when it is, so file order doesn't matter; one that never comes warns.
//   wrapAction(id, { down, up })   each wrapper is called as (next) with the handler it wraps (a no-op if there was
//                                  none) and decides whether to call it; the last wrap runs first
//   triggerAction(id, edge)        presses ('down') or releases ('up') an action, wraps included, for an input route
//                                  the registry does not bind itself (the mouse button in src/player/input.ts)
//   actionById(id)                 the registered action or null; for dev tooling and tests
// Each logs a [controls] warning when the id is missing (renamed or never registered). Re-registering an id drops its
// wraps.

import { devInputBlocked } from './dev-input.ts';

/** A key list for the guide: codes, mouse tokens, combos, ranges, or a nested cluster. */
export type Keys = (string | Keys)[];
export type Detail = string | { pad?: string; kbm?: string; touch?: string };
type Edge = () => void;
/** A row of the controls guide (listControls, controlById). */
export type ControlRow = {
  id: string;
  label: string;
  detail?: Detail;
  keys?: Keys;
  pad?: string | string[];
  touch?: string;
  group?: string;
  order: number;
  context?: string;
};
export type ActionSpec = {
  pad: string;
  key?: string | string[];
  label?: string;
  detail?: Detail;
  keys?: Keys;
  touch?: string | { label: string; className: string };
  group?: string;
  order?: number;
  context?: string;
  guide?: boolean;
  mouse?: number;
  down?: Edge | null;
  up?: Edge | null;
  held?: ((dt: number) => void) | null;
};
export type Action = {
  id: string;
  pad: string;
  label: string;
  detail?: Detail;
  keys?: Keys;
  touch?: string;
  group?: string;
  order?: number;
  context?: string;
  guide: boolean;
  down: Edge | null;
  up: Edge | null;
  held: ((dt: number) => void) | null;
  seq: number;
  button?: HTMLButtonElement | null;
};
type Described = Omit<ControlRow, 'order'> & { order?: number; seq: number; guide?: boolean };
type KeyLike = {
  code: string;
  key?: string;
  type: string;
  repeat?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: EventTarget | null;
};

// Index = button index in the W3C "standard" gamepad mapping.
export const PAD = [
  'a',
  'b',
  'x',
  'y',
  'lb',
  'rb',
  'lt',
  'rt',
  'view',
  'menu',
  'l3',
  'r3',
  'up',
  'down',
  'left',
  'right',
];
export const PAD_LABEL: Record<string, string> = {
  a: 'A',
  b: 'B',
  x: 'X',
  y: 'Y',
  lb: 'LB',
  rb: 'RB',
  lt: 'LT',
  rt: 'RT',
  view: 'View',
  menu: 'Menu',
  l3: 'L3',
  r3: 'R3',
  up: 'D-pad ↑',
  down: 'D-pad ↓',
  left: 'D-pad ←',
  right: 'D-pad →',
};

export const GROUPS: [string, string][] = [
  ['move', 'Getting around'],
  ['camera', 'Camera'],
  ['ball', 'The ball'],
  ['hands', 'Hands'],
  ['friends', 'Friends'],
  ['menu', 'Menu'],
];

const actions = new Map<string, Action>(); // id -> action
const bySlot = new Map<string, Action>(); // slot -> action
const described = new Map<string, Described>(); // id -> display-only control
let seq = 0; // registration order, the last sort key of the guide

const row = (c: Action | Described): ControlRow => ({
  id: c.id,
  label: c.label,
  detail: c.detail,
  keys: c.keys,
  pad: c.pad,
  touch: c.touch,
  group: c.group,
  order: c.order ?? 0,
  context: c.context,
});

// Gaps in one control; what a missing field would silently leave out of the guide.
function problemsOf(c: Omit<ControlRow, 'order'>) {
  const out: string[] = [];
  const at = `${c.id}:`;
  if (!c.label) out.push(`${at} no label`);
  if (!GROUPS.some(([g]) => g === c.group)) out.push(`${at} group "${c.group}" is not in GROUPS`);
  if (c.keys !== undefined && !Array.isArray(c.keys)) out.push(`${at} keys must be an array`);
  const hasPad = Array.isArray(c.pad) ? c.pad.length > 0 : !!c.pad;
  if ((c.keys !== undefined || c.touch) && !hasPad) out.push(`${at} has keys or touch but no pad binding`);
  return out;
}

const tokens = (keys: unknown) => (Array.isArray(keys) ? (keys.flat(Infinity) as string[]) : []);

export function controlProblems(list: ControlRow[] = listControls()) {
  const out = list.flatMap(problemsOf);
  const owner = new Map<string, string>(); // key token -> first control that claims it (without a context)
  for (const c of list) {
    if (c.context) continue;
    for (const t of new Set(tokens(c.keys))) {
      const first = owner.get(t);
      if (first && first !== c.id) out.push(`key ${t} is claimed by both ${first} and ${c.id}`);
      else owner.set(t, c.id);
    }
  }
  return out;
}

const warnProblems = (c: Action | Described) => {
  if (c.guide !== false) for (const p of problemsOf(c)) console.warn(`[controls] ${p}`);
};

// ---------------------------------------------------------------- keyboard
// One guard for every bound key: the name field (or any text field) keeps its letters.
export const isTyping = (e: { target?: EventTarget | null } | null | undefined) =>
  !!(e?.target as Element | null | undefined)?.closest?.(
    'input, textarea, select, [contenteditable], [data-water-panel], [data-dev-ui]',
  );
const keyBinds = new Map<string, { owner: string; down: Edge | null; up: Edge | null }>(); // code -> binding
const keysDown = new Set<string>(); // bound codes whose down ran and whose up has not
let listening = false;
const isMeta = (e: KeyLike) => e.key === 'Meta' || e.code === 'MetaLeft' || e.code === 'MetaRight';

// Dispatches a keydown/keyup to its binding; the window listener calls it, tests call it with plain objects.
// macOS sends no keyup for other keys while Cmd is held, so Cmd's keyup lets go of every bound key still down (as
// src/player/input.ts does for its held keys): a hold on one (the garage's Install, on E) cannot stay down by itself.
export function keyEvent(e: KeyLike) {
  if (e.type === 'keyup' && isMeta(e)) {
    for (const code of [...keysDown]) {
      const held = keyBinds.get(code);
      keysDown.delete(code);
      if (held && !(devInputBlocked() && held.owner !== 'dev-camera')) held.up?.();
    }
  }
  const b = keyBinds.get(e.code);
  if (!b) return false;
  if (devInputBlocked() && b.owner !== 'dev-camera') return false;
  if (e.type === 'keyup') {
    keysDown.delete(e.code);
    b.up?.();
  } else if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e)) {
    keysDown.add(e.code);
    b.down?.();
  } else return false;
  return true;
}

const codesOf = (key: string | string[] | undefined): string[] => (key === undefined ? [] : [key].flat());

export function onKey(
  key: string | string[] | undefined,
  { down = null, up = null, owner = 'onKey' }: { down?: Edge | null; up?: Edge | null; owner?: string } = {},
) {
  const codes = codesOf(key);
  for (const code of codes) {
    const was = keyBinds.get(code);
    if (was && was.owner !== owner) console.warn(`[controls] ${owner}: key ${code} is already bound by ${was.owner}`);
    else keyBinds.set(code, { owner, down, up });
  }
  if (!listening && codes.length && typeof addEventListener === 'function') {
    listening = true;
    addEventListener('keydown', keyEvent as (e: KeyboardEvent) => void);
    addEventListener('keyup', keyEvent as (e: KeyboardEvent) => void);
  }
}

const unbindKeys = (owner: string) => {
  for (const [code, b] of keyBinds)
    if (b.owner === owner) {
      keyBinds.delete(code);
      keysDown.delete(code);
    }
};

// ---------------------------------------------------------------- menu keys
/** What a menu or talk box means by a key; the codes behind each are decided here, once. */
export type MenuKey =
  'up' | 'down' | 'left' | 'right' | 'confirm' | 'interact' | 'back' | 'help' | 'tab' | 'zoomIn' | 'zoomOut';
/** A key press as a menu sees it: its meaning (null for a key no menu uses), never its code. */
export type MenuPress = {
  key: MenuKey | null;
  /** 1 to 9 for Digit1-9 and Numpad1-9. */
  digit: number | null;
  /** The Enter key (either one), as against Space, which also confirms. */
  enter: boolean;
  repeat: boolean;
  /** Shift is down. */
  shift: boolean;
  /** Ctrl, Cmd or Alt is down. */
  modified: boolean;
  /** Aimed at a text field (or a dev panel): it keeps its letters. */
  typing: boolean;
  target: EventTarget | null;
  preventDefault(): void;
  /** stopImmediatePropagation: nothing after this listener sees the key. */
  stop(): void;
};
const MENU_KEYS: Record<string, MenuKey> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Space: 'confirm',
  KeyE: 'interact',
  Escape: 'back',
  KeyH: 'help',
  Tab: 'tab',
  Equal: 'zoomIn',
  NumpadAdd: 'zoomIn',
  Minus: 'zoomOut',
  NumpadSubtract: 'zoomOut',
};
const menuPress = (e: KeyboardEvent): MenuPress => ({
  key: MENU_KEYS[e.code] ?? null,
  digit: Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]) || null,
  enter: e.code === 'Enter' || e.code === 'NumpadEnter',
  repeat: e.repeat,
  shift: e.shiftKey,
  modified: e.ctrlKey || e.metaKey || e.altKey,
  typing: isTyping(e),
  target: e.target,
  preventDefault: () => e.preventDefault(),
  stop: () => e.stopImmediatePropagation(),
});

/** A capture-phase window listener for menus: each call is its own listener, so registration order is run order. */
export function onMenuKey(
  handler: (press: MenuPress) => void,
  { edge = 'down', signal }: { edge?: 'down' | 'up'; signal?: AbortSignal } = {},
) {
  addEventListener(edge === 'down' ? 'keydown' : 'keyup', (e) => handler(menuPress(e)), { capture: true, signal });
}

// ---------------------------------------------------------------- mouse buttons
const mouseBinds = new Map<number, string>(); // button -> action id
let mouseGate: (() => boolean) | null = null;
let mouseListening = false;
/** Whether the game is taking mouse input (the player is in the world); src/player/input.ts sets it. */
export const setMouseGate = (fn: (() => boolean) | null) => (mouseGate = fn);

function bindMouse(id: string, button: number | undefined) {
  for (const [b, owner] of mouseBinds) if (owner === id) mouseBinds.delete(b);
  if (button === undefined) return;
  mouseBinds.set(button, id);
  if (mouseListening || typeof addEventListener !== 'function') return;
  mouseListening = true;
  addEventListener('mousedown', (e) => {
    const bound = mouseBinds.get(e.button);
    if (!bound || (e.target as Element | null)?.tagName !== 'CANVAS' || (mouseGate && !mouseGate())) return;
    e.preventDefault();
    triggerAction(bound, 'down');
  });
}

// ---------------------------------------------------------------- touch hold
/** A touch button that is not an action's own (its press and release are the caller's): pointer down, up and cancel. */
export function touchHold(
  el: HTMLElement,
  { down, up, cancel }: { down: () => void; up: () => void; cancel?: () => void },
) {
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    down();
  });
  el.addEventListener('pointerup', (e) => {
    e.stopPropagation();
    up();
  });
  if (cancel) el.addEventListener('pointercancel', cancel);
}

// ---------------------------------------------------------------- touch
const touchLabel = (touch: ActionSpec['touch']) => (typeof touch === 'object' && touch ? touch.label : touch);

function touchButton(action: Action, { label, className }: { label: string; className: string }) {
  const box = typeof document === 'undefined' ? null : document.getElementById('touch');
  if (!box) return null;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `tbtn ${className}`;
  btn.textContent = label;
  btn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (devInputBlocked()) return;
    action.down?.();
  });
  for (const ev of ['pointerup', 'pointercancel']) btn.addEventListener(ev, () => !devInputBlocked() && action.up?.());
  box.append(btn);
  return btn;
}

export function registerAction(
  id: string,
  {
    pad,
    key,
    label,
    detail,
    keys,
    touch,
    mouse,
    group,
    order,
    context,
    guide = true,
    down = null,
    up = null,
    held = null,
  }: ActionSpec,
) {
  if (!PAD.includes(pad)) {
    console.warn(`[controls] ${id}: unknown pad slot "${pad}"`);
    return false;
  }
  const owner = bySlot.get(pad);
  if (owner && owner.id !== id) {
    console.warn(`[controls] ${id}: pad slot ${pad} is taken by ${owner.id}; free: ${freeSlots().join(', ')}`);
    return false;
  }
  const old = actions.get(id);
  if (old && old.pad !== pad) bySlot.delete(old.pad);
  old?.button?.remove();
  unbindKeys(id);
  const action: Action = {
    id,
    pad,
    label: label ?? '',
    detail,
    keys: keys ?? (key === undefined ? undefined : codesOf(key)),
    touch: touchLabel(touch),
    group,
    order,
    context, // like describeControl's: a situation it only applies in, so it may share a key
    guide,
    down,
    up,
    held,
    seq: old?.seq ?? seq++,
  };
  actions.set(id, action);
  bySlot.set(pad, action);
  for (const wrap of waitingWraps.get(id) ?? []) applyWrap(action, wrap);
  waitingWraps.delete(id);
  // Keys and the touch button go through the action, so wrapAction reaches them too.
  onKey(key, { owner: id, down: () => action.down?.(), up: () => action.up?.() });
  bindMouse(id, mouse);
  if (typeof touch === 'object' && touch?.className) action.button = touchButton(action, touch);
  warnProblems(action);
  return true;
}

export function describeControl(
  id: string,
  {
    label,
    detail,
    keys,
    pad,
    touch,
    group,
    order,
    context,
  }: Omit<ControlRow, 'id' | 'order' | 'label'> & { label?: string; order?: number },
) {
  const c: Described = {
    id,
    label: label ?? '',
    detail,
    keys,
    pad,
    touch,
    group,
    order,
    context,
    seq: described.get(id)?.seq ?? seq++,
  };
  described.set(id, c);
  warnProblems(c);
  return c;
}

const bySort = (a: Action | Described, b: Action | Described) =>
  groupIndex(a.group) - groupIndex(b.group) || (a.order ?? 0) - (b.order ?? 0) || a.seq - b.seq;
const groupIndex = (g: string | undefined) => {
  const i = GROUPS.findIndex(([id]) => id === g);
  return i < 0 ? GROUPS.length : i;
};

// A page that has no use for a control hides it from the guide and the drawn pad; its binding stays as it was.
const hidden = new Set<string>();
export const hideControls = (ids: string[]) => ids.forEach((id) => hidden.add(id));

export function listControls() {
  return [...actions.values(), ...described.values()]
    .filter((c) => c.guide !== false && !hidden.has(c.id))
    .sort(bySort)
    .map(row);
}

// One control by id, hidden from the guide or not (glyphs.ts reads its keys and slots).
export function controlById(id: string) {
  const c = actions.get(id) ?? described.get(id);
  return c ? row(c) : null;
}

export function actionById(id: string, who = 'actionById') {
  const action = actions.get(id);
  if (!action) console.warn(`[controls] ${who}: no action "${id}"`);
  return action || null;
}

type ActionWrap = { down?: (next: Edge) => void; up?: (next: Edge) => void };
const waitingWraps = new Map<string, ActionWrap[]>();

function applyWrap(action: Action, wrap: ActionWrap) {
  for (const k of ['down', 'up'] as const) {
    if (!wrap[k]) continue;
    const next = action[k] || (() => {});
    const fn = wrap[k]!;
    action[k] = () => fn(next);
  }
}

export function wrapAction(id: string, wrap: ActionWrap) {
  const action = actions.get(id);
  if (action) return applyWrap(action, wrap);
  warnSoon ??= setTimeout(warnWaitingWraps); // once this load's module code and onStart are through
  waitingWraps.set(id, [...(waitingWraps.get(id) ?? []), wrap]);
}
let warnSoon: ReturnType<typeof setTimeout> | null = null;
function warnWaitingWraps() {
  warnSoon = null;
  for (const id of waitingWraps.keys()) console.warn(`[controls] wrapAction: no action "${id}"`);
}

/** Every action's id, hidden from the guide or not (the playtest data counts their presses). */
export const actionIds = () => [...actions.keys()];
export const triggerAction = (id: string, edge: 'down' | 'up') =>
  !devInputBlocked() && actionById(id, 'triggerAction')?.[edge]?.();

export const actionForSlot = (pad: string) => bySlot.get(pad) || null;
export const slotFor = (id: string) => actions.get(id)?.pad ?? null; // the pad slot an action is bound to
// While a modal (the pause view) takes the pad, src/features/gamepad.ts sends it each new press by slot and runs no
// action. setPadModal(null) hands the pad back.
let modal: ((slot: string) => void) | null = null;
export const setPadModal = (fn: ((slot: string) => void) | null) => (modal = fn);
export const padModal = () => modal;
// Lighter: something on screen that the game keeps playing behind (a talk box, src/player/conversation.ts) takes just
// these slots' new presses, and every other button keeps working. With stick: true it also takes the left stick, as
// 'up' / 'down' presses (with repeat), and the player stands still. setPadGrab(null) lets go.
type Grab = { fn: (slot: string) => void; slots: string[]; stick: boolean };
let grab: Grab | null = null;
export const setPadGrab = (
  fn: ((slot: string) => void) | null,
  slots: string[] = [],
  { stick = false }: { stick?: boolean } = {},
) => (grab = fn ? { fn, slots, stick } : null);
const stackedGrabs: Grab[] = [];

// Panels with independent lifetimes release their own grab, even when another panel is on top.
export function pushPadGrab(fn: Grab['fn'], slots: string[], { stick = false }: { stick?: boolean } = {}) {
  grab = null; // A panel supersedes a transient talk or skip grab.
  const entry = { fn, slots, stick };
  stackedGrabs.push(entry);
  return () => {
    const index = stackedGrabs.indexOf(entry);
    if (index >= 0) stackedGrabs.splice(index, 1);
  };
}

export const padGrab = () => grab ?? stackedGrabs.at(-1) ?? null;
// The face buttons that confirm and go back in menus and talk boxes: A and B by position, swapped on a Switch pad
// (its A is on the right; src/features/gamepad.ts calls setMenuSwap). Interact is X / □ / Y wherever you are.
let swap = false;
export const setMenuSwap = (on: boolean) => (swap = on);
export const menuSlot = (what: 'confirm' | 'back') => ((what === 'confirm') !== swap ? 'a' : 'b');
export const listActions = () => PAD.map((p) => bySlot.get(p)).filter((a): a is Action => !!a && !hidden.has(a.id));
export const freeSlots = () => PAD.filter((p) => !bySlot.has(p));
