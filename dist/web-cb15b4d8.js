// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/error.js
/**
* Thrown by a tracked read whose value is currently pending (an async memo /
* `createSignal(asyncFn)` / projection / store derivation that hasn't settled
* yet). Surfacing through the reactive graph is what suspends the consumer
* scope — the nearest enclosing `<Loading>` boundary catches the throw and
* renders its fallback until the source resolves.
*
* App code rarely catches this directly; `<Loading>` is the canonical
* handler. The error type is exposed for advanced cases — e.g. interop layers
* that bridge Solid's pending-throw protocol to a different async strategy,
* or tests that want to assert on the suspension shape.
*
* @example
* ```ts
* // Advanced: distinguish "not ready yet" from a real error in custom
* // boundary plumbing. App code should rely on `<Loading>` / `<Errored>`.
* try {
*   const value = readReactiveSource();
* } catch (err) {
*   if (err instanceof NotReadyError) throw err; // re-throw to suspend
*   reportError(err);
* }
* ```
*/
var NotReadyError = class extends Error {
	constructor(r) {
		const o = Error;
		const t = o.stackTraceLimit;
		if (t) o.stackTraceLimit = 0;
		super();
		if (t) o.stackTraceLimit = t;
		this.source = r;
	}
};
var StatusError = class extends Error {
	constructor(r, o) {
		try {
			var t = String(o instanceof Error ? o.message : o);
		} catch {}
		super(t, { cause: o });
		this.source = r;
	}
};
/** Return the user's error from an internal status wrapper. */ function unwrapStatusError(r) {
	return r instanceof StatusError ? r.cause : r;
}
var NoOwnerError = class extends Error {
	constructor() {
		super("");
	}
};
var ContextNotFoundError = class extends Error {
	constructor() {
		super("");
	}
};
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/constants.js
const REACTIVE_MANUAL_WRITE = 1024;
/** L2, rule 3 — the node's LAST pass was a render effect's read of the
* future as committed (`frameRead`): the frame shows the committed world
* beside a future it also derives from, and re-derives at the landing.
* Survives its own pass's wipe; the next pass's wipe clears it (a pass that
* re-derived the frame — in the future, or without the held read — owes the
* landing nothing). The landing consumes it (the transaction's `_reruns`). */ const REACTIVE_FRAME_READ = 2048;
/**
* A dependency write landed while this subscriber was mid-recompute — a
* nested pull committed beneath one of its reads (#3037). The heap refuses
* RECOMPUTING nodes, so recompute's tail consumes this latch and reschedules:
* values the pass read before the nested commit are stale. Only set for
* links validated this pass (gen-current): a write to an untouched link is
* either re-read later in the pass (fresh) or trimmed with it (not a dep).
*/ const REACTIVE_MISSED_WAKE = 4096;
/** The pass was served a node's ambient staging — written this flush, not
* held. If the flush parks, the pass is the frame's with it (the same sync
* frame as the async): a verdict read cannot break it out. Per pass. */ const REACTIVE_STAGED_READ = 16384;
/** An observation-lifecycle node found unobserved by a settle (#2934) while
* a pass of it was already queued — a source's landing re-enqueued the
* `_blocked` reader it walks (`settlePendingSource`). The release waits for
* that pass: a memo nobody read has still produced what the flushes it
* missed gave it (D-22, #4474), so the queued pass runs, then `recompute`'s
* tail releases the node. Survives the head wipe; the tail consumes it. */ const REACTIVE_RELEASE_AFTER = 1 << 22;
/** A computed its own owner reads (a memo reading the memo it created): the
* owner sits below it (heights put owners first), so a wake of it wakes the
* owner too — the owner's pass re-creates it and is what its readers see. */ const REACTIVE_OWNER_READS = 1 << 23;
/** A member of the uncommitted frame a held pass built (ruling A): set at
* the park seam on every computed under a staged node (`holdFrame`). Never
* shown, it has no screen: its reads are its transaction's, whichever flush
* runs it (`bornInto`, #4010). Cleared by its commit. */ const CONFIG_HELD_FRAME = 1 << 20;
/** F-1 (#3305): a commit published this flight's inputs
* beneath it — the node was pending, nothing staged, when it committed — so
* its committed value is torn against the visible frame. A render effect
* revealing it cannot be a stale reader: it observes the flight (pends,
* holds) instead of showing the pre-flight value. Outlives the flight that
* earned it for as long as the node stays pending, and no longer: the
* commit that lands a value clears it. */ const CONFIG_INPUTS_PUBLISHED = 1024;
/** D-41: the staged value in `_pendingValue` is an error — an
* answer of the held frame, published at its landing like a value. */ const CONFIG_STAGED_ERROR = 1 << 21;
/** F-10: the node was written inside a recompute that ran OUTSIDE a flush
* (a creation-time compute — boundary machinery, a mapArray's first run). Such
* a write is promoted at that recompute's end: readers in the same block see
* it. Cleared when the next flush begins; set only on that rare path. */ const CONFIG_PROMOTED = 1 << 22;
const NOT_PENDING = {};
const defaultContext = {};
/**
* Brand symbol used by `Refreshable<T>` values (projection stores, async
* memos) to expose their underlying computation to `refresh()`. Not part of
* the user-facing API.
*
* @internal
*/ const $REFRESH = Symbol("refresh");
const NewSet = Set;
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/owner.js
function markDisposal(e) {
	let n = e.pe;
	while (n) {
		n.R |= 32;
		markDisposal(n);
		n = n.Ge;
	}
}
let cleanupError;
/** Runs a cleanup or `unobserved` hook; a throw is collected, not raised. @internal */ function runCleanup(e) {
	try {
		e();
	} catch (e) {
		cleanupError ||= [e];
		schedule();
	}
}
/** Rethrows the error `runCleanup` collected, once; `drop` discards it. @internal */ function rethrowCleanupError(e) {
	const n = cleanupError;
	cleanupError = void 0;
	if (n && !e) throw n[0];
}
function disposeChildren(e, n = false, r) {
	const t = e.R;
	if (t & 64) return;
	if (n) {
		if (!r && e.T !== null && (e.T.me !== null || e.T.Le !== null)) disposeChildren(e, false, true);
		e.R = t | 64;
		if (e.X) {
			clearInFlight(e);
			if (e.m & 1 && e.T?.Re != null || t & 2048 || pendingNodes.length) schedule();
		}
	}
	let l = r ? e.T.me : e.pe;
	if (r) e.T.me = null;
	else e.pe = null;
	while (l) {
		l.l &= -33;
		deleteFromHeap(l, dirtyQueue);
		clearDeps(l);
		l.Me = l;
		disposeChildren(l, true);
		l = l.Ge;
	}
	if (!r) e.be = 0;
	if (n && !r && !(t & 32) && e._parent !== null && !(e._parent.R & 64)) {
		const n = e.Me;
		const r = e.Ge;
		if (n !== null) n.Ge = r;
		else e._parent.pe = r;
		if (r !== null) r.Me = n;
		e.Me = null;
	}
	runDisposal(e, r);
	if (n && e.ze) {
		const n = e.ze;
		e.ze = void 0;
		runCleanup(n);
	}
}
function linkChild(e, n) {
	const r = e.pe;
	n.Me = null;
	n.Ge = r;
	if (r !== null) r.Me = n;
	e.pe = n;
}
function runDisposal(e, n) {
	const r = n ? e.T.Le : e.ke;
	if (!r) return;
	if (n) e.T.Le = null;
	else e.ke = null;
	if (Array.isArray(r)) for (let e = r.length - 1; e >= 0; e--) runCleanup(r[e]);
	else runCleanup(r);
}
function childId(e, n) {
	while (e.l & 4 && e._parent) e = e._parent;
	if (e.id != null) return formatId(e.id, n ? e.be++ : e.be);
	throw new Error();
}
/**
* Allocates and returns the next stable child id for `owner`. Used by
* hydration plumbing and `createUniqueId`. Not part of the user-facing API.
*
* @internal
*/ function getNextChildId(e) {
	return childId(e, true);
}
/**
* The id a freshly-created node inherits: an explicit `options.id` wins;
* transparent nodes share their parent's id; otherwise the parent's next
* child id is consumed (or `undefined` outside an id-carrying tree).
*/ function inheritId(e, n, r) {
	return e?.id ?? (n ? r?.id : r?.id != null ? getNextChildId(r) : void 0);
}
function formatId(e, n) {
	const r = n.toString(36), t = r.length - 1;
	return e + (t ? String.fromCharCode(64 + t) : "") + r;
}
/**
* Returns the current reactive **owner** — the lifecycle node that the next
* `cleanup()` / `onCleanup()` / `createSignal()` etc. will be attached to.
*
* Returns `null` if called outside any owner. Capture the owner with
* `getOwner()` and re-enter it later with `runWithOwner(owner, fn)` to attach
* disposables created from a callback (event handler, async resolution, etc.)
* back to a component's lifecycle.
*
* @example
* ```ts
* function defer<T>(fn: () => T) {
*   const owner = getOwner();
*   queueMicrotask(() => runWithOwner(owner, fn));
* }
* ```
*/ function getOwner() {
	return context;
}
/**
* Low-level: registers `fn` as a disposal callback on the current owner.
* Most code should use `onCleanup()` from `solid-js`, which adds dev-mode
* checks. `cleanup()` is the unchecked primitive used by internals; `owner`
* (internal) targets a specific owner's disposal list instead of the ambient
* one.
*/ function cleanup(e, n = context) {
	if (!n) return e;
	if (!n.ke) n.ke = e;
	else if (Array.isArray(n.ke)) n.ke.push(e);
	else n.ke = [n.ke, e];
	return e;
}
function disposeRootSelf(e = true) {
	disposeChildren(this, e);
	if (cleanupError && !globalQueue.Y) rethrowCleanupError();
}
/**
* Creates a fresh owner attached as a child of the current owner (or as a
* detached root if there is none). Used by framework internals to group
* cleanups; app code should use `createRoot()` (host a reactive scope outside
* a component) or `runWithOwner()` (re-enter a captured owner).
*
* @internal
*/ function createOwner(e) {
	const n = context;
	const r = e?.transparent ?? false;
	const t = {
		id: inheritId(e, r, n),
		l: r ? 4 : 0,
		R: 0,
		Qe: true,
		Ke: n?.Qe ? n.Ke : n,
		pe: null,
		Ge: null,
		Me: null,
		ke: null,
		A: n?.A || defaultContext,
		be: 0,
		T: null,
		_parent: n,
		dispose: disposeRootSelf
	};
	if (n) linkChild(n, t);
	return t;
}
/**
* Creates a reactive root — an owner scope with its own `dispose()`. A root
* created inside an existing owner is owned by it and is disposed when the
* parent is disposed; call `dispose()` to tear it down earlier. To create a
* root that outlives its creator, detach explicitly:
* `runWithOwner(null, () => createRoot(...))`. Pass `id` to seed hydration
* ids for the tree it owns.
*
* `dispose()` tears down every signal, memo, effect, and `onCleanup`
* registered inside the root.
*
* Use this to host long-lived reactive scopes outside of a component (custom
* controllers, app bootstrapping, tests). Inside a component, prefer
* letting Solid's component lifecycle own things.
*
* @example
* ```ts
* // At module level there is no owner, so this root lives until disposed.
* const dispose = createRoot(dispose => {
*   const [n, setN] = createSignal(0);
*   createEffect(() => n(), value => console.log(value));
*   setInterval(() => setN(x => x + 1), 1000);
*   return dispose;
* });
*
* // Later, to tear everything down:
* dispose();
*
* // Inside an owner (component, effect, another root), detach explicitly
* // if the root must outlive its creator:
* const detached = runWithOwner(null, () => createRoot(d => d));
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/owner-introspection/create-root
*/ function createRoot$1(e, n) {
	const r = createOwner(n);
	return runWithOwner(r, e, disposeRootSelf.bind(r, true));
}
let laneStageHook = null;
/** A guess was written (guesses.ts `optimisticWrite`): the arms only a guess
* reaches (CONFIG_GUESS) — a build without `createOptimistic` or
* `createOptimisticStore` never sets it, and its bundler folds them. */ let guessing = false;
/** Verdicts (verdict.ts). */ let observeFlightHook = null;
/** Live transactions — opened, unmerged, not landed. Scanned at every seam
* while non-empty; nothing on the plain path. */ const transactions = [];
/** A transaction (listed here) or a lane (lanes.ts lists its own). */ function newTransaction(e, o = null) {
	const n = {
		ln: [],
		rn: [[], []],
		fn: [],
		eo: null,
		_parent: o,
		P: e,
		Pe: null,
		tt: 0,
		nt: false,
		nn: null,
		Ue: false,
		un: false,
		I: null
	};
	if (!e) transactions.push(n);
	return n;
}
/** The lane the running pass is work of; set at `recompute`'s head from the
* node, moved by a derivation's lane read, saved and restored around the
* pass. */ let passLane = null;
/** The transaction this flush parks into: set by the first join, merged
* with every further one. Consumed at the seam. A join outside a flush (a
* mount's pending observer, a write to a held node, an action opening)
* schedules the seam that consumes it: membership is the tick's — the same
* synchronous frame — and the next tick's writes are not this one's. */ let flushTransaction = null;
/** The transaction the passes running OUTSIDE a flush this tick derive from
* (a mainline mount, a mainline re-pass): the passes' own (A29, creation-
* time form — "the entry is the pass's alone"): their results are staged
* into it, and nothing else in the tick is — a write made after the mount
* is a mainline write, a render effect mounted beside it a stale reader.
* Inside a flush, or in a tick that already has its transaction (an
* action's body), the frame joins instead (`flushTransaction`) — except a
* first pass a loading boundary that has not shown content catches (`own`,
* A29's boundary exemption, #3540): it is the boundary's, not the tick's,
* and a flush that has joined nothing keeps it pass-scoped as outside one.
* Cleared by the flush the join schedules, and at the end of a flush that
* set it. */ let passTx = null;
function joinPassTx(e, o) {
	if (globalQueue.Y && !o || flushTransaction !== null) return joinFuture(e);
	if (passTx === null) passTx = resolveTx(e);
	else merge(resolveTx(e), passTx);
	schedule();
}
/** The transaction holding a node (CONFIG_HELD set), resolved through
* merges; the path is compressed. */ function txOf(e) {
	return e.T.Re = resolveTx(e.T.Re);
}
/** `t` resolved through merges while it is still parked or open; null once
* it has landed. */ function liveTx(e) {
	e = resolveTx(e);
	return transactions.indexOf(e) !== -1 ? e : null;
}
function resolveTx(e) {
	while (e.eo !== null) e = e.eo;
	return e;
}
function joinFuture(e) {
	const o = e && liveTx(e), n = flushTransaction;
	if (n === null) {
		if (e === null || o) flushTransaction = o || newTransaction(false);
	} else if (o) merge(o, n);
	if (!globalQueue.Y) schedule();
}
function merge(e, o) {
	e = resolveTx(e);
	o = resolveTx(o);
	if (e === o || e.P || o.P) return;
	e.eo = o;
	o.tt += e.tt;
	o.nt ||= e.nt;
	append(o.ln, e.ln);
	append(o.rn[0], e.rn[0]);
	append(o.rn[1], e.rn[1]);
	append(o.fn, e.fn);
	if (e.I !== null) append(o.I ??= [], e.I);
	transactions.splice(transactions.indexOf(e), 1);
}
/** A15: a hold is a property of the async node — observed pending by a
* render reader. A transaction is blocked while a node it holds, in flight,
* has one: a pending render effect (the frame itself), or a pending held
* node a render effect reads. A stale reader served the committed value
* never went pending, but derives from the flight all the same (#3494) and
* is still linked to it; a memo between them is pending, and held, too — so
* one hop of `_subs` is the chain. Reads of the reader's LAST pass only (the
* link's generation is the pass's): a tail kept for A30 — the committed
* frame's dependency, awaiting the run that retires it — is not a read of
* the flight, and a reader that stopped reading releases it (O3, #3494).
* An errored pass (NotReady included) did not stop: it never got there, and
* its full list stands (A30) — the reads it did not reach still observe. A
* flight nobody renders holds nothing (A29). Only the nodes `t` still owns
* count: one a lane took over since is the lane's to wait on. A guess whose
* own truth is in flight blocks the lane's parent, not the lane — it stands
* in for the flight (A17: "visible until its own fetch settles"). */ function blocked(e) {
	return e.tt !== 0 || blockedBy(e.ln, e) || false;
}
/** `own`: the pending node's filter (`ownFlights` passes `ownSource`) — a
* parameter, not a flag, so a build without lanes or guesses (the only
* callers of `ownFlights`) does not retain `ownSource`. */ function blockedBy(e, o, n) {
	for (let t = 0; t < e.length; t++) {
		const l = e[t];
		if (!(l.m & 1) || l.R & 64 || l.l & 8192 || l.T.Re !== null && txOf(l) !== o || n && !n(l, o) || guessing) continue;
		if (l.i === 1) {
			if (onScreen(l, o)) return true;
			continue;
		}
		for (let e = l.o; e !== null; e = e.t) {
			const n = e.u;
			if ((n.i === 1 && n.m & 1 && true || n.R & 2048 || n.l & 16384 && n.m === 1) && (e.Ne === n.de || n.T?.U != null) && !(n.R & 64) && onScreen(n, o)) return true;
		}
	}
	return false;
}
/** A frame reader whose say counts for `t`'s hold — `t` the transaction
* being judged: not a zombie whose removal `t` stages (A15 #3463: a re-ask
* in the unmount frame lands its pending on the zombie it unmounts — the
* compiled <Show> of #3372; a zombie blocks every other judgment while it
* is visible, a lane's reveal included: only the commit that disposes it
* makes its say moot), and not behind a fallback (A33: a boundary showing its fallback is the display of
* everything under it, so a reader there is not on screen and holds
* nothing — boundaries.ts). */ function onScreen(e, o) {
	return !(e.R & 32 && removalStagedBy(e, o));
}
/** A15 (#3463): a reader whose removal is staged — a zombie, parked by a
* pass awaiting its commit — is still on screen and live for every hold,
* except the transaction staging its removal: for that one its say is moot
* (done, and the commit disposes it; not done, and it stays parked). The
* staging transaction is the one holding the pass that parked the frame:
* the nearest non-zombie ancestor. */ function removalStagedBy(e, o) {
	while (e?.R & 32) e = e._parent;
	return e?.l & 256 && e.T?.Re != null && txOf(e) === resolveTx(o);
}
/** Unchanged passes this flush whose stale dependency tail awaits the
* flush's verdict (A30, #3469): trimmed when the flush commits, kept when
* it parks — the committed frame still derives from the previous pass's
* dependencies, and a write to one of them must reach the node until a
* committing pass replaces it. */ const heldTrims = [];
function heldTrim(e) {
	heldTrims.push(e);
}
/** Zombies popped from the dirty heap this flush (`deferZombie`). The seam
* decides their fate: a park cancels them (the writes that dirtied them are
* held with it); a commit runs the survivors — the ones whose owner is still
* awaiting its commit — in height order, after the commits that would have
* disposed them (#3546). No second heap: the list is the deferral. */ const deferredZombies = [];
function deferZombie(e) {
	deleteFromHeap(e, dirtyQueue);
	e.R &= -4;
	deferredZombies.push(e);
}
/** Put a staged node in a transaction: flagged, stamped, on its landing
* list. */ function holdNode(e, o) {
	e.l |= 256;
	list(e, o);
}
/** Put a node on a transaction's list, once: a node's `_transaction` is the
* transaction whose `_nodes` it is on (every site that sets one does the
* other), so a re-pass, a re-landing or a re-staging adds nothing. */ function list(e, o) {
	const n = ext(e);
	if (n.Re === o) return;
	n.Re = o;
	o.ln.push(e);
}
/** Hold the (uncommitted) frame under a held pass: every computed in the
* live child chain, recursively. Plain owners are walked through, not held
* — nothing reads or re-passes them. Once per park, over the parked frames
* only; recomputes pay nothing for it. A lane's node in the frame (listed on
* a lane: a verdict reader broken out of this very hold — display-ahead — or
* a derivation of a guess, CONFIG_OVERRIDE; a lane pass's effect) is the
* lane's, as the seam's own loop has it: "lane work never makes its node
* transaction work" (A15, #3698). Re-listed here it would carry the lane's
* value on the transaction's list, where the landing nulls its transaction
* and `dissolveLane` no longer finds it — a lane node with no lane, which the
* next read of it trips over (`laneRead` → `txOf`). Its frame is the lane's
* too (ruling A: a lane pass's children are the lane's), revealed and
* retired at the lane's seam. */ function holdFrame(e, o) {
	for (let n = e.pe; n !== null; n = n.Ge) {
		if (n.T?.Re?.P) continue;
		if (n.X !== void 0) {
			if (!(n.l & 256)) holdNode(n, o);
			n.l |= CONFIG_HELD_FRAME;
		}
		holdFrame(n, o);
	}
}
const dirtyQueue = {
	et: new Array(2e3).fill(void 0),
	p: false,
	Fe: 0,
	Et: 0
};
let clock = 0;
let scheduled = false;
let halted = false;
let haltNotified = false;
let syncDepth = 0;
function schedule() {
	if (halted) {
		notifyHalted();
		return;
	}
	if (scheduled) return;
	scheduled = true;
	if (!syncDepth && !globalQueue.Y) queueMicrotask(flush);
}
/**
* Permanently halts the reactive system. Called when a user error escapes
* every boundary — app state is undefined at that point, so scheduling stops
* entirely rather than limping along with a half-applied update.
*/
/**
* The key a root owner carries its client error hook under (`render`'s
* `onError`) — registered, so a runtime writes it with no import of the hook
* module (core/error-hooks.ts) and no property mangling in the way. Defined
* HERE, not there: a runtime that only writes the key must not retain the
* hook machinery (pay-for-use).
*/ const ROOT_ERROR_HOOK = Symbol.for("solid-js/root-error-hook");
const HALTED = "[REACTIVITY_HALTED]";
function haltReactivity(e) {
	if (halted) return;
	halted = true;
	rethrowCleanupError(true);
	let o = HALTED;
	const n = e !== void 0 && globalThis.reportError;
	n || e === void 0 ? console.error(o) : console.error(o, e);
	n && n(e);
}
function notifyHalted() {
	if (haltNotified) return;
	haltNotified = true;
	console.error(HALTED);
}
var GlobalQueue = class GlobalQueue {
	rn = [[], []];
	Y = false;
	flush() {
		if (this.Y) return;
		this.Y = true;
		resyncUnflushedCompanions();
		passLane = null;
		passTx = null;
		try {
			sweepDormant();
			runHeap(dirtyQueue, GlobalQueue._e);
			this.settle();
			clock++;
			scheduled = dirtyQueue.Et >= dirtyQueue.Fe || pendingNodes.length !== 0;
			this.run(1);
			this.run(2);
		} finally {
			this.Y = false;
			passTx = null;
		}
	}
	/** L2 — the seam: end of the pure phase. Commit this flush's staged nodes,
	* or park them with the transaction the flush joined; then land every
	* transaction no frame is waiting on. The landing flush is an ordinary
	* flush: the settle walk (async.ts) re-ran the parked readers in its pure
	* phase, and here no flight the transaction holds has a frame deriving
	* from it (`blocked`). */ settle() {
		const e = flushTransaction;
		flushTransaction = null;
		const o = e !== null && !e.P ? resolveTx(e) : null;
		if (o !== null) {
			const e = pendingNodes.length;
			for (let n = 0; n < e; n++) {
				const e = pendingNodes[n];
				if (!(e.l & 2304) && (e.T === null || e.T.Re === null || !e.T.Re.P)) {
					if (e.ue === NOT_PENDING && e.m & 4 && e.i !== 1) continue;
					if (e.ue !== NOT_PENDING && !(e.m & 5) && e.T?.me == null && e.T?.Le == null && !e.T?.Te && isSame(e, e.le, e.ue)) {
						e.ue = NOT_PENDING;
						e.l &= -129;
						continue;
					}
					holdNode(e, o);
				}
				if (e.l & 128) holdFrame(e, o);
			}
			pendingNodes.length = 0;
			deferredZombies.splice(0);
		} else {
			commitPendingNodes();
			for (let e = 0; e < heldTrims.length; e++) {
				const o = heldTrims[e];
				if (o.T?.U == null && !o.Ae) trimStaleDeps(o);
			}
		}
		if (heldTrims.length) heldTrims.length = 0;
		const n = this.rn;
		this.rn = [[], []];
		for (let e = transactions.length - 1; e >= 0; e--) {
			const o = transactions[e];
			if (blocked(o)) continue;
			if (flushTransaction && resolveTx(flushTransaction) === o) flushTransaction = null;
			transactions.splice(e, 1);
			land(o);
			e = transactions.length;
		}
		const l = o && liveTx(o);
		const s = l !== null;
		for (let e = 0; e < 2; e++) {
			if (s) append(l.rn[e], n[e]);
			this.rn[e] = s || this.rn[e].length ? [].concat(s ? [] : n[e], this.rn[e]) : n[e];
		}
		if (deferredZombies.length !== 0) {
			const e = deferredZombies.splice(0).sort((e, o) => e.he - o.he);
			for (let o = 0; o < e.length; o++) if (!(e[o].R & 64)) recompute(e[o]);
		}
	}
	run(e) {
		const o = this.rn[e - 1];
		if (o.length) {
			this.rn[e - 1] = [];
			runQueue(o, e);
		}
	}
	enqueue(e, o, n = passLane) {
		if (e) (n?.P ? n : this).rn[e - 1].push(o);
		schedule();
	}
	/** Status reaching the root: pending is absorbed (the root mount defers —
	* dev records it for the ASYNC_OUTSIDE_LOADING_BOUNDARY FYI); an error is
	* unhandled (`false` → the caller halts).
	*
	* L2: this is where a transaction is registered. Pending that reaches an
	* observer (a render effect: the frame) is a frame that cannot show — the
	* flush parks, and the transaction waits on the flight while a frame
	* derives from it (`blocked`). Pending nobody observes holds nothing: a
	* memo in flight that no frame reads is not a frame waiting. (Base: the
	* queue's `_asyncReporters`, INV-3's one registration site.)
	*
	* A boundary between the observer and the root (boundaries.ts) is asked
	* first: a fallback catches what is not ready under it, and the root
	* never hears of it. */ notify(e, o, n, t) {
		if (o & 1) {
			if (n & 1) {
				if (passLane === null) joinFuture(null);
			}
			return true;
		}
		return false;
	}
};
/** A15's stale readers: a frame whose LAST pass read a held node as
* committed re-derives on the landed world — next round, after the commits.
* One re-derived since (any later pass cleared the bit: in the transaction,
* or without the held read) owes nothing. A run this transaction stashed
* for it is void (#3322: an effect has one value slot, and the stale pass
* overwrote the value that run was for) — the re-derivation's run replaces
* it. Truthy when an effect re-derives (`land`). */ function reruns(e) {
	let o;
	for (let n = 0; n < e.fn.length; n++) {
		const t = e.fn[n];
		const l = t.T?.U?.source;
		if (t.R & 64 || t.m & 2 && (t.i || !(t.l & 8388608)) && l !== t && (l?.m ?? 2) & 2) continue;
		if (t.R & 2048 || observeFlightHook) {
			o = 1;
			if (!e.P) t.R &= -2049;
			t.Ae = false;
			for (let e = t.pe; e !== null; e = e.Ge) if (e.i) e.Ae = false;
			enqueueSub(t);
		}
	}
	e.fn.length = 0;
	return o;
}
/** The landing: the held frame becomes the frame. */ function land(e) {
	const o = reruns(e);
	for (let o = 0; o < e.ln.length; o++) {
		const n = e.ln[o];
		if (n.T.Re === null || txOf(n) !== e) continue;
		n.T.Re = null;
		commitPendingNode(n);
	}
	if (o) globalQueue.rn[1].push(() => releaseQueues(e));
	else releaseQueues(e);
}
/** The held runs join this flush's effect phase after its own runs (the
* landing's re-passes, in height order): the frame's effects run as one
* pass would have queued them — a shell re-derived at the landing before a
* boundary swap held since the write (#3540's log order). */ function releaseQueues(e) {
	for (let o = 0; o < 2; o++) {
		append(globalQueue.rn[o], e.rn[o]);
		e.rn[o] = [];
	}
}
/** `a.push(...b)` without the argument-count limit. */ function append(e, o) {
	for (let n = 0; n < o.length; n++) e.push(o[n]);
}
/** Nodes staged this flush (`_pendingValue` set), committed at its end. */ const pendingNodes = [];
/** A15's stale reader: `c` was served the committed value of a node `t`
* holds (a render effect, a verdict reader, lane work) and is re-derived
* after `t`'s landing (`_reruns`). Called per read of a held node, so `t`'s
* list holds one entry per such read, not one per pass: `reruns` re-runs the
* reader at its first entry and skips the rest by the cleared flag. (A dedupe
* here costs ~17-30 B minified in every client bundle, which the 10 KB
* compiled floor cannot take; the repeats are inert and short-lived — the
* list empties at the landing.) */ function staleReader(e, o) {
	o.fn.push(e);
	e.R |= REACTIVE_FRAME_READ;
}
function queuePendingNode(e) {
	pendingNodes.push(e);
	if (!globalQueue.Y) markUnflushedStaged();
}
/** §12d: bumped by every recompute and every new subscriber edge. A node's
* staged-rewrite skip is sound only while NOTHING recomputed or linked since
* its last notify — a mid-batch pull can clean a marked subscriber, and a
* skipped re-write would leave it stale. */ let notifyEpoch = 0;
function bumpNotifyEpoch() {
	notifyEpoch++;
}
function insertSubs(e) {
	e.we = notifyEpoch;
	const n = (e.l & 512) !== 0 && e.T?.De !== void 0;
	for (let o = e.o; o !== null; o = o.t) {
		const t = o.u;
		if (t.R & 4 && o.Ne === t.de && (o !== t._ || !e.X)) t.R |= REACTIVE_MISSED_WAKE;
		if (n && t.l & 8) {
			t.R |= 256;
			continue;
		}
		enqueueSub(t);
		if (t.R & 8388608) markNode(t._parent, 1);
	}
}
/** An effect owes a run: marked, and its bound runner queued in its phase. */ function queueEffectRun(e) {
	e.Ae = true;
	globalQueue.enqueue(e.i, e.W ??= GlobalQueue.q.bind(null, e));
}
/** A staged value becomes the node's value: truthy when one was staged. */ function applyStaged(e) {
	return e.ue !== NOT_PENDING && (e.le = e.ue, e.ue = NOT_PENDING);
}
function superseded(e) {
	return !(e.m & 4) && !!e.T?.Ee && !e.T.Ve && (e.ue = NOT_PENDING, true);
}
function commitPendingNode(e) {
	if (!e.X) {
		e.l &= -385;
		applyStaged(e);
		return;
	}
	const o = (e.m & 1) !== 0 && (e.ue === NOT_PENDING || superseded(e));
	const n = e.l & CONFIG_STAGED_ERROR;
	if (!o && e.T) e.T.Te = null;
	e.l = o ? e.l & -1048833 | CONFIG_INPUTS_PUBLISHED : e.l & -3147137;
	if (n) {
		const o = e.ue;
		e.ue = NOT_PENDING;
		e.ie = clock + 1;
		notifyStatus(e, 2, o);
	} else if (applyStaged(e)) {
		e.m &= -5;
		if (e.T != null) e.T.Ve = false, e.T.je = NOT_PENDING;
		if (e.i && e.i !== 3) queueEffectRun(e);
	}
	e.Ie = false;
	e.R &= -1025;
	if (e.T?.U == null) trimStaleDeps(e);
	if (!(e.m & 1)) e.m &= -5;
	if (!o && e.T != null && (e.T.me !== null || e.T.Le !== null)) GlobalQueue.Ce(e, false, true);
}
function commitPendingNodes() {
	for (let e = 0; e < pendingNodes.length; e++) {
		const o = pendingNodes[e];
		if (!(o.l & 2304)) commitPendingNode(o);
	}
	pendingNodes.length = 0;
}
const globalQueue = new GlobalQueue();
function flush(e) {
	if (e) {
		syncDepth++;
		try {
			return e();
		} finally {
			try {
				flush();
			} finally {
				syncDepth--;
			}
		}
	}
	if (globalQueue.Y) return;
	if (halted) return;
	while (scheduled) globalQueue.flush();
	rethrowCleanupError();
}
function runQueue(e, o) {
	for (let n = 0; n < e.length; n++) e[n](o);
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/heap.js
/**
* Schedule one subscriber to re-run on the next flush: inserted into the
* dirty heap with the `_min` cursor pulled down. Tracked effects ride the
* heap too — the heap visit is their (empty) compute phase, which hands the
* callback to the user queue once the pass has committed (see
* GlobalQueue._update, #3291).
*/ function enqueueSub(e) {
	if (dirtyQueue.Fe > e.he) dirtyQueue.Fe = e.he;
	insertIntoHeap(e, dirtyQueue);
}
function actualInsertIntoHeap(e, t) {
	const E = (e._parent?.Qe ? e._parent.Ke?.he : e._parent?.he) ?? -1;
	if (E >= e.he) e.he = E + 1;
	const n = e.he;
	const I = t.et[n];
	if (I === void 0) t.et[n] = e;
	else {
		const t = I.We;
		t.ve = e;
		e.We = t;
		I.We = e;
	}
	if (n > t.Et) t.Et = n;
}
function insertIntoHeap(e, t) {
	let E = e.R;
	if (E & 12) return;
	if (E & 1) e.R = E & -4 | 10;
	else {
		e.R = E | 8;
		if (t.p) markNode(e);
	}
	if (!(E & 16)) actualInsertIntoHeap(e, t);
}
function insertIntoHeapHeight(e, t) {
	let E = e.R;
	if (E & 28) return;
	e.R = E | 16;
	actualInsertIntoHeap(e, t);
}
function deleteFromHeap(e, t) {
	const E = e.R;
	if (!(E & 24)) return;
	e.R = E & -25;
	const n = e.he;
	if (e.We === e) t.et[n] = void 0;
	else {
		const E = e.ve;
		const I = t.et[n];
		const i = E ?? I;
		if (e === I) t.et[n] = E;
		else e.We.ve = E;
		i.We = e.We;
	}
	e.We = e;
	e.ve = void 0;
}
function markHeap(e) {
	if (e.p) return;
	e.p = true;
	for (let t = 0; t <= e.Et; t++) for (let E = e.et[t]; E !== void 0; E = E.ve) if (E.R & 8) markNode(E);
}
function markNode(e, t = 2) {
	const E = e.R;
	if ((E & 3) >= t) return;
	e.R = E & -4 | t;
	for (let t = e.o; t !== null; t = t.t) markNode(t.u, 1);
}
function runHeap(e, t) {
	e.p = false;
	for (e.Fe = 0; e.Fe <= e.Et; e.Fe++) {
		let E = e.et[e.Fe];
		while (E !== void 0) {
			if (E.R & 8) t(E);
			else adjustHeight(E, e);
			E = e.et[e.Fe];
		}
	}
	e.Et = 0;
}
function adjustHeight(e, t) {
	deleteFromHeap(e, t);
	let E = e.he;
	for (let t = e.C; t; t = t.G) {
		const e = t.S;
		if (e.X && e.he >= E) E = e.he + 1;
	}
	if (e.he !== E) {
		e.he = E;
		liftOwned(e, E);
		for (let E = e.o; E !== null; E = E.t) if (E.u !== e._parent) insertIntoHeapHeight(E.u, t);
	}
}
/**
* A raised node's owned computations (through roots) move above it (#4848).
* The heap places a node above its direct owner only, at insert, so an owner
* raised after its children's birth left a grandchild at or below it, to run
* before the owner whose run disposes it. Paid when a height changes, never
* per insert. A child waiting in the heap keeps its seat this pass (its next
* insert lifts it above its owner); what it owns moves either way.
*/ function liftOwned(e, t) {
	for (let E = e.pe; E; E = E.Ge) if (E.Qe) liftOwned(E, t);
	else if (E.he <= t) {
		const e = E.R & 24;
		deleteFromHeap(E, dirtyQueue);
		E.he = t + 1;
		if (e) (e & 8 ? insertIntoHeap : insertIntoHeapHeight)(E, dirtyQueue);
		liftOwned(E, t + 1);
	}
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/graph.js
/** The store's shared slot-node release handler (store/store.ts installs it
* once) — a live binding read directly by the sweep site: no wrapper frame,
* no null check (a CONFIG_SLOT_NODE node existing implies the store module
* loaded and registered it). */ let slotUnobservedHook;
function unlinkSubs(e) {
	const n = e.S;
	const l = e.G;
	const o = e.t;
	const s = e.en;
	if (o !== null) o.en = s;
	else n.Ze = s;
	if (s !== null) s.t = o;
	else {
		n.o = o;
		if (o === null) {
			if (n.l & 4096) slotUnobservedHook(n);
			else if (n.T?.Ye) runCleanup(n.T.Ye);
			n.X && n.l & 32 && !(n.R & 32) && !(n.m & 1) && (deferredReleases ? deferredReleases.push(n) : unobserved(n));
		}
	}
	return l;
}
function trimStaleDeps(e) {
	const n = e._;
	let l = n !== null ? n.G : e.C;
	if (l !== null) {
		do
			l = unlinkSubs(l);
		while (l !== null);
		if (n !== null) n.G = null;
		else e.C = null;
	}
}
function clearDeps(e) {
	if (e.C) {
		e._ = null;
		trimStaleDeps(e);
	}
}
/**
* Last-one-out releases held back while a pass tears down the frame of an
* earlier pass that never committed (#4142). The pass is about to rebuild
* the same children, which read the same lazy nodes again. Released on the
* spot, a lazy async memo whose only reader was the old frame's child memo
* was torn down, re-ran on the new child's read, went pending, and the cycle
* repeated forever. `recompute` collects them around that teardown and
* releases what is still unobserved when the pass ends.
*/ let deferredReleases = null;
const deferReleases = (e) => deferredReleases = e;
function unobserved(e) {
	deleteFromHeap(e, dirtyQueue);
	clearDeps(e);
	disposeChildren(e, true);
}
/**
* Deferred dormancy for never-observed auto-dispose computeds (#3078).
*
* An untracked top-level read of a subscriber-less observation-lifecycle memo
* used to call unobserved() inline at the end of read(). That kept the leak
* closed (the compute links the memo into its deps' sub lists — without a
* teardown point a never-observed memo is retained by its sources forever;
* upstream alien-signals has exactly this retention), but it made reads
* destructive: each read disposed the node, the next read revived it with a
* full recompute in whatever ambient transition/lane context happened to be
* current, so consecutive reads could return different answers with no write
* in between.
*
* Instead, reads queue the node here and the scheduler sweeps at the top of
* the next flush (before runHeap, so a same-tick dirtying is reclaimed
* instead of recomputed). Reads become idempotent within a tick (the node
* stays alive and serves its cache, uniform with observed memos) while
* reclamation still happens within one microtask — the enqueue site arms
* schedule(), so a flush is guaranteed even when no other work is queued.
*/ const dormantNodes = new NewSet();
function sweepDormant() {
	if (dormantNodes.size === 0) return;
	for (const e of dormantNodes) if (!e.o && e.l & 32 && !(e.m & 1) && !(e.R & 96)) unobserved(e);
	dormantNodes.clear();
}
/** Truthy when it reuses the link `sub`'s last pass made: a re-read. */ function link(e, n) {
	const l = n._;
	if (l !== null && l.S === e) return;
	let o = null;
	const s = n.R & 4;
	if (s) {
		o = l !== null ? l.G : n.C;
		if (o !== null && o.S === e) {
			o.Ne = n.de;
			return n._ = o;
		}
	}
	const r = e.Ze;
	if (r !== null && r.u === n && (!s || r.Ne === n.de)) return;
	const t = n._ = e.Ze = {
		S: e,
		u: n,
		G: o,
		en: r,
		t: null,
		Ne: n.de
	};
	if (l !== null) l.G = t;
	else n.C = t;
	if (r !== null) r.t = t;
	else e.o = t;
	bumpNotifyEpoch();
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/async.js
function addPendingSource(e, n) {
	if (e.T?.se?.has(n)) return false;
	(ext(e).se ??= new NewSet()).add(n);
	return true;
}
function removePendingSource(e, n) {
	const t = e.T?.se;
	if (!t?.delete(n)) return false;
	if (!t.size) e.T.se = void 0;
	return true;
}
function clearInFlight(e) {
	if (e.T !== null) e.T.Ee = null;
}
function clearPendingSources(e) {
	if (e.T !== null) e.T.se = void 0;
}
function retryReaches(e, n) {
	for (let t = e.C; t; t = t.G) {
		const e = t.S;
		if (!(e.R & 64) && (e === n ? e.m & 1 : e.T?.se?.has(n))) return true;
	}
	return false;
}
/** Park a loading-window node on an unready source: registered for the
* source's settle, with no visible pending and no propagation. */ function parkLoadingWindow(e, n) {
	ext(e).fe = true;
	if (n.source) addPendingSource(e, n.source);
	if (!(e.m & 2)) setPendingError(e, n.source, n);
}
function setPendingError(e, n, t) {
	if (!n) {
		if (e.T !== null) e.T.U = null;
		return;
	}
	const r = t instanceof NotReadyError && t.source === n ? t : e.T?.U;
	ext(e).U = r instanceof NotReadyError && r.source === n ? r : new NotReadyError(n);
}
function forEachDependent(e, n) {
	for (let t = e.o; t !== null; t = t.t) n(t.u, t);
}
/** Depth first. `fn` sees every arrival (`seen` on a diamond's second);
* returning false leaves the node unmarked so a later branch may walk it. */ function walkDependents(e, n) {
	const t = new NewSet();
	const visit = (e) => {
		const r = t.has(e);
		if (n(e, r) !== false && !r) {
			t.add(e);
			forEachDependent(e, visit);
		}
	};
	forEachDependent(e, visit);
}
function releaseIfSettledUnobserved(e) {
	if (e.X && e.l & 32 && !e.o && !(e.R & 32) && !(e.m & 1)) e.R & 8 ? e.R |= REACTIVE_RELEASE_AFTER : unobserved(e);
}
function releaseSettledDependents(e) {
	let n;
	walkDependents(e, (e, t) => {
		if (!t && !e.o && e.l & 32) (n ??= []).push(e);
	});
	if (n) for (const e of n) releaseIfSettledUnobserved(e);
}
/** An error a held node's pass found is an answer of that frame, staged like
* a value and published at the commit (D-41). Not for a lane pass, nor a
* node born held. Returns whether it was staged. */ function stageError(e, n, t) {
	if (!(e.l & 256 || t && e.R & 16384 && globalQueue.Y && !e.rr) || passLane) return false;
	clearPendingSources(e);
	if (e.T) e.T.fe = false;
	if (!((e.m &= 6) & 2)) setPendingError(e);
	e.ue = n instanceof StatusError ? n : new StatusError(e, n);
	e.l |= 2097280;
	settlePendingSource(e);
	schedule();
	return true;
}
function settleErroredDependents(e, n) {
	let t = false;
	walkDependents(e, (e, r) => {
		if (!r && e.T?.U === n) {
			enqueueSub(e);
			t = true;
		}
	});
	if (t) schedule();
}
function settlePendingSource(e, n = e) {
	removePendingSource(e, n);
	let t = false;
	let r;
	walkDependents(e, (o, s) => {
		if (s || n !== e && retryReaches(o, n) || !removePendingSource(o, n)) return false;
		o.ie = clock;
		const i = o.T?.se?.values().next().value;
		const f = o.m & 2;
		if (i) {
			if (!f) setPendingError(o, i);
		} else {
			o.m &= -2;
			if (!f) setPendingError(o);
			if (o.l & 256 && !(n.m & 1)) joinFuture(txOf(o));
			if (o.T?.fe) {
				enqueueSub(o);
				t = true;
			}
			if (o.T !== null) o.T.fe = false;
			if (!o.o && o.l & 32) (r ??= []).push(o);
		}
	});
	if (r) for (const e of r) releaseIfSettledUnobserved(e);
	if (t) schedule();
}
function isThenable(e) {
	return e != null && typeof e === "object" && typeof e.then === "function";
}
function releaseFlightTeardown(e) {
	const n = e.T?.Se;
	if (n != null) {
		e.T.Se = null;
		n();
	}
}
function handleAsync(e, n, t, r) {
	let o = false;
	let s = false;
	if (typeof n === "object" && n !== null) untrack(() => {
		o = n[Symbol.asyncIterator];
		s = !o && isThenable(n);
	});
	if (!s && !o) {
		if (e.T !== null) e.T.Ee = null;
		e.Ie = false;
		return n;
	}
	ext(e).Ee = n;
	e.T.ce = 0x7fffffff;
	e.T.se = void 0;
	let i;
	const handleError = (t) => {
		if (e.T?.Ee !== n) return;
		let o = t instanceof NotReadyError;
		if (o && e.Ie) {
			clearInFlight(e);
			parkLoadingWindow(e, t);
			e.ie = clock;
			return;
		}
		if (o || !stageError(e, t)) {
			notifyStatus(e, o ? 1 : 2, t);
			if (!o) disposeChildren(e, false, true);
		}
		if (o) settlePendingSource(e);
		e.ie = clock;
		if (!o) releaseSettledDependents(e);
		r?.(t, o);
	};
	const asyncWrite = (r, o) => {
		if (e.T?.Ee !== n) return;
		if (e.R & 2 && true) return;
		const i = e.m & 4;
		landStatus(e);
		if (t) {
			if (!t(r, i, handleError)) return;
		} else setSignal(e, () => r);
		if (e.ue === NOT_PENDING) {
			e.Ie = false;
			trimStaleDeps(e);
		}
		settlePendingSource(e);
		schedule();
		flush();
		o?.();
	};
	const settleAutodispose = () => {
		if (e.l & 32 && !e.o && !(e.m & 1)) {
			unobserved(e);
			return true;
		}
		return false;
	};
	const consumeIterator = (t, r) => {
		const o = t[Symbol.asyncIterator]();
		let s = false;
		let f = false;
		let u = !r;
		const close = () => {
			if (f) return;
			f = true;
			try {
				const e = o.return?.();
				if (isThenable(e)) e.then(void 0, () => {});
			} catch {}
		};
		cleanup(close, r);
		ext(e).Se = close;
		const iterateOrRelease = () => {
			try {
				if (!settleAutodispose()) iterate();
			} catch (e) {
				handleError(e);
			}
		};
		const iterate = () => {
			let t, r, l = false, a = false, S = true;
			const E = o.next();
			(isThenable(E) ? E : { then: (e) => void e(E) }).then((r) => {
				if (S && u) {
					t = r;
					l = true;
					if (r.done) f = true;
				} else if (e.T?.Ee !== n) return;
				else if (!r.done) {
					s = true;
					asyncWrite(r.value, iterateOrRelease);
				} else {
					f = true;
					if (s) {
						schedule();
						flush();
					} else asyncWrite(void 0);
					settleAutodispose();
				}
			}, (t) => {
				if (S && u) {
					r = t;
					a = true;
				} else if (e.T?.Ee === n) {
					f = true;
					handleError(t);
					settleAutodispose();
				}
			});
			S = false;
			if (a) {
				f = true;
				handleError(r);
				if (u) throw r;
				return true;
			}
			if (l && !t.done) {
				i = t.value;
				s = true;
				return iterate();
			}
			return l && t.done;
		};
		const l = iterate();
		u = false;
		return s || l;
	};
	let f = null;
	const flattenIfIterable = (e, n) => {
		let t = false;
		if (typeof e === "object" && e !== null) untrack(() => {
			t = e[Symbol.asyncIterator];
		});
		if (!t) return false;
		i = void 0;
		const r = consumeIterator(e, n);
		if (!n) f = r;
		return true;
	};
	if (s) {
		let t = false, r = false, o, s = true;
		n.then((r) => {
			if (s) {
				i = r;
				t = true;
			} else {
				try {
					if (e.T?.Ee === n && !(e.R & 64) && flattenIfIterable(r, e)) return;
					asyncWrite(r);
				} catch (e) {
					handleError(e);
				}
				settleAutodispose();
			}
		}, (e) => {
			if (s) {
				o = e;
				r = true;
			} else {
				handleError(e);
				settleAutodispose();
			}
		});
		s = false;
		if (r) {
			handleError(o);
			throw o;
		} else if (!t) f = false;
		else if (!flattenIfIterable(i)) e.Ie = false;
	}
	if (o) flattenIfIterable(n);
	if (f !== null) {
		if (!f) {
			if (e.Ie) return e.le;
			throw new NotReadyError(context);
		}
		e.Ie = false;
	}
	return i;
}
function clearStatus(e, n = false) {
	if (e.T?.se) clearPendingSources(e);
	if (e.T?.fe) e.T.fe = false;
	e.m = n ? 0 : e.m & 4;
	if (e.T?.U) setPendingError(e);
	const t = statusNotifierOf(e);
	if (t) t.call(e);
}
/** A landing answers the node's own question: it retires the self entry, not
* pending its sources propagated. With another source still pending the
* node stays pending on it (#3373, #3376). `_blocked` clears, so an input
* settling unchanged does not ask again; `_error` moves off self. */ function landStatus(e, n = false) {
	const t = e.T?.se;
	if (t && (t.delete(e), t.size)) {
		e.T.fe = false;
		if (n) e.m = 1;
		setPendingError(e, t.values().next().value);
	} else clearStatus(e, n);
}
function notifyStatus(e, n, t) {
	if (n === 2 && !(t instanceof StatusError) && !(t instanceof NotReadyError)) t = new StatusError(e, t);
	const r = n === 1 && t instanceof NotReadyError && t.source;
	if (r) {
		if (e.m & 2) e.T.Te = e.T.U;
		addPendingSource(e, r);
	} else clearPendingSources(e);
	e.m = n | (n === 2 ? e.m & 12 ? 8 : 0 : n === 1 && e.m & 8 ? 4 : e.m & 4);
	if (r) setPendingError(e, r, t);
	else ext(e).U = t;
	const o = statusNotifierOf(e);
	if (o) {
		o.call(e);
		return;
	}
	propagateStatus(e, n, t);
}
/** The dependents' half of `notifyStatus`. Also used alone for a store
* family's leaves, which are not the derive's dependents. */ function propagateStatus(e, n, t) {
	const r = n === 1 && t instanceof NotReadyError && t.source;
	forEachDependent(e, (o, s) => {
		o.ie = clock;
		if (o.l & 16384 || n === 1 && s.Ne !== o.de) {
			if (n !== 1 && removePendingSource(o, e)) settlePendingSource(o, e);
			enqueueSub(o);
			schedule();
			return;
		}
		if (r && o.T?.se?.has(r)) {
			if (passLane === null && (o.l & 2304) === 256 && globalQueue.Y && true) joinFuture(txOf(o));
			return;
		}
		if (r || n !== 1 && (o.T?.U !== t || o.T?.se)) {
			queuePendingNode(o);
			if (n === 1 && (o.l & 2304) === 256 && !o.i) joinFuture(txOf(o));
			notifyStatus(o, n, t);
			o.rr?.st(n, t);
		}
	});
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/core.js
GlobalQueue._e = (e) => {
	if (e.i === 3) {
		deleteFromHeap(e, dirtyQueue);
		e.Ae = true;
		globalQueue.enqueue(2, e.Z);
	} else if (e.R & 32 && !(e.R & 65536)) deferZombie(e);
	else recompute(e);
};
GlobalQueue.Ce = disposeChildren;
let tracking = false;
let context = null;
function recompute(e, t = false) {
	bumpNotifyEpoch();
	const n = e.i;
	let o;
	const a = e.l & CONFIG_STAGED_ERROR;
	if (!t) {
		deleteFromHeap(e, dirtyQueue);
		if (e.T !== null) {
			e.T.Ee = null;
			releaseFlightTeardown(e);
		}
		if (e.l & 256) {
			const t = txOf(e);
			if (t.P || e.l & 524288);
			else if (!(e.l & 8421376) || observeFlightHook) joinPassTx(t, void 0);
			else if (t !== flushTransaction && !(e.m & 4 || e.l & 1048576)) {
				if (e.ue !== NOT_PENDING) insertSubs(e);
				e.ue = NOT_PENDING;
				e.l &= -257;
			}
		}
		if (n === 3 || e.l & 128) {
			const t = deferredReleases;
			deferReleases(o = []);
			disposeChildren(e);
			deferReleases(t);
		} else if (e.pe !== null || e.ke !== null) parkChildren(e);
		if (e.l & 2097152) {
			e.ue = NOT_PENDING;
			e.l ^= CONFIG_STAGED_ERROR;
		}
	}
	const I = e.m & 4;
	const _ = e.m & 2 && e.T?.U;
	const u = (e.m & 1) !== 0 && e.T?.se;
	const f = e.T?.se?.has(e);
	let T = false;
	let S = (e.R & 8192) !== 0 && !(e.T !== null && !e.T.Ve && (e.m & 1 || e.ue !== NOT_PENDING && !e.T.Ht && !(e.R & 1024)));
	const A = context;
	context = e;
	e._ = null;
	e.de++;
	const c = e.R & REACTIVE_RELEASE_AFTER;
	e.R = 4 | e.R & 8224;
	e.ie = clock;
	let R = e.ue !== NOT_PENDING ? e.ue : e.le;
	let C = e.he;
	let O = false;
	let d = false;
	let D = tracking;
	tracking = true;
	try {
		if (e.l & 64) {
			R = e.X(R);
			if (e.T !== null) e.T.Ee = null;
			e.Ie = false;
		} else {
			const t = e.T?.Ee;
			const n = e.X(R);
			const o = typeof n === "object" && n !== null;
			const E = e.T?.Ee !== t;
			R = E || !o ? n : handleAsync(e, n);
			if (!E && !o) {
				if (e.T !== null) e.T.Ee = null;
				e.Ie = false;
			}
		}
		if ((e.m !== 0 || e.T !== null) && true) clearStatus(e, t);
	} catch (t) {
		const n = t instanceof NotReadyError;
		if (n && e.Ie) parkLoadingWindow(e, t);
		else {
			if (n || !(T = stageError(e, t, true))) {
				if (n) ext(e).fe = true;
				notifyStatus(e, n ? 1 : 2, t);
				if (n && f && !e.T?.Ee) settlePendingSource(e);
			}
			if ((n || T) && u) {
				for (const t of u) if (t !== e && (t.R & 64 || !(e.T?.se?.has(t) && (t.m & 1 || retryReaches(e, t))))) settlePendingSource(e, t);
			}
		}
	} finally {
		tracking = D;
		O = (e.R & REACTIVE_MISSED_WAKE) !== 0;
		d = !!(e.R & 128);
		e.R = e.R & 936032 | (t ? e.R & 256 : 0);
		context = A;
		if (o) for (const e of o) releaseIfSettledUnobserved(e);
		if (e.T !== null) e.T.Ve = S && (e.m & 1) !== 0;
	}
	if (e.R & 64) {
		clearDeps(e);
		clearInFlight(e);
		return;
	}
	let p = null;
	const G = !!e.T?.U || T;
	if (!G) {
		const o = e.ue === NOT_PENDING;
		const E = !o ? e.ue : e.le;
		const s = flushTransaction ?? passTx;
		const r = o && I && !n || !!e.T?.Te || !!(_ && s) || !!a || !isSame(e, E, R);
		if (n && r && !(e.R & 262144 && !e.Ae && Object.is(e.ge, R)) && o) {
			e.Ae = !e.T?.U;
			if (!t) globalQueue.enqueue(n, e.W ??= GlobalQueue.q.bind(null, e), p);
		}
		if (G);
		else if (r) {
			if (t ? !(s !== null && (d || creatorPass(A)?.R & 128)) : n && e.ue === NOT_PENDING) e.le = R;
			else {
				e.ue = R;
				if (_) e.T.Te = _;
				if (t) {
					holdNode(e, s);
					e.m |= 4;
				}
			}
			if (e.o !== null) insertSubs(e);
		} else if (e.he != C) for (let t = e.o; t !== null; t = t.t) insertIntoHeapHeight(t.u, dirtyQueue);
		if (!r && !e.T?.U) {
			if (_) settleErroredDependents(e, _);
			if (u) {
				for (const t of u) if (t !== e) settlePendingSource(e, t);
			}
		}
		if (f && !(e.m & 5)) settlePendingSource(e);
	}
	if (t && d && e.m & 1) {
		const t = flushTransaction ?? passTx;
		t && !t.P && holdNode(e, t);
	}
	if (!e.T?.U && e.ue === NOT_PENDING && !(n && e.Ae)) {
		if (t || n === 3) trimStaleDeps(e);
		else heldTrim(e);
	}
	if (e.ue !== NOT_PENDING || e.T !== null && (e.T.me !== null || e.T.Le !== null) || (e.m & 5) !== 0 && (!t || (e.m & 1) !== 0)) {
		e.l |= 128;
		queuePendingNode(e);
	}
	if (O) {
		enqueueSub(e);
		schedule();
	}
	if (c) releaseIfSettledUnobserved(e);
}
function updateIfNecessary(e) {
	if (e.R & 68) return;
	if (e.R & 1) for (let t = e.C; t; t = t.G) {
		const n = t.S;
		if (n.X) updateIfNecessary(n);
		if (e.R & 2) break;
	}
	if (e.R & 2 || e.m & 1 && e.T?.U && e.ie < clock && !e.T?.Ee) recompute(e);
	e.R = e.R & 937336;
}
function computed(e, t) {
	const n = t?.transparent ?? false;
	const o = t !== null && typeof t === "object" && "loadingValue" in t;
	const E = {
		id: inheritId(t, n, context),
		l: (n ? 4 : 0) | (t?.ownedWrite ? 1 : 0) | (!context || t?.lazy ? 32 : 0) | (t?.sync ? 64 : 0) | (t?.ae ? 2 : 0) | (t?.xe ?? 0) | 0,
		ye: t?.equals ?? isEqual,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: o ? t.loadingValue : void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: t?.lazy ? 512 : 0,
		m: o ? 0 : 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: o,
		T: null
	};
	if (t?.unobserved) ext(E).Ye = t.unobserved;
	setupComputedNode(E, t);
	return E;
}
/** Lazily allocate the cold extension. Hot paths read `el._x?._field` behind
* `_config` bits; never call `ext()` just to store a default. */ function ext(e) {
	return e.T ??= {
		Ee: null,
		Se: null,
		U: void 0,
		fe: void 0,
		se: void 0,
		Ye: void 0,
		De: void 0,
		me: null,
		Le: null,
		Re: null,
		Ve: false,
		je: NOT_PENDING,
		Be: -1,
		ce: 0,
		Ue: false,
		I: 0,
		Te: null
	};
}
function joinPass(e, t) {
	e.R |= 128;
	if (t.m & 4 || e.i !== 1) joinPassTx(txOf(t), !e.i && e.m & 4 || void 0);
}
/** A frame reader of a node another hold holds is served the committed value,
* publishes mainline and re-derives at that landing (D-25). Not one born
* into that hold (#4010), nor a flight whose inputs already show: that would
* tear (F-1, #3305). Lane work is a frame reader too: a lane sees the screen
* plus its own guesses (F-6). */ function frameRead(e, t) {
	if (!(!(e.l & 1 << 23) || t.l & 1024)) {
		const E = txOf(t);
		if (!(E === flushTransaction && true || bornInto(e, E))) {
			staleReader(e, E);
			return true;
		}
	}
	joinPass(e, t);
	return false;
}
/** Born into `t`: held and never committed, or a member of a frame its held
* pass built. It reads `t`'s values in any flush and keeps staging (#4010). */ function bornInto(e, t) {
	return (e.m & 4 || e.l & 1048576) && e.l & 256 && txOf(e) === t;
}
/** The computed a creation under `owner` belongs to, or null. */ function creatorPass(e) {
	return e !== null && e.Qe ? e.Ke : e;
}
/** Park the previous pass's children and disposal list until this node's
* commit replaces them. */ function parkChildren(e) {
	markDisposal(e);
	const t = ext(e);
	t.Le = e.ke;
	t.me = e.pe;
	e.ke = null;
	e.pe = null;
	e.be = 0;
}
/** One literal with every effect field, so V8 sees the full shape at construction. */ function createEffectNode(e, t, n, o, E) {
	const s = E?.transparent ?? false;
	const r = {
		id: inheritId(E, s, context),
		l: o << 23 | (s ? 4 : 0) | (E?.ownedWrite ? 1 : 0) | (E?.sync ? 64 : 0) | (E?.xe ?? 0) | 0,
		ye: false,
		ke: null,
		A: context?.A ?? defaultContext,
		be: 0,
		X: e,
		le: void 0,
		he: 0,
		ve: void 0,
		We: null,
		C: null,
		_: null,
		de: 0,
		o: null,
		Ze: null,
		_parent: context,
		Ge: null,
		Me: null,
		pe: null,
		R: 512,
		m: 4,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		Ie: false,
		Ae: false,
		ge: void 0,
		qe: t,
		Je: n,
		ze: void 0,
		i: o,
		T: null
	};
	if (E?.unobserved) ext(r).Ye = E.unobserved;
	setupComputedNode(r, lazyOptions);
	return r;
}
/** The shared effect status notifier, installed by effect.ts. */ let effectStatusNotify = null;
function setEffectStatusNotify(e) {
	effectStatusNotify = e;
}
/** Effect nodes get the shared notifier; presence also marks a display consumer. */ function statusNotifierOf(e) {
	return e.i ? effectStatusNotify : null;
}
const lazyOptions = { lazy: true };
function setupComputedNode(e, t) {
	e.We = e;
	const n = context?.Qe ? context.Ke : context;
	if (context) linkChild(context, e);
	if (n) e.he = n.he + 1;
	!t?.lazy && recompute(e, true);
}
function signal(e, t) {
	const n = {
		ye: t?.equals ?? isEqual,
		l: (t?.ownedWrite ? 1 : 0) | (t?.ae ? 2 : 0),
		le: e,
		o: null,
		Ze: null,
		ie: clock,
		ue: NOT_PENDING,
		we: -1,
		T: null
	};
	if (t?.unobserved) ext(n).Ye = t.unobserved;
	return n;
}
function isEqual(e, t) {
	return e === t;
}
/**
* Runs `fn` outside of any reactive tracking — reads inside `fn` will not
* subscribe the current scope. Returns whatever `fn` returns.
*
* Use `untrack` inside a memo or effect when you need to read a signal once
* without making the surrounding computation depend on its future changes.
*
* In a component body, `untrack` marks a read as a deliberate one-time
* snapshot and silences `STRICT_READ_UNTRACKED`. Use it only when the value
* must never update and is never downstream of async: an async-derived value
* can still be pending (the read throws) or mid-transition (the snapshot is
* the old committed value). When it should follow its source, move the read
* to where the value is used (JSX, a memo, an effect's compute, the event
* handler, or an accessor passed to the hook that needs it) instead.
*
* `untrack` stops dependency tracking, not async settlement. Reading an
* uninitialized async source still suspends the owning computation; it runs
* again when that source first resolves. Afterward, the untracked read is a
* snapshot and does not subscribe the computation to later changes.
*
* If the first read must return immediately, give the async source a
* `loadingValue` before reading it with `untrack`. `isPending` and `latest`
* inspect updates to an existing value; neither supplies a missing initial
* value.
*
* Pass a `strictReadLabel` string to enable a dev-mode warning: any reactive
* read inside `fn` that isn't inside a nested tracking scope will log a
* warning naming the label.
*
* @example
* ```ts
* createEffect(
*   () => trigger(),                 // tracks `trigger` only
*   () => {
*     const snapshot = untrack(() => state); // read once, untracked
*     log(snapshot);
*   }
* );
*
* const color = createMemo<string>(() => fetchColor(), { loadingValue: "gray" });
* const initialColor = untrack(color); // "gray" while the fetch is unresolved
* ```
*/ function untrack(e, t) {
	const n = tracking;
	tracking = false;
	try {
		return e();
	} finally {
		tracking = n;
	}
}
/** The innermost running ref's owner, `0` outside `runRefCallback` (a
* shorter compare than `undefined`: bundle size). A ref born into a held
* node's hold may read its staging (#4767, F-7). */ let refOwner = 0;
/** Runs a compiled `ref()` callback untracked in the creating pass's context
* (#4761); in dev, creating a primitive there is PRIMITIVE_IN_EFFECT_CALLBACK.
*
* @internal */ function runRefCallback(e) {
	const t = refOwner;
	refOwner = context;
	try {
		untrack(e);
	} finally {
		refOwner = t;
	}
}
function prepareComputed(e, t) {
	if (e.R & 512) {
		e.R &= -513;
		recompute(e, true);
	} else if (e.R & 64) {
		if (e.l & 32) {
			const t = e._parent;
			if (t !== null) {
				if (t.R & 64) {
					e.l &= -33;
					return;
				}
				if (!(e.R & 32)) linkChild(t, e);
			}
			recompute(e, true);
		}
	}
}
/** Does reader `c` see a staged node's committed value? Read's fast block
* carries the same test inline. An untracked read and a frame-only reader
* (createTrackedEffect / onSettled, D-29) see the committed frame. */ function readerSeesCommitted(e, t) {
	return !t || e.ue === NOT_PENDING || t.l & 16;
}
/** Set when a node is staged outside a flush, cleared when a flush begins:
* one module boolean keeps the F-10 arm free inside a flush. */ let unflushedStaged = false;
function markUnflushedStaged() {
	unflushedStaged = true;
}
/** A write is visible from the flush that carries it (F-10): outside a flush
* a staged node serves its committed value. Promoted writes are exempt. */ function unflushedValue(e) {
	if (globalQueue.Y || e.ue === NOT_PENDING || e.l & 4194304) return NOT_PENDING;
	if (e.l & 256) return e.T.Be === clock ? e.T.je : NOT_PENDING;
	return e.le;
}
/** A held node rewritten outside a flush keeps the last flushed staging until
* the flush that carries the rewrite (F-10); the clock stamps the stash. */ function stashFlushed(e) {
	const t = e.T;
	if (t.Be !== clock) {
		t.je = e.ue;
		t.Be = clock;
		unflushedStaged = true;
	}
}
const promotedWrites = [];
/** A derivation served the committed value because of an unflushed write runs
* again in the flush that carries it: it linked after the write walked (F-10, #3337). */ function markLateLinker(e) {
	e.R |= REACTIVE_MISSED_WAKE;
	return true;
}
function resyncUnflushedCompanions() {
	unflushedStaged = false;
	if (promotedWrites.length !== 0) {
		for (const e of promotedWrites) e.l &= -4194305;
		promotedWrites.length = 0;
	}
}
function pullComputed(e, t) {
	if (e.he >= dirtyQueue.Fe || e.R & 1) {
		markNode(t);
		markHeap(dirtyQueue);
		updateIfNecessary(e);
	} else if (t.l & 65536) updateIfNecessary(e);
	const n = e.he;
	if (e._parent === t) e.R |= REACTIVE_OWNER_READS;
	else if (n >= t.he) liftOwned(t, t.he = n + 1);
}
/** @internal Compiler output (`@solidjs/web`): truthy while the running pass is
* a stale reader of an open hold (D-9). A grouped stateful prop binding then
* skips an unchanged write, so a sibling's re-run does not put the committed
* value back over the field (#4872). */ function heldRead$1() {
	return context.R & REACTIVE_FRAME_READ;
}
function read(e) {
	let t = context;
	if (t?.Qe) t = t.Ke;
	if (typeof e.X === "function") prepareComputed(e);
	if (!e.X && e.T?.De === void 0 && (!unflushedStaged || e.ue === NOT_PENDING) && !(e.l & 2048) && true) {
		if (t) {
			if (tracking) link(e, t);
			if (e.l & 256 && !(t.l & 16)) {
				if (frameRead(t, e)) return e.le;
			}
		}
		if (!t || e.ue === NOT_PENDING || t.l & 16) return e.le;
		if (e.ue === e.le && Object.is(e.ue, e.le) || laneStageHook) return e.le;
		stagedRead(t);
		return e.ue;
	}
	let n = false;
	let o;
	if (t) {
		if (tracking) {
			o = link(e, t);
			if (e.X) pullComputed(e, t);
		}
		if (e.l & 256 && !(e.l & 2048) && !(t.l & 16)) {
			if (e.m & 4) joinPass(t, e);
			else n = frameRead(t, e);
		}
	}
	if (e.m & 1 && !n) {
		if (t) {
			if (!(t.l & 16 || refOwner !== 0 && !tracking) || e.m & 4) {
				if (!tracking && e !== t) link(e, t);
				throw e.T?.U;
			}
		} else if (e.m & 4) throw e.T?.U;
	}
	if (e.X && e.m & 2) {
		if (o && e.ie < clock && !(e.R & 32)) {
			recompute(e);
			return read(e);
		}
		if (!n && e.l & 2097152) serve(e, t);
		throw e.T?.U;
	}
	if (n || !t) throwShown(e);
	const E = serve(e, n ? null : t);
	if (!t && typeof e.X === "function" && e.l & 32 && !(e.m & 1) && !e.o) {
		dormantNodes.add(e);
		schedule();
	}
	return E;
}
/** A reader served the screen reads a shown error until its replacement
* commits (D-41). */ function throwShown(e) {
	if (e.T?.Te) throw e.T.Te;
}
/** The value reader `c` (null: untracked) is served from `el`; read's fast
* block keeps its trivial ternary for speed. */ function serve(e, t) {
	if (e.ue !== NOT_PENDING && e.m & 4 && (!t || t.l & 16)) {
		if (refOwner !== 0) {
			const t = creatorPass(context);
			if (t && e.l & 256 && bornInto(t, txOf(e))) return e.ue;
		}
		throw new NotReadyError(null);
	}
	const n = t && unflushedStaged ? unflushedValue(e) : NOT_PENDING;
	if (n !== NOT_PENDING) {
		markLateLinker(t);
		return n;
	}
	if (readerSeesCommitted(e, t) || observeFlightHook) return e.le;
	stagedRead(t, e);
	if (e.l & 2097152) throw e.ue;
	return e.ue;
}
/** A pass read a staging of this flush: the seam decides (D-25). Lane work
* too: if the flush parks, the pass re-derives on the committed world and
* its lane waits that round, so the held write never shows through it. A
* folded lane only before the frame has a transaction (D-34). Not a node
* born staged: a re-run would read the same staging every round (#3969). */ function stagedRead(e, t) {
	if (!(t?.m & 4)) e.R |= REACTIVE_STAGED_READ;
}
/** A write inside a recompute outside a flush is promoted at that pass's end. */ function notePromotedWrite(e) {
	if (globalQueue.Y || e.l & 4194304) return;
	e.l |= CONFIG_PROMOTED;
	promotedWrites.push(e);
}
/** The one guarded comparator call. A comparator that read unresolved async
* reports a change (#4111); any other throw is `el`'s error, routed to its
* boundary and answered "same" (D-38, #2837).
* @internal */ function isSame(e, t, n) {
	if (e.ye === isEqual) return t === n;
	try {
		return e.ye && e.ye(t, n);
	} catch (t) {
		if (!(t instanceof NotReadyError)) return notifyStatus(e, 2, t), true;
	}
}
function setSignal(e, t) {
	const n = e.ue === NOT_PENDING ? e.le : e.ue;
	if (typeof t === "function") t = t(n);
	if (e.l & 256) joinFuture(txOf(e));
	if (!(!!(e.m & 4) || !!e.T?.Te || !isSame(e, n, t))) return t;
	const s = e.ue !== NOT_PENDING;
	if (!s) queuePendingNode(e);
	else if (e.l & 256 && !globalQueue.Y) stashFlushed(e);
	e.ue = t;
	if (context !== null) notePromotedWrite(e);
	if (e.X !== void 0) e.ie = clock;
	if (s && e.we === notifyEpoch) return t;
	insertSubs(e);
	schedule();
	return t;
}
/** User-facing setter for the memo form of `createSignal(fn)`. The write
* stages like any other, and a later source change re-derives with it as
* `prev` (D-8, CS-R31). REACTIVE_MANUAL_WRITE marks it a user proposal until
* a pass re-derives it or the commit lands it. */ function setMemo(e, t) {
	const n = e.l & 256 && !(e.R & 1024) && txOf(e) !== flushTransaction;
	if (n && typeof t === "function") {
		const n = t(e.le);
		t = () => n;
	}
	if (e.m & 2) {
		e.T.Te = e.T.U;
		notifyStatus(e, 0);
	}
	t = setSignal(e, t);
	e.l &= -2097153;
	if (n) {
		e.R = e.R & -2 | 2;
		insertIntoHeap(e, dirtyQueue);
		schedule();
	} else if (e.ue !== NOT_PENDING) e.R |= REACTIVE_MANUAL_WRITE;
	return t;
}
function runWithOwner(e, t, n) {
	const o = context;
	const E = tracking;
	context = e;
	tracking = false;
	try {
		return n === void 0 ? t() : t(n);
	} finally {
		context = o;
		tracking = E;
	}
}
function staleValues(e, t = true) {
	try {
		return e();
	} finally {}
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/context.js
/**
* Low-level owner-targeted context read. The user-facing read API is
* `useContext` (in `solid-js`), which wraps this primitive. Exposed here for
* cross-package wiring (e.g. hydration-aware context plumbing).
*
* @throws `NoOwnerError` in dev if there's no owner at the time of call; production
*   reads the default instead (see below).
* @throws `ContextNotFoundError` if a context value has not been set yet.
*
* @internal
*/ function getContext(e, t = getOwner()) {
	let r;
	if (t) r = t.A[e.id];
	if (r === void 0) r = e.defaultValue;
	if (r === void 0) throw new ContextNotFoundError();
	return r;
}
/**
* Low-level owner-targeted context write. The user-facing API is
* `createContext` (in `solid-js`); its provider component wraps this
* primitive. Exposed here for cross-package wiring.
*
* @throws `NoOwnerError` if there's no owner at the time of call.
*
* @internal
*/ function setContext(e, t, r = getOwner()) {
	if (!r) throw new NoOwnerError();
	r.A = {
		...r.A,
		[e.id]: t === void 0 ? e.defaultValue : t
	};
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/core/effect.js
/**
* Effects are the leaf nodes of our reactive graph. When their sources change, they are
* automatically added to the queue of effects to re-execute, which will cause them to fetch their
* sources and recompute
*/ function effect$1(e, t, E, f) {
	const o = createEffectNode(e, t, E, !!f?.user ? 2 : 1, f);
	recompute(o, true);
	f?.defer ? applyStaged(o) : o.ue === NOT_PENDING && (o.T?.Re?.P || o.i === 2 || f?.schedule ? globalQueue.enqueue(o.i, runEffect.bind(null, o), o.T?.Re) : runEffect(o, 0));
}
function notifyEffectStatus() {
	const e = this.m;
	const t = this.T?.U;
	if (e & 2) {
		globalQueue.notify(this, 1, 0);
		if (this.i === 2) {
			if (this.m & 2) queueEffectRun(this);
			return;
		}
		escalate(this, unwrapStatusError(t));
	} else if (this.i === 2) {
		if (e & 1 && this.Ae && !t?.source?.T?.Ve) ext(this).fe = !(this.Ae = false);
	} else if (this.i === 1) globalQueue.notify(this, 3, e, t);
}
/** An effect's error no boundary takes halts the system (boundary-or-halt):
* halted with `cause` and rethrown; dev locates it at `subject` (default:
* the effect). */ function escalate(e, t, E) {
	if (!globalQueue.notify(e, 2, 2)) {
		haltReactivity(t);
		throw t;
	}
}
function runEffect(e, t) {
	if (!e.Ae || e.R & 64) return;
	if (e.m & 2 && e.i === 2) {
		const t = unwrapStatusError(e.T?.U);
		e.ge = e.le;
		e.Ae = false;
		try {
			e.Je ? e.Je(t, () => {
				const t = e.ze;
				e.ze = void 0;
				t?.();
			}) : console.error(t);
		} catch (t) {
			escalate(e, t);
		}
		return;
	}
	const E = e.T?.U == null;
	const f = e.ze;
	e.ze = void 0;
	try {
		f?.();
		const t = e.qe(e.le, e.ge);
		e.ze = typeof t === "function" ? t : void 0;
	} catch (t) {
		ext(e).U = new StatusError(e, t);
		e.m |= 2;
		escalate(e, t);
	} finally {
		e.ge = e.le;
		e.Ae = false;
		if (E) trimStaleDeps(e);
	}
}
GlobalQueue.q = runEffect;
/**
* Internal tracked effect - bypasses heap, goes directly to effect queue.
* Runs as a leaf owner: child primitives and onCleanup are forbidden (false throws).
* Uses stale reads.
*/ function trackedEffect(e, t) {
	let E = false, f;
	const run = () => {
		if (!u.Ae || u.R & 64) return;
		const e = notifyEpoch;
		E = false;
		try {
			u.Ae = false;
			recompute(u);
		} finally {}
		for (let t = u.C; t !== null; t = t.G) {
			const o = t.S;
			if (o.ue !== NOT_PENDING && !(o.l & 2048) && (o.ue !== o.le || !Object.is(o.ue, o.le))) {
				if (o.l & 256) {
					if (!E) {
						E = true;
						txOf(o).rn[1].push(f ||= () => {
							if (E) {
								u.Ae = true;
								run();
							}
						});
					}
				} else if (o.we <= e || o.X) {
					enqueueSub(u);
					schedule();
					break;
				}
			}
		}
	};
	const u = computed(() => {
		const t = u.ze;
		u.ze = void 0;
		t?.();
		const E = staleValues(e);
		u.ze = typeof E === "function" ? E : void 0;
	}, {
		...t,
		lazy: true
	});
	u.ze = void 0;
	u.l = u.l & -33 | 16;
	u.Ae = true;
	u.i = 3;
	u.Z = run;
	enqueueSub(u);
	schedule();
}
setEffectStatusNotify(notifyEffectStatus);
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/store/types.js
/** Brand keys the proxy answers directly (never user data). */
const $TRACK = Symbol(0);
const $PROXY = Symbol(0);
const $RECORD = Symbol(0);
/** The store engine's target brand. */ const $THIN = Symbol(0);
/** A store record's keys as its `ownKeys` trap answers them (store/thin.ts),
* for utils.ts's merge and omit views to call without the Proxy's invariant
* checks. Installed by the store engine, so a view over plain objects
* carries none of it. */ let storeKeys = null;
function ownEnumerableKeys(e) {
	return Reflect.ownKeys(e).filter((r) => Object.prototype.propertyIsEnumerable.call(e, r));
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/signals.js
/**
* Low-level reactive-cleanup primitive. Registers a callback that runs when
* the surrounding owner is disposed.
*
* **In 2.0 user code this is rare.** The two cases where you might reach for
* it have better-shaped tools:
*
* - **Component lifecycle (mount/unmount, listeners, intervals):** use
*   {@link onSettled} and **return** a cleanup function. Setup and teardown
*   stay paired in one block. This replaces the 1.x `onMount` + `onCleanup`
*   pairing.
* - **Cleanup tied to an effect run:** `onCleanup` does not belong in
*   `createEffect`'s apply phase. If a compute phase genuinely needs per-run
*   teardown, that's usually a sign the work should be a memo/projection
*   instead, or moved to `onSettled` if it's lifecycle-shaped.
*
* Where `onCleanup` is the right tool is **library / custom-primitive
* internals** — coordinating disposal inside a `createRoot` body, or wiring
* cleanup to a captured owner via `runWithOwner` from a custom factory.
* Application code rarely needs to write any of those shapes directly.
*
* Must be called inside an owner. Calling outside an owner is a no-op (with a
* dev-mode warning).
*
* Cannot be used inside `createTrackedEffect` or `onSettled` — return a
* cleanup function from the callback body instead.
*
* Cleanups run in unwind order: an owner's children are disposed before its
* own cleanups, and within one owner later registrations run before earlier
* ones. In production a component body shares its enclosing owner, so
* register cleanup before creating children when the order between them
* matters.
*
* @example
* ```ts
* // Library shape: thread a resource's disposal into a *captured* owner
* // from a factory that has no settle-phase setup of its own. `onSettled`
* // would queue a callback we don't need; `onCleanup` is the leaner
* // primitive when the only job is "register disposal on this owner".
* function bindToOwner<T extends { dispose(): void }>(owner: Owner, resource: T): T {
*   runWithOwner(owner, () => onCleanup(() => resource.dispose()));
*   return resource;
* }
* ```
*/ function onCleanup(e) {
	return cleanup(e);
}
function accessor(e) {
	const t = read.bind(null, e);
	t[$REFRESH] = e;
	return t;
}
function createSignal$1(e, t) {
	if (typeof e === "function") {
		const r = computed(e, t);
		r.l &= -33;
		return [accessor(r), setMemo.bind(null, r)];
	}
	const r = signal(e, t);
	return [accessor(r), setSignal.bind(null, r)];
}
function createMemo$1(e, t) {
	return accessor(computed(e, t));
}
/**
* Creates a reactive effect with **separate compute and effect phases**.
*
* - `compute(prev)` runs reactively — *put all reactive reads here*. The
*   returned value is passed to `effect` and is also the new "previous" value
*   for the next run.
* - `effect(next, prev?)` runs imperatively (untracked) after the queue
*   flushes. *Put DOM writes / fetch / logging / subscriptions here.* It may
*   return a cleanup function which runs before the next effect or on
*   disposal.
*
* Reactive reads inside `effect` will *not* re-trigger this effect — that's
* intentional. If you need a single-phase tracked effect, use
* `createTrackedEffect` (with the tradeoffs noted there).
*
* Pass an `EffectBundle` (`{ effect, error }`) instead of a plain function to
* intercept **compute-phase** errors — errors thrown by `compute` or arriving
* from upstream reactive sources (including async rejections), which your own
* code has no frame to `try/catch`. The `error` handler is the error arm of
* the effect phase: it runs on the same schedule and in the same imperative,
* writable scope as `effect` (setting error state via signals is fine), and
* only for *settled* errors — a transient error that recovers before the
* effect phase runs `effect` with the recovered value instead, and a held
* transition defers it exactly as it defers `effect`. Without an `error`
* handler a compute-phase error is logged and the effect simply skips that
* run — a non-render effect's reactivity failing does not crash the app.
* Rethrowing from `error` escalates it to the nearest error boundary
* (halting the system if none exists).
*
* The **effect phase is different**: it is your own imperative code, so handle
* failures with `try/catch` where they occur. An uncaught effect-phase throw
* is treated as an unhandled application error — caught by the nearest
* `createErrorBoundary`/`<Errored>`, and permanently halting the reactive
* system if there is none. It is *not* routed to the bundle's `error` handler.
*
* ```typescript
* createEffect<T>(compute, effectFn | { effect, error }, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects (return a cleanup function), or an `EffectBundle` with `effect` and `error` handlers
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* const [count, setCount] = createSignal(0);
*
* createEffect(
*   () => count(),                  // compute: tracks `count`
*   value => console.log(value)     // effect: side effect
* );
*
* setCount(1); // logs 1 after the next flush
* ```
*
* @example
* ```ts
* createEffect(
*   () => userId(),
*   id => {
*     const ctrl = new AbortController();
*     fetch(`/users/${id}`, { signal: ctrl.signal });
*     return () => ctrl.abort(); // cleanup before next run / disposal
*   }
* );
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/reactivity/create-effect
*/ function createEffect$1(e, t, r) {
	effect$1(e, t.effect || t, t.error, {
		user: true,
		...r
	});
}
/**
* Creates a reactive computation that runs during the render phase as DOM elements
* are created and updated but not necessarily connected.
*
* Same compute / effect split as `createEffect`, but scheduled inside the render
* queue rather than after it. Reach for this only when authoring renderer
* plumbing (custom DOM bindings, JSX-generated `insert()` / `spread()` calls).
* App code should use `createEffect`.
*
* ```typescript
* createRenderEffect<T>(compute, effectFn, options?: EffectOptions);
* ```
* @param compute a function that receives its previous value and returns a new value used to react on a computation
* @param effectFn a function that receives the new value and is used to perform side effects
* @param options `EffectOptions` -- name, defer, schedule, transparent
*
* @example
* ```ts
* // Custom directive: bind an element's textContent to a reactive source.
* function bindText(el: HTMLElement, source: () => string) {
*   createRenderEffect(
*     () => source(),
*     value => { el.textContent = value; }
*   );
* }
* ```
*
* @description https://docs.solidjs.com/reference/solid-js/advanced/specialized-reactivity/create-render-effect
*/ function createRenderEffect$1(e, t, r) {
	effect$1(e, t, void 0, r);
}
/**
* Schedules `callback` to run **once** after the reactive graph has fully
* settled — i.e. once every pending async read inside the current owner has
* resolved and the queue has flushed. Each call registers a single fire; it
* does not create an ongoing subscription.
*
* The canonical lifecycle primitive in 2.0. Three main usages:
*
* - **Component-level setup-and-teardown** *(the most common shape)*: run
*   setup after the component's first stable render and **return a cleanup
*   function** to dispose it on owner disposal. This is the replacement for
*   the 1.x `onMount` + `onCleanup` pairing — setup and teardown live in one
*   block, and `onCleanup` is no longer the right tool for component
*   bodies. (`onMount` no longer exists in 2.0.)
* - **Post-settle "ready" hook:** run once after a component's first stable
*   render — analytics ping, focus, scroll-into-view, etc. No cleanup needed.
* - **Inside an event handler:** schedule work to run after the action /
*   transition triggered by the event has completed.
*
* Reactive reads inside the callback are *not* tracked — to react to
* subsequent settles, register a new `onSettled` each time.
*
* The callback runs during the settle flush itself, which gives it the same
* write semantics as every other effect-phase scope (the effect half of
* `createEffect`, event handlers):
*
* - **Writes** are queued into the same flush's continuation — dependent memos
*   and effects update before the flush returns — but reads inside the
*   callback keep returning the settled (pre-write) values. A callback never
*   observes its own unsettled write. Functional setters still compose:
*   `set(v => v + 1)` twice increments twice.
* - **`flush()` cannot be called** from inside the callback — the flush is
*   already running (dev throws; production is a no-op). To force a drain
*   after this settle, defer it: `queueMicrotask(() => flush())`.
*
* `onCleanup` is **not** allowed inside the callback — return a cleanup
* function instead. The returned cleanup runs on owner disposal.
*
* A cleanup return is only honored when `onSettled` is called from an **owned**
* scope (e.g. a component body). When it fires out of band from an *unowned*
* scope — an event handler, a tracked effect, or another `onSettled` — there is
* no owner lifecycle to bind a cleanup to; returning one is a dev-mode error
* (and is dropped in production). Use the post-settle/event-handler forms below
* for one-shot work, and keep setup-with-teardown in an owned scope.
*
* @example
* ```tsx
* // Component-level setup + teardown — replaces onMount + onCleanup.
* // Subscribe to an external source on mount, unsubscribe on dispose.
* function useViewportWidth() {
*   const [width, setWidth] = createSignal(window.innerWidth);
*   onSettled(() => {
*     const onResize = () => setWidth(window.innerWidth);
*     window.addEventListener("resize", onResize);
*     return () => window.removeEventListener("resize", onResize);
*   });
*   return width;
* }
* ```
*
* @example
* ```tsx
* // Post-settle "ready" hook — no cleanup needed.
* function Dashboard() {
*   const data = createMemo(async () => fetchData());
*
*   onSettled(() => {
*     analytics.track("dashboard.ready");
*   });
*
*   return <Loading fallback={<Spinner />}><pre>{data()}</pre></Loading>;
* }
* ```
*
* @example
* ```tsx
* // Event-handler — runs after the action settles.
* function SaveButton() {
*   const save = action(function* () {
*     yield api.save();
*   });
*
*   const handleClick = () => {
*     save();
*     onSettled(() => toast("Saved!"));
*   };
*
*   return <button onClick={handleClick}>Save</button>;
* }
* ```
*
* @param callback Function to run; may return a cleanup function that fires
*   on owner disposal
*/ function onSettled(e) {
	const t = getOwner();
	t && !(t.l & 16) ? trackedEffect(() => untrack(e), void 0) : globalQueue.enqueue(2, function fire() {
		if (dirtyQueue.Et >= dirtyQueue.Fe) return globalQueue.enqueue(2, fire);
		e();
	});
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/map.js
function mapArray(t, e, i) {
	const s = typeof i?.keyed === "function" ? i.keyed : void 0;
	const n = e.length > 1;
	const r = e;
	const o = {
		H: createOwner(),
		it: 0,
		st: t,
		ot: [],
		ft: r,
		ht: [],
		ln: [],
		Xe: s,
		ct: s || i?.keyed === false ? [] : void 0,
		lt: n && i?.keyed !== false ? [] : void 0,
		ut: i?.keyed === false,
		L: i?.fallback
	};
	const h = computed(updateKeyedMap.bind(o), void 0);
	h.l &= -33;
	return accessor(h);
}
const pureOptions = { ownedWrite: true };
function trySmallMove(t, e, i, s) {
	const n = t.ot;
	const r = t.it - 1;
	const o = [];
	const h = [];
	const f = [];
	let c = 256;
	let a = s;
	let u = s;
	while (a <= r && u <= i - 1) {
		const t = n[a];
		const s = e[u];
		if (t === s) {
			const t = a;
			do
				u++;
			while (++a <= r && u < i && n[a] === e[u]);
			f.push(t, u - a + t, a - t);
			continue;
		}
		let l = -1;
		let w = Math.min(32 - o.length, r - a, c);
		for (let t = 1; t <= w; t++) if (n[a + t] === s) {
			l = t;
			break;
		}
		c -= l === -1 ? w : l;
		let d = -1;
		w = Math.min(32 - h.length, i - 1 - u, c);
		for (let i = 1; i <= w; i++) if (e[u + i] === t) {
			d = i;
			break;
		}
		c -= d === -1 ? w : d;
		if (l !== -1 && (d === -1 || l <= d)) {
			while (l-- > 0) o.push(a++);
			continue;
		}
		if (d !== -1) {
			while (d-- > 0) h.push(u++);
			continue;
		}
		if (c <= 0 || o.length === 32 || h.length === 32) return false;
		o.push(a++);
		h.push(u++);
	}
	for (; a <= r; a++) {
		if (o.length === 32) return false;
		o.push(a);
	}
	for (; u <= i - 1; u++) {
		if (h.length === 32) return false;
		h.push(u);
	}
	return commitSmallMove(t, e, i, s, o, h, f);
}
/** PHASE 2 of the small-move path, in its OWN function so that a pass which
* only SCANS and bails (a full replace: the first structural pass of a page,
* typically) compiles nothing but the scan — V8 parses and compiles lazily
* per function, and cold `replace` measured +0.5 ms with both phases in one
* body. Pairs displaced sources with destinations (an unmatched destination
* is a replacement/insertion → general path), then commits: slice() the live
* arrays, copy shifted runs, patch displaced pairs, dispose leftovers. */ function commitSmallMove(t, e, i, s, n, r, o) {
	const h = t.ot;
	let f;
	let c;
	let a;
	if (r.length !== 0) {
		a = new Array(n.length);
		for (c = 0; c < r.length; c++) {
			let t = -1;
			for (f = 0; f < n.length; f++) if (!a[f] && h[n[f]] === e[r[c]]) {
				t = f;
				break;
			}
			if (t === -1) return false;
			a[t] = true;
			r[c] = r[c] << 6 | t;
		}
	}
	for (f = 0; f < n.length; f++) {
		const t = h[n[f]];
		if (t === void 0) return false;
		for (c = s - 1; (c = h.indexOf(t, c + 1)) !== -1;) if (!n.includes(c)) return false;
	}
	const u = t.ht;
	const l = t.ln;
	const w = u.slice(0, i);
	const d = l.slice(0, i);
	for (let t = 0; t < o.length; t += 3) {
		const e = o[t];
		const i = o[t + 1];
		if (e !== i) for (let s = 0; s < o[t + 2]; s++) {
			w[i + s] = u[e + s];
			d[i + s] = l[e + s];
		}
	}
	for (c = 0; c < r.length; c++) {
		const t = r[c] >> 6;
		const e = n[r[c] & 63];
		w[t] = u[e];
		d[t] = l[e];
	}
	t.ht = w;
	t.ln = d;
	t.it = i;
	t.ot = e;
	for (f = 0; f < n.length; f++) if (a === void 0 || !a[f]) l[n[f]].dispose();
	return true;
}
/** Stage a PURE REMOVAL without the key map: when the new window is the old
* window with items dropped, in order (one-item removals, every-nth, the
* table filters), a two-pointer walk lands every survivor in the window
* stage with one key call per item and returns the leavers; a shape that is
* not an ordered subsequence returns null with the node stage cleared, and
* the map path below starts from scratch (it rewrites every window slot of
* `temp` / `rows` / `indexes`, so only `tempNodes`' `!== undefined` probe
* needs the reset). The stage arrays are scratch — nothing live is touched. */ function stageRemoval(t, e, i, s, n, r, o, h, f) {
	const c = t.Xe;
	const a = t.ot;
	const u = t.ln;
	const l = [];
	let w = i;
	for (let d = i; d <= n; w++, d++) {
		const n = c ? c(e[d]) : e[d];
		while (w <= s && (c ? c(a[w]) : a[w]) !== n) l.push(u[w++]);
		if (w > s) {
			o.fill(void 0);
			return null;
		}
		r[d] = t.ht[w];
		o[d - i] = u[w];
		if (h) h[d - i] = t.ct[w];
		if (f) f[d - i] = t.lt[w];
	}
	for (; w <= s; w++) l.push(u[w]);
	return l;
}
/** Land a staged window into the live bookkeeping arrays in place: shift the
* suffix by `dif` (a loop walked from the side that never overwrites an
* unread slot), take the window from the stage, write survivors' row and
* index signals. Its own function so the general path's body stays under
* the JIT's optimization budget — the inlined commit measured ~10% slower on
* full-window reorders (the small-move note has the same finding). */ function commitWindow(t, e, i, s, n, r, o, h, f) {
	const c = t.ln;
	const a = t.ct;
	const u = t.lt;
	const l = t.it;
	const w = i - l;
	let d, p;
	if (w > 0) {
		c.length = i;
		if (a) a.length = i;
		if (u) u.length = i;
		for (d = l - 1, p = i - 1; d > n; d--, p--) {
			c[p] = c[d];
			if (a) a[p] = a[d];
			if (u) u[p] = u[d];
		}
	} else if (w < 0) {
		for (d = n + 1, p = r + 1; d < l; d++, p++) {
			c[p] = c[d];
			if (a) a[p] = a[d];
			if (u) u[p] = u[d];
		}
		c.length = i;
		if (a) a.length = i;
		if (u) u.length = i;
	}
	for (p = s; p <= r; p++) {
		c[p] = o[p - s];
		if (a) writeRow(a[p] = h[p - s], e[p]);
		if (u) setSignal(u[p] = f[p - s], p);
	}
	for (p = r + 1; p < i; p++) {
		if (a) writeRow(a[p], e[p]);
		if (u && w !== 0) setSignal(u[p], p);
	}
}
const writeRow = (t, e) => t.le === e && t.ue === NOT_PENDING || setSignal(t, e);
function updateKeyedMap() {
	this.H.Ke = getOwner();
	let t = this.st() || [];
	t[$TRACK];
	const e = t.length;
	runWithOwner(this.H, updateKeyedRows.bind(this, t, e));
	return this.ht;
}
function updateKeyedRows(t, e) {
	const i = t.slice(0);
	let s, n, r, o, h, f = this.ct ? this.ut ? () => {
		o[r] = signal(i[n], pureOptions);
		return this.ft(accessor(o[r]), n);
	} : () => {
		o[r] = signal(i[n], pureOptions);
		h && (h[r] = signal(n, pureOptions));
		return this.ft(accessor(o[r]), h ? accessor(h[r]) : void 0);
	} : this.lt ? () => {
		const t = i[n];
		h[r] = signal(n, pureOptions);
		return this.ft(t, accessor(h[r]));
	} : () => {
		const t = i[n];
		return this.ft(t);
	};
	if (e === 0) {
		if (this.it !== 0) {
			this.H.dispose(false);
			this.ln = [];
			this.ot = [];
			this.ht = [];
			this.it = 0;
			this.ct && (this.ct = []);
			this.lt && (this.lt = []);
		}
		if (this.L && !this.ht.length) {
			this.ln[0]?.dispose();
			this.ht[0] = runWithOwner(this.ln[0] = createOwner(), this.L);
		}
	} else if (this.it === 0) {
		const t = new Array(e);
		const c = new Array(e);
		o = this.ct && new Array(e);
		h = this.lt && new Array(e);
		try {
			for (n = 0; n < e; n++) {
				r = n;
				t[n] = runWithOwner(c[n] = createOwner(), f);
			}
		} catch (t) {
			for (s = 0; s <= n; s++) c[s]?.dispose();
			throw t;
		}
		if (this.ln[0]) this.ln[0].dispose();
		this.ht = t;
		this.ln = c;
		o && (this.ct = o);
		h && (this.lt = h);
		this.ot = i;
		this.it = e;
	} else {
		let t, c, a, u, l, w, d, p, m;
		for (t = 0, c = Math.min(this.it, e); t < c && (this.ot[t] === i[t] || this.ct && compare(this.Xe, this.ot[t], i[t])); t++) if (this.ct) writeRow(this.ct[t], i[t]);
		for (c = this.it - 1, a = e - 1; c >= t && a >= t && (this.ot[c] === i[a] || this.ct && compare(this.Xe, this.ot[c], i[a])); c--, a--);
		if (t === e && this.it === e) {
			this.ot = i;
			return;
		}
		if (e <= this.it && c - t > 64 && this.ct === void 0 && this.lt === void 0) {
			const s = t + (a - t >> 1);
			const n = i[s];
			const r = Math.min(c, s + 32);
			let o = Math.max(t, s - 32);
			while (o <= r && this.ot[o] !== n) o++;
			if (o <= r && trySmallMove(this, i, e, t)) return;
		}
		const _ = e - this.it;
		const y = a - t + 1;
		const A = new Array(e);
		const g = new Array(y);
		o = this.ct ? new Array(y) : void 0;
		h = this.lt ? new Array(y) : void 0;
		const R = _ < 0 ? stageRemoval(this, i, t, c, a, A, g, o, h) : null;
		if (R !== null) {
			if (R.length !== 0) p = R;
		} else {
			w = /* @__PURE__ */ new Map();
			d = new Array(y);
			for (n = a; n >= t; n--) {
				u = i[n];
				l = this.Xe ? this.Xe(u) : u;
				s = w.get(l);
				d[n - t] = s === void 0 ? -1 : s;
				w.set(l, n);
			}
			for (s = t; s <= c; s++) {
				u = this.ot[s];
				l = this.Xe ? this.Xe(u) : u;
				n = w.get(l);
				if (n !== void 0 && n !== -1) {
					A[n] = this.ht[s];
					g[n - t] = this.ln[s];
					o && (o[n - t] = this.ct[s]);
					h && (h[n - t] = this.lt[s]);
					n = d[n - t];
					w.set(l, n);
				} else (p ??= []).push(this.ln[s]);
			}
			try {
				for (n = t; n <= a; n++) {
					if (g[n - t] !== void 0) continue;
					(m ??= []).push(g[n - t] = createOwner());
					r = n - t;
					A[n] = runWithOwner(g[n - t], f);
				}
			} catch (t) {
				if (m) for (s = 0; s < m.length; s++) m[s].dispose();
				throw t;
			}
		}
		for (s = 0; s < t; s++) A[s] = this.ht[s];
		for (n = a + 1; n < e; n++) A[n] = this.ht[n - _];
		commitWindow(this, i, e, t, c, a, g, o, h);
		this.ht = A;
		this.it = e;
		this.ot = i;
		if (p) for (s = 0; s < p.length; s++) p[s].dispose();
	}
}
function compare(t, e, i) {
	return t ? t(e) === t(i) : true;
}
// node_modules/.pnpm/@solidjs+signals@2.0.5/node_modules/@solidjs/signals/dist/prod/flatten.js
/**
* Resolves nested accessors and arrays in a children tree to their rendered
* values. See the `children()` helper in solid-js for the memoized form.
*/
function flatten(r, t) {
	if (typeof r === "function" && !r.length) {
		if (t?.doNotUnwrap) return r;
		do
			r = r();
		while (typeof r === "function" && !r.length);
	}
	if (t?.skipNonRendered && (r == null || r === true || r === false || r === "")) return;
	if (Array.isArray(r)) {
		let e = [];
		if (flattenArray(r, e, t)) return () => {
			let r = [];
			flattenArray(e, r, {
				...t,
				doNotUnwrap: false
			});
			return r;
		};
		return e;
	}
	return r;
}
function flattenArray(r, t = [], e) {
	let o = null;
	let f = false;
	for (let n = 0; n < r.length; n++) try {
		let o = r[n];
		if (typeof o === "function" && !o.length) {
			if (e?.doNotUnwrap) {
				t.push(o);
				f = true;
				continue;
			}
			do
				o = o();
			while (typeof o === "function" && !o.length);
		}
		if (Array.isArray(o)) f = flattenArray(o, t, e) || f;
		else if (e?.skipNonRendered && (o == null || o === true || o === false || o === "")) {} else t.push(o);
	} catch (r) {
		if (!(r instanceof NotReadyError)) throw r;
		o = r;
	}
	if (o) throw o;
	return f;
}
const EMPTY = Object.freeze({});
function leafOf(e, n) {
	return n === 3 ? (e = e()) || EMPTY : e;
}
/** @internal The record behind an `omit()` proxy: `source` with `hidden`
* keys removed. It is the proxy's TARGET, so the shared handler reads it as
* plain fields — no per-instance closures — and it is what props consumers
* walk directly (`merge`, `spread`, `ssrElement`): a view never materializes
* a copy, and a consumer that knows the record never goes through its traps
* (a `getOwnPropertyDescriptor` trap per key allocates a descriptor and a
* getter, so enumerating a proxy costs more than the copy it was avoiding).
* `hidden` is a key list or a predicate (`omit(props, k => k[0] === "$")`).
*
* An omit over a `merge()` holds the merge's RECORD (`MergeView`, kind
* `SOURCE_MERGE`) — never its proxy, so no read hops through a trap — and is
* one record however many leaves the merge has. A consumer walks it as ONE
* filtered entry (`sourceKeys` / `sourceGet` recurse into the merge's
* sources by function call), and a later `merge()` over it carries the
* record as one entry instead of copying its leaves: on a component chain of
* defaults + omit + spread (`merge(omit(merge(omit(props))))`) the layers
* nest as records, each a few fields, where a flatten to leaf views built a
* view and a combined key list per leaf per layer — the largest allocation
* of a Kobalte-shaped render. A merge leaf may be merge's memo for a
* function source; it is resolved on access. */ var OmitView = class {
	source;
	kind;
	hidden;
	/** see `MergeView.table` */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, n, t) {
		this.source = e;
		this.kind = n;
		this.hidden = t;
	}
};
function isHidden(e, n) {
	const t = e.hidden;
	return typeof t === "function" ? t(n) : t.includes(n);
}
function viewSource(e) {
	return leafOf(e.source, e.kind);
}
function recordOf(e) {
	return e[$RECORD];
}
function leafKeys(e, n) {
	if (n === 0) return Object.keys(e);
	if (n === 2 || e[$PROXY] === e) {
		const n = e[$THIN];
		return n?.p === e ? storeKeys(n) : Reflect.ownKeys(e);
	}
	return Object.keys(e);
}
/** @internal Own string keys of a source entry — every consumer skips
* symbols itself. */ function sourceKeys(e, n) {
	if (n === 1) {
		if (e.kind === 4) return mergeKeysOf(e.source, false, e);
		const n = leafKeys(viewSource(e), e.kind);
		const t = [];
		for (let r = 0; r < n.length; r++) if (!isHidden(e, n[r])) t.push(n[r]);
		return t;
	}
	return leafKeys(leafOf(e, n), n);
}
/** @internal `key in entry`. */ function sourceHas(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return false;
		return e.kind === 4 ? mergeHas(e.source, t) : t in viewSource(e);
	}
	return t in leafOf(e, n);
}
/** @internal `entry[key]` — the source's getter runs once, here. */ function sourceGet(e, n, t) {
	if (n === 1) {
		if (isHidden(e, t)) return void 0;
		return e.kind === 4 ? mergeGet(e.source, t) : viewSource(e)[t];
	}
	return leafOf(e, n)[t];
}
function entryHasStaticKeys(e, n) {
	if (n === 0) return true;
	if (n !== 1) return false;
	if (e.kind === 0) return true;
	return e.kind === 4 && mergeHasStaticKeys(e.source);
}
function mergeHasStaticKeys(e) {
	const n = e.sources, t = e.kinds;
	for (let e = 0; e < n.length; e++) if (!entryHasStaticKeys(n[e], t[e])) return false;
	return true;
}
/** @internal Whether the own key set of a props object cannot change
* reactively: a plain object, or a merge/omit view over plain objects only.
* A consumer may then decide from `Object.getOwnPropertyDescriptor` once —
* "no `children` key" or "a data `children`" holds for the object's lifetime,
* so no tracking scope is needed for it (#3388). For a store, or a view with
* a store or memo leaf, keys can appear later and the reactive path is the
* only correct one. */ function hasStaticKeys(e) {
	if (!($PROXY in e)) return true;
	const n = recordOf(e);
	if (n instanceof MergeView) return mergeHasStaticKeys(n);
	return n !== void 0 && entryHasStaticKeys(n, 1);
}
/** @internal */ var MergeView = class {
	sources;
	kinds;
	/** key → the plain leaf that owns it (later sources win), built by an
	* enumeration or once the reads have paid for it (see `resolvedTable`)
	* when every leaf has static keys; `null` when one doesn't. Until then
	* the slot counts the per-key trap reads so far. One slot rather than a
	* counter field of its own: a view is built per source per component
	* layer, and each field initializer is a measurable share of a
	* constructor that small in the lower JIT tiers. */
	table = 0;
	/** see `tableOwnKeys` / `tableDescriptor` */
	keys = void 0;
	descs = void 0;
	constructor(e, n) {
		this.sources = e;
		this.kinds = n;
	}
};
/** @internal The record behind a merge() or omit() proxy — a `MergeView`
* (flattened `sources` with their `kinds`) or an `OmitView` — or undefined
* for anything else (a plain object, a store, a foreign proxy). Two fast
* traps on a proxy (`has`, then `$RECORD`), none on a plain object. */ function viewOf(e) {
	return e && $PROXY in e ? e[$RECORD] : void 0;
}
/** @internal The resolved key table of a merge/omit view — every own key of
* the view mapped to the plain object that owns it, in merged order (a key
* at the position of the last source that carries it, see `tableSet`) — or
* undefined when it has none: a leaf is a store or a memo source, whose
* keys can change, or the object is not a view at all.
*
* This is the flat object the eager copy used to build, made lazily and
* without copying: one pass over the leaves' own keys, then every
* `get`/`has`/descriptor is one lookup plus one read of the owning leaf, and
* a consumer (`spread` rerunning its effect) walks the table instead of
* re-deriving shadowing from the leaves each time. Own keys only, as the
* copy's were: a plain source's key set is fixed once merged (keys added to
* it later are not seen — the copy didn't see them either).
*
* It is built by an ENUMERATION — the `ownKeys` trap, or a consumer asking
* for it here — or once per-key reads have paid for it (`READS_FOR_TABLE`),
* not on the first read. A per-key read has a direct answer (a walk of the
* sources, last to first, one `in` each) whose cost is the source count,
* while the table's is every key of every leaf, so the walk wins until a
* view has been read about as many times as it has keys. On the server it
* never is: a component reads its props a few times, the element enumerates
* them once through its own source walk, and the view is gone — building on
* first read there cost a component chain a table per layer (profiled on
* the Kobalte-shaped chain: a third of SSR time in the table code and its
* garbage). On the
* client a view read on every reactive rerun crosses the threshold in its
* first few updates and is one lookup per read from then on, as before.
* Once built — by a `spread`, `Object.keys`, `{...props}`, or the count —
* every trap uses it. */ function resolvedTable(e) {
	if (!e || !($PROXY in e)) return void 0;
	const n = recordOf(e);
	if (n instanceof OmitView) return omitTable(n);
	return n === void 0 ? void 0 : mergeTable(n);
}
function mergeTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.sources, r = e.kinds;
		for (let n = 0; n < t.length; n++) if (!entryHasStaticKeys(t[n], r[n])) {
			e.table = null;
			return;
		}
		n = /* @__PURE__ */ new Map();
		collectTable$1(n, e, void 0);
		e.table = n;
	}
	return n === null ? void 0 : n;
}
function collectTable$1(e, n, t) {
	const r = n.sources, i = n.kinds;
	for (let n = 0; n < r.length; n++) {
		const f = r[n];
		if (i[n] === 1) {
			if (f.kind === 4) {
				if (t === void 0) t = [f];
				else t.push(f);
				collectTable$1(e, f.source, t);
				t.pop();
				continue;
			}
			const n = f.source;
			const r = Reflect.ownKeys(n);
			for (let i = 0; i < r.length; i++) {
				const u = r[i];
				if (!isHidden(f, u) && !hiddenByAny(t, u)) tableSet(e, u, n);
			}
		} else {
			const n = Reflect.ownKeys(f);
			for (let r = 0; r < n.length; r++) {
				const i = n[r];
				if (!hiddenByAny(t, i)) tableSet(e, i, f);
			}
		}
	}
}
function hiddenByAny(e, n) {
	if (e !== void 0) {
		for (let t = e.length - 1; t >= 0; t--) if (isHidden(e[t], n)) return true;
	}
	return false;
}
function tableSet(e, n, t) {
	if (e.has(n)) e.delete(n);
	e.set(n, t);
}
function omitTable(e) {
	let n = e.table;
	if (typeof n !== "object") {
		const t = e.source;
		if (e.kind === 4) {
			if (!mergeHasStaticKeys(t)) {
				e.table = null;
				return;
			}
			n = /* @__PURE__ */ new Map();
			collectTable$1(n, t, [e]);
		} else if (e.kind === 0) {
			n = /* @__PURE__ */ new Map();
			const r = Reflect.ownKeys(t);
			for (let i = 0; i < r.length; i++) {
				const f = r[i];
				if (!isHidden(e, f)) n.set(f, t);
			}
		} else {
			e.table = null;
			return;
		}
		e.table = n;
	}
	return n === null ? void 0 : n;
}
function tableOf(e) {
	const n = e.table;
	return typeof n === "object" && n !== null ? n : void 0;
}
const MISSING = Symbol();
function mergeLookup(e, n) {
	const t = tableOf(e);
	if (t !== void 0) {
		const e = t.get(n);
		return e === void 0 ? MISSING : e[n];
	}
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) {
		const t = i[e];
		if (t === 0) {
			const t = r[e];
			if (n in t) return t[n];
			continue;
		}
		if (t === 1) {
			const t = r[e];
			if (isHidden(t, n)) continue;
			if (t.kind === 4) {
				const e = mergeLookup(t.source, n);
				if (e !== MISSING) return e;
				continue;
			}
			const i = viewSource(t);
			if (n in i) return i[n];
		} else {
			const i = leafOf(r[e], t);
			if (n in i) return i[n];
		}
	}
	return MISSING;
}
function mergeGet(e, n) {
	const t = mergeLookup(e, n);
	return t === MISSING ? void 0 : t;
}
function mergeHas(e, n) {
	const t = tableOf(e);
	if (t !== void 0) return t.has(n);
	const r = e.sources, i = e.kinds;
	for (let e = r.length - 1; e >= 0; e--) if (sourceHas(r[e], i[e], n)) return true;
	return false;
}
function mergeKeysOf(e, n, t) {
	const r = [];
	collectKeys(e, t === void 0 ? void 0 : [t], n, r, null);
	return r;
}
function collectKeys(e, n, t, r, i) {
	const f = e.sources, u = e.kinds;
	for (let e = 0; e < f.length; e++) {
		let o = f[e], c = u[e];
		let s;
		if (c === 1) {
			if (o.kind === 4) {
				if (n === void 0) n = [o];
				else n.push(o);
				collectKeys(o.source, n, t, r, i);
				n.pop();
				continue;
			}
			s = o;
			c = o.kind;
			o = o.source;
		}
		o = leafOf(o, c);
		const d = t ? ownEnumerableKeys(o) : leafKeys(o, c);
		for (let e = 0; e < d.length; e++) {
			const t = d[e];
			if (s !== void 0 && isHidden(s, t)) continue;
			if (hiddenByAny(n, t)) continue;
			addKey(r, i, t, o);
		}
	}
}
function addKey(e, n, t, r) {
	const i = e.indexOf(t);
	if (i !== -1) {
		e.splice(i, 1);
		if (n !== null) n.splice(i, 1);
	}
	e.push(t);
	if (n !== null) n.push(r);
}
// node_modules/.pnpm/solid-js@2.0.5/node_modules/solid-js/dist/solid.js
const IS_DEV = false;
function createContext(defaultValue, options) {
	function provider(props) {
		const value = props.value;
		const c = createMemo$1((p) => (p || setContext(provider, value), props.children), { lazy: true });
		return createMemo$1((p) => (p || setContext(provider, value), flatten(c())), {
			lazy: true,
			sync: true
		});
	}
	provider.id = Symbol(options && options.name || "");
	provider.defaultValue = defaultValue;
	return provider;
}
function useContext(context) {
	return getContext(context);
}
function children(fn) {
	const c = createMemo$1(fn, { lazy: true });
	const memo = createMemo$1(() => flatten(c()), {
		lazy: true,
		sync: true
	});
	memo.toArray = () => {
		const v = memo();
		return Array.isArray(v) ? v : v != null ? [v] : [];
	};
	return memo;
}
const sharedConfig$1 = {
	hydrating: false,
	registry: void 0,
	done: false
};
const createMemo = (...args) => {
	return createMemo$1(...args);
};
let createSignal = createSignal$1;
let createRoot = createRoot$1;
let createRenderEffect = createRenderEffect$1;
const createEffect = (...args) => createEffect$1(...args);
function createComponent(Comp, props, name, loc) {
	return untrack(() => Comp(props || {}));
}
const COMPONENT_BINDING = /*#__PURE__*/ Symbol.for("solid.component-binding");
const FLIGHT = /*#__PURE__*/ Symbol("solid.dynamic-flight");
function bindingOf(value) {
	return value?.[COMPONENT_BINDING] || void 0;
}
function dynamicCore$1(source, options, tagArm) {
	if (options?.static) return staticDynamic(untrack(source), tagArm);
	const sites = /* @__PURE__ */ new Set();
	let deliveredAddress;
	let kept;
	const resolveBinding = (next, prev) => {
		const binding = bindingOf(next);
		if (!binding) return next;
		deliveredAddress = binding.address;
		const prevBinding = bindingOf(prev);
		if (prevBinding && prevBinding.component === binding.component) {
			for (const deliver of sites) deliver(binding.address);
			kept = prev;
			return prev;
		}
		return next;
	};
	const sameInstance = (prev, next) => {
		if (next === kept) {
			kept = void 0;
			if (prev === next) return true;
		}
		const held = bindingOf(prev);
		const incoming = bindingOf(next);
		if (!held || !incoming || held.component !== incoming.component) return prev === next;
		if (deliveredAddress === void 0) return held.address === incoming.address;
		if (incoming.address !== deliveredAddress) {
			deliveredAddress = incoming.address;
			for (const deliver of sites) deliver(incoming.address);
		}
		return true;
	};
	const cached = createMemo((prev) => {
		const next = source();
		if (!next || typeof next.then !== "function") return resolveBinding(next, prev);
		return { [FLIGHT]: next };
	}, {
		lazy: true,
		equals: sameInstance
	});
	return (props) => {
		if (sharedConfig$1.hydrating) try {
			untrack(cached);
		} catch {}
		let latest = 0;
		const value = createMemo((prev) => {
			const c = cached();
			if (!c || !c[FLIGHT]) return resolveBinding(c, prev);
			const next = c[FLIGHT];
			const token = ++latest;
			return { then: (onFulfilled, onRejected) => next.then((resolved) => {
				const landed = token === latest ? resolveBinding(resolved, prev) : resolved;
				return onFulfilled ? onFulfilled(landed) : landed;
			}, onRejected) };
		}, { equals: sameInstance });
		return createMemo(() => {
			const component = value();
			switch (typeof component) {
				case "function": {
					const binding = bindingOf(component);
					if (binding) {
						const [address, setAddress] = createSignal(deliveredAddress ??= binding.address, { ownedWrite: true });
						sites.add(setAddress);
						onCleanup(() => sites.delete(setAddress));
						return untrack(() => binding.component(props, address));
					}
					return untrack(() => component(props));
				}
				case "string": return tagArm ? tagArm(component, props) : void 0;
			}
		});
	};
}
function staticDynamic(component, tagArm) {
	if (typeof component === "function") {
		const binding = bindingOf(component);
		if (binding) {
			const address = () => binding.address;
			return (props) => untrack(() => binding.component(props, address));
		}
		return (props) => untrack(() => component(props));
	}
	if (typeof component === "string" && tagArm) return (props) => tagArm(component, props);
	return () => void 0;
}
const narrowedError = (name) => {
	throw `Stale read from <${name}>.`;
};
function For(props) {
	const options = "fallback" in props ? {
		keyed: props.keyed,
		fallback: () => props.fallback
	} : { keyed: props.keyed };
	return mapArray(() => props.each, props.children, options);
}
function Switch(props) {
	const chs = children(() => props.children);
	const switchFunc = createMemo$1(() => {
		const mps = chs.toArray();
		let func = () => void 0;
		for (let i = 0; i < mps.length; i++) {
			const index = i;
			const mp = mps[i];
			if (mp == null) continue;
			const prevFunc = func;
			const conditionValue = createMemo$1(() => prevFunc() ? void 0 : mp.when, void 0);
			const condition = mp.keyed ? conditionValue : createMemo$1(conditionValue, {
				equals: (a, b) => !a === !b,
				sync: true
			});
			func = () => {
				const prev = prevFunc();
				if (prev) return prev;
				const c = condition();
				return c ? [
					index,
					c,
					conditionValue,
					mp
				] : void 0;
			};
		}
		return func;
	}, { sync: true });
	return createMemo$1(() => {
		const sel = switchFunc()();
		if (!sel) return props.fallback;
		const [index, value, conditionValue, mp] = sel;
		const child = mp.children;
		return typeof child === "function" && child.length > 0 ? mp.keyed ? untrack(() => child(value), IS_DEV) : untrack(() => child(() => {
			untrack(switchFunc)()?.[0] === index || narrowedError("Match");
			return conditionValue();
		}), IS_DEV) : child;
	}, { sync: true });
}
function Match(props) {
	return props;
}
// node_modules/.pnpm/solid-js@2.0.5/node_modules/solid-js/dist/internal.js
const heldRead = heldRead$1;
const dynamicCore = dynamicCore$1;
const sharedConfig = sharedConfig$1;
// node_modules/.pnpm/@solidjs+web@2.0.5_solid-js@2.0.5/node_modules/@solidjs/web/dist/web.js
const DOMWithState = {
	INPUT: {
		value: 1,
		defaultValue: 2,
		checked: 1,
		defaultChecked: 2
	},
	SELECT: { value: 1 },
	OPTION: {
		value: 1,
		selected: 1,
		defaultSelected: 2
	},
	TEXTAREA: {
		value: 1,
		defaultValue: 2
	},
	VIDEO: {
		muted: 1,
		defaultMuted: 2
	},
	AUDIO: {
		muted: 1,
		defaultMuted: 2
	}
};
const ChildProperties = /*#__PURE__*/ new Set([
	"innerHTML",
	"textContent",
	"innerText",
	"children"
]);
const $$SLOT = /*#__PURE__*/ Symbol("slot");
const $$INDEX = /*#__PURE__*/ Symbol("index");
const DelegatedEvents = /*#__PURE__*/ new Set([
	"beforeinput",
	"click",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
]);
const SVGElements = /*#__PURE__*/ new Set([
	"altGlyph",
	"altGlyphDef",
	"altGlyphItem",
	"animate",
	"animateColor",
	"animateMotion",
	"animateTransform",
	"circle",
	"clipPath",
	"color-profile",
	"cursor",
	"defs",
	"desc",
	"ellipse",
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence",
	"filter",
	"font",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignObject",
	"g",
	"glyph",
	"glyphRef",
	"hkern",
	"image",
	"line",
	"linearGradient",
	"marker",
	"mask",
	"metadata",
	"missing-glyph",
	"mpath",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"radialGradient",
	"rect",
	"set",
	"stop",
	"svg",
	"switch",
	"symbol",
	"text",
	"textPath",
	"tref",
	"tspan",
	"use",
	"view",
	"vkern"
]);
const MathMLElements = /*#__PURE__*/ new Set([
	"annotation",
	"annotation-xml",
	"maction",
	"math",
	"menclose",
	"merror",
	"mfenced",
	"mfrac",
	"mi",
	"mmultiscripts",
	"mn",
	"mo",
	"mover",
	"mpadded",
	"mphantom",
	"mprescripts",
	"mroot",
	"mrow",
	"ms",
	"mspace",
	"msqrt",
	"mstyle",
	"msub",
	"msubsup",
	"msup",
	"mtable",
	"mtd",
	"mtext",
	"mtr",
	"munder",
	"munderover",
	"semantics"
]);
const Namespaces = {
	svg: "http://www.w3.org/2000/svg",
	mathml: "http://www.w3.org/1998/Math/MathML",
	xlink: "http://www.w3.org/1999/xlink",
	xml: "http://www.w3.org/XML/1998/namespace"
};
const transparentOptions = {
	transparent: true,
	sync: true
};
const syncOptions = { sync: true };
function effect(fn, effectFn, options) {
	const nodeOptions = options ? {
		sync: true,
		...options,
		transparent: !options.scope
	} : transparentOptions;
	createRenderEffect(fn, effectFn, nodeOptions);
}
function memo(fn) {
	return getOwner() ? createMemo(() => fn(), syncOptions) : fn;
}
function reconcileArrays(parentNode, a, b, marker) {
	let bLength = b.length, aEnd = a.length, bEnd = bLength, aStart = 0, bStart = 0, stamped, after, index, anchor;
	while (aStart < aEnd && a[aStart] === b[bStart]) {
		aStart++;
		bStart++;
	}
	if (aStart === aEnd && bStart === bEnd) return;
	const mv = parentNode.moveBefore && parentNode.isConnected;
	const slot = marker || parentNode;
	const insert = (n, ref) => {
		mv && n.isConnected ? parentNode.moveBefore(n, ref) : parentNode.insertBefore(n, ref);
		if (marker || n[$$SLOT]) n[$$SLOT] = slot;
	};
	if (!aEnd) {
		for (const n of b) insert(n, marker);
		return;
	}
	const isLive = (n) => n && n.parentNode === parentNode && (!(n = n[$$SLOT]) || n === slot);
	const ref = (k) => {
		while (k < bLength && !isLive(b[k])) k++;
		return b[k] || (after && after.parentNode !== parentNode ? marker || null : after);
	};
	after = isLive(anchor = a[aEnd - 1]) ? anchor.nextSibling : marker || null;
	while (aStart < aEnd || bStart < bEnd) {
		if (a[aStart] === b[bStart]) {
			aStart++;
			bStart++;
			continue;
		}
		while (aEnd > aStart && bEnd > bStart && a[aEnd - 1] === b[bEnd - 1]) {
			aEnd--;
			bEnd--;
		}
		if (aEnd === aStart) {
			anchor = ref(bEnd);
			while (bStart < bEnd) insert(b[bStart++], anchor);
		} else if (!isLive(anchor = a[aStart])) aStart++;
		else if (b[bStart] === a[aEnd - 1] && (anchor === b[bEnd - 1] || !stamped && anchor === b[bStart + 1] && a[aStart + 1] === b[bStart + 2])) do {
			insert(a[--aEnd], anchor);
			bStart++;
		} while (aStart < aEnd - 1 && bStart < bEnd && anchor === b[bEnd - 1] && b[bStart] === a[aEnd - 1]);
		else if (bStart < bEnd && anchor === b[bEnd - 1] && a[aStart + 1] !== b[bEnd - 2] && isLive(b[bStart]) && isLive(a[aEnd - 1])) {
			insert(anchor, ref(bEnd));
			aStart++;
			bEnd--;
		} else {
			if (!stamped) {
				stamped = 1;
				for (index = bStart; index < bEnd;) b[index][$$INDEX] = index++;
			}
			if ((index = anchor[$$INDEX]) >= 0 && b[index] === anchor) {
				if (bStart < index && index < bEnd) {
					let i = aStart, sequence = 1;
					while (++i < aEnd && i < bEnd && a[i] === b[index + sequence]) sequence++;
					if (sequence > index - bStart) while (bStart < index) insert(b[bStart++], anchor);
					else {
						const newNode = b[bStart++];
						aStart++;
						mv ? insert(newNode, anchor) : parentNode.replaceChild(newNode, anchor);
						if (marker || newNode[$$SLOT]) newNode[$$SLOT] = slot;
					}
				} else aStart++;
			} else {
				anchor.remove();
				aStart++;
			}
		}
	}
}
const EVENT_KEY = "_$$";
const $$EVENT_OWNER = "_$SOLID_EVENT_OWNER";
const $$EVENT_TUPLE = Symbol();
const hasOwn = Object.prototype.hasOwnProperty;
const INNER_OWNED = {};
const delegatedEvents = /* @__PURE__ */ new Set();
const delegatedContainers = /* @__PURE__ */ new Map();
function render(code, element, init, options = {}) {
	let disposer;
	registerDelegatedRoot(element);
	try {
		createRoot((dispose) => {
			disposer = dispose;
			if (options.onError) getOwner()[ROOT_ERROR_HOOK] = options.onError;
			const tree = code();
			if (element === document) effect(() => flatten(tree), () => {});
			else insert(element, () => tree, element.firstChild ? null : void 0, init, {
				...options.insertOptions,
				schedule: true
			});
		}, { id: options.renderId });
		flush();
	} catch (err) {
		if (disposer) disposer();
		unregisterDelegatedRoot(element);
		throw err;
	}
	return () => {
		disposer();
		unregisterDelegatedRoot(element);
		element.textContent = "";
	};
}
function create(html, bypassGuard, flag) {
	const t = document.createElement("template");
	t.innerHTML = html;
	const node = t.content.firstChild;
	return flag === 2 ? node.firstChild : node;
}
function template(html, flag) {
	let node;
	const fn = (bypassGuard) => (node || (node = create(html, bypassGuard, flag)), flag === 1 ? document.importNode(node, true) : node.cloneNode(true));
	return fn;
}
function delegateEvents(eventNames) {
	for (const name of eventNames) if (!delegatedEvents.has(name)) {
		delegatedEvents.add(name);
		delegatedContainers.forEach((state, container) => attachDelegatedEvent(name, container, state));
	}
}
function registerDelegatedRoot(root) {
	registerDelegatedContainer(root, root);
}
function unregisterDelegatedRoot(root) {
	unregisterDelegatedContainer(root, root);
}
function registerDelegatedContainer(container, owner = container) {
	if (!container || !owner) return;
	let state = delegatedContainers.get(container);
	if (!state) delegatedContainers.set(container, state = {
		owners: /* @__PURE__ */ new Map(),
		handlers: /* @__PURE__ */ new Map()
	});
	state.owners.set(owner, (state.owners.get(owner) || 0) + 1);
	delegatedEvents.forEach((name) => attachDelegatedEvent(name, container, state));
}
function unregisterDelegatedContainer(container, owner = container) {
	const state = delegatedContainers.get(container);
	if (!state) return;
	const count = state.owners.get(owner);
	if (count > 1) state.owners.set(owner, count - 1);
	else state.owners.delete(owner);
	if (state.owners.size) return;
	state.handlers.forEach((handler, name) => {
		container.removeEventListener(name, resetDelegatedEvent, true);
		container.removeEventListener(name, handler);
	});
	delegatedContainers.delete(container);
}
function resetDelegatedEvent(e) {
	delete e[$$EVENT_OWNER];
}
function attachDelegatedEvent(name, container, state) {
	if (state.handlers.has(name)) return;
	const handler = (e) => eventHandler(e, container, state);
	state.handlers.set(name, handler);
	container.addEventListener(name, resetDelegatedEvent, true);
	container.addEventListener(name, handler);
}
const parentOf = (node) => node._$host || node.parentNode || node.host;
function findOwner(node, state) {
	let distance = 0;
	while (node) {
		if (state.owners.has(node)) return {
			owner: node,
			distance
		};
		distance++;
		node = parentOf(node);
	}
}
function setProperty(node, name, value) {
	if (isHydrating(node)) return;
	const nodeName = node.nodeName;
	if (name === "value" && nodeName === "SELECT") writeSelectValue(node, value);
	else if ((name === "value" || name === "defaultValue") && (nodeName === "INPUT" || nodeName === "TEXTAREA")) {
		if (value == null && /^(checkbox|radio)$/.test(node.type)) node.removeAttribute("value");
		else node[name] = value ?? "";
	} else node[name] = value;
}
function claimElement(node, owner) {
	return node;
}
function setAttribute(node, name, value) {
	if (isHydrating(node)) return;
	const selectMultiple = name === "multiple" && node.localName === "select";
	if (value == null || value === false) node.removeAttribute(name);
	else {
		node.setAttribute(name, value === true ? "" : value);
		if (selectMultiple && !node._$multiple) {
			const options = node.options;
			for (let i = 0; i < options.length; i++) if (options[i].defaultSelected) options[i].selected = true;
		}
	}
	if (selectMultiple) node._$multiple = true;
}
function setAttributeNS(node, namespace, name, value) {
	if (isHydrating(node)) return;
	if (value == null || value === false) node.removeAttributeNS(namespace, name.indexOf(":") > -1 ? name.split(":").pop() : name);
	else node.setAttributeNS(namespace, name, value === true ? "" : value);
}
function className(node, value, prev) {
	if (typeof value === "number") value = "" + value;
	if (typeof prev === "number") prev = "" + prev;
	if (isHydrating(node)) {
		node._$classes = value && typeof value === "object" ? classListToObject(value) : void 0;
		return;
	}
	if (value == null || value === false) {
		if (prev || node._$classes) {
			node.removeAttribute("class");
			node._$classes = void 0;
		}
		return;
	}
	if (typeof value === "string") {
		if (node._$classes) node._$classes = void 0;
		value !== prev && node.setAttribute("class", value);
		return;
	}
	let applied;
	if (typeof prev === "string") {
		applied = {};
		node.removeAttribute("class");
	} else applied = node._$classes || classListToObject(prev || {});
	value = classListToObject(value);
	const classKeys = Object.keys(value);
	const prevKeys = Object.keys(applied);
	let i, len;
	for (i = 0, len = prevKeys.length; i < len; i++) {
		const key = prevKeys[i];
		if (!key || key === "undefined" || hasOwn.call(value, key)) continue;
		node.classList.remove(key);
	}
	for (i = 0, len = classKeys.length; i < len; i++) {
		const key = classKeys[i], classValue = !!value[key];
		if (!key || key === "undefined" || applied[key] === classValue || !classValue) continue;
		node.classList.add(key);
	}
	node._$classes = value;
}
function addEvent(node, name, handler, delegate) {
	if (delegate) {
		const key = EVENT_KEY + name;
		let data;
		if (Array.isArray(handler)) {
			data = handler[1];
			node[key] = handler[0];
		} else node[key] = handler;
		node[`${key}Data`] = data;
		return;
	}
	if (Array.isArray(handler)) {
		const handlerFn = handler[0];
		const listener = (e) => handlerFn.call(node, handler[1], e);
		listener[$$EVENT_TUPLE] = handler;
		node.addEventListener(name, listener);
		return listener;
	}
	node.addEventListener(name, handler, typeof handler !== "function" && handler);
	return handler;
}
function style(node, value, prev) {
	if (isHydrating(node)) return;
	if (!value) {
		if (prev || node._$styles) {
			setAttribute(node, "style");
			node._$styles = void 0;
		}
		return;
	}
	const nodeStyle = node.style;
	if (typeof value === "string") {
		node._$styles = void 0;
		return nodeStyle.cssText = value;
	}
	if (typeof prev === "string") {
		nodeStyle.cssText = "";
		prev = void 0;
	}
	let applied = node._$styles;
	if (!applied) applied = node._$styles = prev ? { ...prev } : {};
	let v, s;
	for (s in applied) if (!hasOwn.call(value, s) || value[s] == null) {
		nodeStyle.removeProperty(s);
		delete applied[s];
	}
	for (s in value) {
		if (!hasOwn.call(value, s)) continue;
		v = value[s];
		if (v != null && v !== applied[s]) {
			nodeStyle.setProperty(s, v);
			applied[s] = v;
		}
	}
}
function readShallow(value) {
	if (value === null || typeof value !== "object") return value;
	if (Array.isArray(value)) return value.map(readShallow);
	if (value[$PROXY] !== value) return value;
	const keys = Reflect.ownKeys(value);
	const out = {};
	for (let i = 0; i < keys.length; i++) {
		const k = keys[i];
		if (typeof k === "string") out[k] = value[k];
	}
	return out;
}
function setStyleProperty(node, name, value) {
	if (isHydrating(node)) return;
	value != null ? node.style.setProperty(name, value) : node.style.removeProperty(name);
}
function spread(node, props, skipChildren, skip, name, loc) {
	const prevProps = {};
	let held = 0;
	const apply = (newProps) => {
		const r = newProps.ref;
		if (r !== prevProps.ref && (typeof r === "function" || Array.isArray(r))) ref(() => r, node);
		spreadHeld = held;
		assign(node, newProps, true, prevProps, true);
		spreadHeld = 0;
	};
	const read = (fn) => () => {
		const p = fn();
		held = heldRead();
		return p;
	};
	if (Array.isArray(props)) {
		effect(read(() => collectSources({}, props, void 0, skip)), apply);
		if (!skipChildren && !(skip !== void 0 && skip("children"))) insert(node, () => {
			for (let i = props.length - 1; i >= 0; i--) {
				const s = resolveSource(props[i]);
				if (s && entryHas(s, "children")) return entryGet(s, "children");
			}
		});
		return prevProps;
	}
	const collect = () => {
		const source = resolveSource(props);
		const newProps = {};
		const table = resolvedTable(source);
		if (table !== void 0) return collectTable(newProps, table, skip);
		if (source) {
			const view = viewOf(source);
			if (view instanceof OmitView) collectProps(newProps, view, 1, skip);
			else if (view !== void 0) collectSources(newProps, view.sources, view.kinds, skip);
			else collectProps(newProps, source, $PROXY in source ? 2 : 0, skip);
		}
		return newProps;
	};
	effect(read(collect), apply);
	if (!skipChildren && !(skip !== void 0 && skip("children"))) {
		if (typeof props !== "function" && props != null && hasStaticKeys(props)) {
			const desc = Object.getOwnPropertyDescriptor(props, "children");
			if (desc !== void 0) {
				if (desc.get === void 0) insert(node, desc.value);
				else insert(node, () => props.children);
			}
		} else insert(node, () => {
			const source = resolveSource(props);
			return source && entryHas(source, "children") ? entryGet(source, "children") : void 0;
		});
	}
	return prevProps;
}
function collectTable(out, table, skip) {
	for (const [prop, leaf] of table) {
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		const v = leaf[prop];
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
	return out;
}
function resolveSource(s) {
	return typeof s === "function" ? s() : s;
}
function entryHas(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceHas(view, 1, key) : key in s;
}
function entryGet(s, key) {
	const view = viewOf(s);
	return view instanceof OmitView ? sourceGet(view, 1, key) : s[key];
}
function collectSources(out, sources, kinds, skip) {
	const resolved = [];
	const resolvedKinds = [];
	for (let i = 0; i < sources.length; i++) pushEntry(resolved, resolvedKinds, sources[i], kinds !== void 0 ? kinds[i] : 3);
	for (let i = 0; i < resolved.length; i++) collectProps(out, resolved[i], resolvedKinds[i], skip, resolved, resolvedKinds, i + 1);
	return out;
}
function pushEntry(resolved, kinds, s, kind) {
	if (kind !== 3) {
		resolved.push(s);
		kinds.push(kind);
		return;
	}
	s = resolveSource(s);
	if (!s) return;
	const view = viewOf(s);
	if (view instanceof OmitView) {
		resolved.push(view);
		kinds.push(1);
	} else if (view !== void 0) {
		const f = view.sources, k = view.kinds;
		for (let j = 0; j < f.length; j++) pushEntry(resolved, kinds, f[j], k[j]);
	} else {
		resolved.push(s);
		kinds.push($PROXY in s ? 2 : 0);
	}
}
function collectProps(out, s, kind, skip, later, laterKinds, from) {
	const keys = sourceKeys(s, kind);
	outer: for (let i = 0; i < keys.length; i++) {
		const prop = keys[i];
		if (typeof prop !== "string" || prop === "children") continue;
		if (skip !== void 0 && skip(prop)) continue;
		if (later !== void 0) {
			for (let j = from; j < later.length; j++) if (sourceHas(later[j], laterKinds[j], prop)) continue outer;
		}
		const v = sourceGet(s, kind, prop);
		out[prop] = prop === "style" || prop === "class" ? readShallow(v) : v;
	}
}
function applyRef(r, element) {
	Array.isArray(r) ? r.flat(1e400).forEach((f) => f && f(element)) : r(element);
}
function ref(fn, element) {
	const resolved = untrack(fn);
	if (resolved === void 0) return;
	runRefCallback(() => applyRef(resolved, element));
}
const SCOPE_OPTIONS = { scope: true };
let selectInsert = null;
function insert(parent, accessor, marker, current, options) {
	const multi = marker !== void 0;
	if (multi && !current) current = [];
	if (typeof accessor !== "function") {
		accessor = normalize(accessor, current, multi, true);
		if (typeof accessor !== "function") {
			insertExpression(parent, accessor, current, marker);
			return;
		}
	}
	if (multi && current.length === 0) {
		const placeholder = document.createTextNode("");
		parent.insertBefore(placeholder, marker);
		current = [placeholder];
	}
	let ran = false;
	effect(() => {
		const value = normalize(accessor(), current, multi, true);
		const again = ran;
		ran = true;
		if (typeof value !== "function") return value;
		effect(() => normalize(value, current, multi), (inner) => {
			current = insertExpression(parent, inner, current, marker);
		}, again && !(options && options.schedule) ? {
			...options,
			schedule: true
		} : options);
		return INNER_OWNED;
	}, (value) => {
		if (value === INNER_OWNED) return;
		current = insertExpression(parent, value, current, marker);
	}, accessor.$s ? options ? {
		...options,
		scope: true
	} : SCOPE_OPTIONS : options);
}
function assign(node, props, skipChildren, prevProps = {}, skipRef = false) {
	const nodeName = node.nodeName;
	props || (props = {});
	for (const prop in prevProps) if (!(prop in props)) {
		if (prop === "children" || prevProps[prop] === null) continue;
		prevProps[prop] = assignProp(node, prop, null, prevProps[prop], skipRef, nodeName);
	}
	for (const prop in props) {
		if (prop === "children") {
			if (!skipChildren) insertExpression(node, normalize(props.children, void 0, false));
			continue;
		}
		prevProps[prop] = assignProp(node, prop, props[prop], prevProps[prop], skipRef, nodeName);
	}
}
function getNextElement(template) {
	let key = sharedConfig.hydrating && getHydrationKey(), node = isHydrating() && sharedConfig.registry.get(key);
	if (!node) {
		if (!template) throw new Error(`Hydration Mismatch. Unable to find DOM nodes for hydration key: ${key}`);
		return template(true);
	}
	if (sharedConfig.completed) sharedConfig.completed.add(node);
	sharedConfig.registry.delete(key);
	return node;
}
function runHydrationEvents() {
	if (sharedConfig.events && !sharedConfig.events.queued) {
		queueMicrotask(() => {
			const { completed, events } = sharedConfig;
			if (!events) return;
			events.queued = false;
			while (events.length) {
				const [el, e, origin] = events[0];
				if (!completed.has(el)) return;
				events.shift();
				const target = origin || e.target;
				const replay = (container, state) => (Object.defineProperty(e, "target", {
					configurable: true,
					value: target
				}), eventHandler(e, container, state));
				let matchContainer, matchState, matchDistance, matches;
				for (const [container, state] of delegatedContainers) {
					if (!state.handlers.has(e.type)) continue;
					const entry = findOwner(target, state);
					if (!entry) continue;
					if (matchContainer) {
						if (!matches) matches = [{
							container: matchContainer,
							state: matchState,
							distance: matchDistance
						}];
						matches.push({
							container,
							state,
							distance: entry.distance
						});
					} else {
						matchContainer = container;
						matchState = state;
						matchDistance = entry.distance;
					}
				}
				if (matches) {
					matches.sort((a, b) => a.distance - b.distance);
					for (let i = 0; i < matches.length; i++) replay(matches[i].container, matches[i].state);
				} else if (matchContainer) replay(matchContainer, matchState);
				delete e.target;
				flush();
			}
			if (sharedConfig.done) {
				const hy = globalThis._$HY;
				sharedConfig.events = sharedConfig.completed = null;
				if (hy) hy.events = hy.completed = null;
			}
		});
		sharedConfig.events.queued = true;
	}
}
function isHydrating(node) {
	if (!sharedConfig.hydrating) return false;
	if (sharedConfig.isClaiming && !sharedConfig.isClaiming()) return false;
	if (!node || node.isConnected) return true;
	return serverComponentClaims !== null && serverComponentClaims.claimed(node);
}
let serverComponentClaims = null;
function classListToObject(classList) {
	if (Array.isArray(classList)) {
		const result = {};
		flattenClassList(classList, result);
		classList = result;
	}
	if (classList && typeof classList === "object") {
		const result = {}, keys = Object.keys(classList);
		for (let i = 0, len = keys.length; i < len; i++) {
			const key = keys[i];
			if (!classList[key]) continue;
			const classNames = key.trim().split(/\s+/);
			for (let j = 0, nameLen = classNames.length; j < nameLen; j++) classNames[j] && (result[classNames[j]] = true);
		}
		return result;
	}
	return classList;
}
function flattenClassList(list, result) {
	for (let i = 0, len = list.length; i < len; i++) {
		const item = list[i];
		if (Array.isArray(item)) flattenClassList(item, result);
		else if (typeof item === "object" && item != null) Object.assign(result, item);
		else if (typeof item !== "boolean" && (item || item === 0)) result[item] = true;
	}
}
let spreadHeld = 0;
function assignProp(node, prop, value, prev, skipRef, nodeName) {
	if (prop === "style") return style(node, value, prev), value;
	if (prop === "class") return className(node, value, prev), value;
	if (value === prev && (spreadHeld || DOMWithState[nodeName]?.[prop] !== 1)) return prev;
	if (prop === "ref") {
		if (!skipRef && value) ref(() => value, node);
		return value;
	}
	let c;
	const hasNamespace = prop.indexOf(":") > -1;
	if (!hasNamespace && prop.startsWith("on") && (c = prop.charCodeAt(2)) > 64 && c < 91) {
		const name = prop.slice(2).toLowerCase();
		const delegate = DelegatedEvents.has(name);
		if (!delegate && prev) {
			if (Array.isArray(value) && typeof prev === "function" && prev[$$EVENT_TUPLE] === value) return prev;
			node.removeEventListener(name, prev, typeof prev !== "function" && prev);
		}
		if (delegate || value) {
			const attached = addEvent(node, name, value, delegate);
			delegate && delegateEvents([name]);
			if (!delegate) return attached;
		}
	} else if (hasNamespace && prop.slice(0, 5) === "prop:" || ChildProperties.has(prop) || DOMWithState[nodeName]?.[prop]) {
		if (hasNamespace) prop = prop.slice(5);
		else if (isHydrating(node)) return value;
		if (prop === "value" && nodeName === "SELECT") writeSelectValue(node, value);
		else if ((prop === "value" || prop === "defaultValue") && (nodeName === "INPUT" || nodeName === "TEXTAREA")) {
			if (value == null && /^(checkbox|radio)$/.test(node.type)) node.removeAttribute("value");
			else node[prop] = value ?? "";
		} else node[prop] = value;
	} else {
		const ns = hasNamespace && Namespaces[prop.split(":")[0]];
		if (ns) setAttributeNS(node, ns, prop, value);
		else setAttribute(node, prop, value);
	}
	return value;
}
function eventHandler(e, container, state) {
	const prev = e[$$EVENT_OWNER];
	let resumeNode;
	if (prev) {
		if (prev === true || prev === container || !container.contains(prev)) return;
		resumeNode = prev;
	}
	const owner = state.owners.size === 1 && state.owners.has(container) ? container : findOwner(e.target, state)?.owner;
	if (!owner) return;
	if (owner === resumeNode) return;
	e[$$EVENT_OWNER] = owner;
	let node = resumeNode || e.target;
	const key = EVENT_KEY + e.type;
	const define = (name, value) => Object.defineProperty(e, name, {
		configurable: true,
		value
	});
	const handleNode = () => {
		const handler = node[key];
		if (handler && !node.disabled) {
			define("currentTarget", node);
			const data = node[`${key}Data`];
			data !== void 0 ? handler.call(node, data, e) : typeof handler === "function" ? handler.call(node, e) : handler.handleEvent(e);
			if (e.cancelBubble) return;
		}
		node.host && typeof node.host !== "string" && !node.host._$host && node.contains(e.target) && define("target", node.host);
		return true;
	};
	const atOwner = () => node === owner || node.parentNode === owner;
	const walkUpTree = () => {
		while (node && handleNode() && !atOwner()) node = parentOf(node);
	};
	if (resumeNode) {
		if (resumeNode === e.target) node = parentOf(resumeNode);
		if (node && node !== owner) walkUpTree();
	} else if (e.composedPath) {
		const path = e.composedPath();
		if (path.length) {
			define("target", path[0]);
			for (let i = 0; i < path.length; i++) {
				node = path[i];
				if (!handleNode()) break;
				if (node._$host) {
					node = node._$host;
					walkUpTree();
					break;
				}
				if (atOwner()) break;
			}
		} else walkUpTree();
	} else walkUpTree();
	delete e.target;
	delete e.currentTarget;
}
function insertExpression(parent, value, current, marker) {
	if (value === current) return value;
	const t = typeof value;
	if (t === "string" || t === "number") {
		const tc = typeof current;
		if (tc === "string" || tc === "number") parent.firstChild.data = value;
		else if (ownsAllChildren(parent, current)) parent.textContent = value;
		else {
			removeOwnedChildren(parent, current);
			parent.insertBefore(document.createTextNode(value), parent.firstChild);
		}
	} else if (value === void 0) cleanChildren(parent, current, marker);
	else if (value.nodeType) {
		if (Array.isArray(current)) cleanChildren(parent, current, marker ?? null, value);
		else if (current != null && current.nodeType) current.parentNode === parent ? parent.replaceChild(value, current) : parent.appendChild(value);
		else if (current != null && parent.firstChild) parent.replaceChild(value, parent.firstChild);
		else parent.appendChild(value);
		if (marker || value[$$SLOT]) value[$$SLOT] = marker || parent;
	} else if (Array.isArray(value)) {
		const currentArray = Array.isArray(current);
		for (let i = 0, len = value.length; i < len; i++) {
			const item = value[i], t = typeof item;
			if (t === "string" || t === "number") {
				const prev = currentArray ? current[i] : void 0;
				if (prev && prev.nodeType === 3) {
					const last = prev._$d;
					if (last !== item && (last !== void 0 || prev.data !== "" + item)) prev.data = prev._$d = item;
					value[i] = prev;
				} else value[i] = document.createTextNode(item);
			}
		}
		if (value.length === 0) cleanChildren(parent, current, marker);
		else if (currentArray) reconcileArrays(parent, current, value, marker);
		else {
			if (current != null) cleanChildren(parent, current);
			reconcileArrays(parent, [], value);
		}
	}
	selectInsert && selectInsert(parent);
	return value;
}
function selectChange(e) {
	(e = e.currentTarget || e)._$v = null;
	e.removeEventListener("change", selectChange, true);
}
function writeSelectValue(node, value) {
	const had = node._$v && node._$v.map;
	if (value != null && value.map) had || node.addEventListener("change", selectChange, true);
	else had && node.removeEventListener("change", selectChange, true);
	const write = node._$n = (node._$n || 0) + 1;
	if (value == null) {
		node._$v = null;
		return queueMicrotask(() => node._$n === write && (node.value = value)) || (node.value = value);
	}
	node._$v = value;
	(selectInsert ||= applySelectValue)(node);
	queueMicrotask(() => selectInsert(node));
}
function applySelectValue(p) {
	p && p._$v == null && (p = p.parentNode);
	const v = p && p._$v;
	if (v == null) return;
	if (v.map) {
		const o = [...p.options];
		for (let i = 0; i < o.length; i++) o[i].selected = v.some((x) => x == o[i].value);
		v.every((x) => o.some((el) => el.value == x)) && selectChange(p);
	} else p.value = v, p.selectedIndex > -1 && p.value == v && (p._$v = null);
}
function normalize(value, current, multi, doNotUnwrap) {
	value = flatten(value, {
		skipNonRendered: true,
		doNotUnwrap
	});
	if (doNotUnwrap && typeof value === "function") return value;
	if (multi && !Array.isArray(value)) value = [value != null ? value : ""];
	return value;
}
function ownsAllChildren(parent, current) {
	if (current == null) return true;
	if (Array.isArray(current)) return current.length ? parent.firstChild === current[0] && parent.lastChild === current[current.length - 1] : parent.firstChild === null;
	if (current === "") return parent.firstChild === null;
	if (current.nodeType) return parent.firstChild === current && parent.lastChild === current;
	const first = parent.firstChild;
	return first !== null && first.nodeType === 3 && parent.lastChild === first;
}
function removeOwnedChildren(parent, current) {
	if (Array.isArray(current)) for (let i = 0; i < current.length; i++) {
		const el = current[i];
		if (el.parentNode === parent) el.remove();
	}
	else if (current.nodeType) {
		if (current.parentNode === parent) current.remove();
	} else {
		const first = parent.firstChild;
		if (first && first.nodeType === 3) first.remove();
	}
}
function cleanChildren(parent, current, marker, replacement) {
	if (marker === void 0) {
		if (ownsAllChildren(parent, current)) return parent.textContent = "";
		return removeOwnedChildren(parent, current);
	}
	if (current.length) {
		let inserted = false;
		for (let i = current.length - 1; i >= 0; i--) {
			const el = current[i];
			if (replacement !== el) {
				const tag = el[$$SLOT];
				const owns = el.parentNode === parent && (!tag || tag === (marker || parent));
				if (replacement && !inserted && !i) owns ? parent.replaceChild(replacement, el) : parent.insertBefore(replacement, marker);
				else if (owns) el.remove();
			} else inserted = true;
		}
	} else if (replacement) parent.insertBefore(replacement, marker);
	if (replacement && (marker || replacement[$$SLOT])) replacement[$$SLOT] = marker || parent;
}
function getHydrationKey() {
	return sharedConfig.getNextContextId();
}
function dynamic(source, options) {
	return dynamicCore(source, options, staticElement);
}
function staticElement(tag, props) {
	const hydrating = sharedConfig.hydrating;
	const create = () => createElement(tag, untrack(() => props.is), untrack(() => props.xmlns));
	const el = hydrating ? getNextElement(create) : create();
	spread(el, props, void 0, void 0);
	if (hydrating) runHydrationEvents();
	return el;
}
function createElement(tagName, is = void 0, xmlns = void 0) {
	return xmlns ? document.createElementNS(xmlns, tagName, { is }) : SVGElements.has(tagName) ? document.createElementNS(Namespaces.svg, tagName) : MathMLElements.has(tagName) ? document.createElementNS(Namespaces.mathml, tagName) : document.createElement(tagName, { is });
}
export { createMemo as C, onSettled as D, onCleanup as E, getOwner as O, createEffect as S, useContext as T, For as _, dynamic as a, createComponent as b, memo as c, render as d, setAttribute as f, heldRead as g, template as h, delegateEvents as i, readShallow as l, setStyleProperty as m, claimElement as n, effect as o, setProperty as p, className as r, insert as s, addEvent as t, ref as u, Match as v, createSignal as w, createContext as x, Switch as y };
