import { C as createMemo, D as onSettled, E as onCleanup, O as getOwner, S as createEffect, T as useContext, _ as For, a as dynamic, b as createComponent, c as memo, d as render, f as setAttribute, g as heldRead, h as template, i as delegateEvents, l as readShallow, m as setStyleProperty, n as claimElement, o as effect, p as setProperty, r as className, s as insert, t as addEvent, u as ref, v as Match, w as createSignal, x as createContext, y as Switch } from "./web-cb15b4d8.js";
// src/client/defaults.ts
const MIN_ZOOM = .1;
const ZOOM_STEP = 1.2;
const loadPrefs = (storageKey, defaults, defaultDebug) => {
	const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
	const defaultSidebarOpen = !isMobile;
	try {
		const raw = window.localStorage.getItem(storageKey);
		if (!raw) return {
			studioTheme: defaults,
			debug: defaultDebug,
			sidebarOpen: defaultSidebarOpen,
			globalThemeId: ""
		};
		const parsed = JSON.parse(raw);
		let sidebarOpen = defaultSidebarOpen;
		if (isMobile) sidebarOpen = false;
		else if (typeof parsed.sidebarOpen === "boolean") sidebarOpen = parsed.sidebarOpen;
		return {
			studioTheme: parsed.studioTheme === "dark" || parsed.studioTheme === "light" || parsed.studioTheme === "system" ? parsed.studioTheme : defaults,
			debug: typeof parsed.debug === "boolean" ? parsed.debug : defaultDebug,
			sidebarOpen,
			globalThemeId: typeof parsed.globalThemeId === "string" ? parsed.globalThemeId : ""
		};
	} catch {
		return {
			studioTheme: defaults,
			debug: defaultDebug,
			sidebarOpen: defaultSidebarOpen,
			globalThemeId: ""
		};
	}
};
const savePrefs = (storageKey, prefs) => {
	try {
		window.localStorage.setItem(storageKey, JSON.stringify(prefs));
	} catch {}
};
// src/client/camera.ts
const clampZoom = (zoom) => {
	return Math.min(3, Math.max(MIN_ZOOM, zoom));
};
const zoomAtPoint = (camera, nextZoomRaw, screenX, screenY) => {
	const nextZoom = clampZoom(nextZoomRaw);
	const ratio = nextZoom / camera.zoom;
	return {
		x: screenX - (screenX - camera.x) * ratio,
		y: screenY - (screenY - camera.y) * ratio,
		zoom: nextZoom
	};
};
const fitBoundsCamera = (bounds, viewportWidth, viewportHeight, padding = 48) => {
	if (viewportWidth <= 0 || viewportHeight <= 0 || bounds.width <= 0 || bounds.height <= 0) return {
		x: 0,
		y: 0,
		zoom: 1
	};
	const availW = Math.max(100, viewportWidth - padding * 2);
	const availH = Math.max(100, viewportHeight - padding * 2);
	const zoom = clampZoom(Math.min(availW / bounds.width, availH / bounds.height, 1));
	return {
		x: (viewportWidth - bounds.width * zoom) / 2 - bounds.minX * zoom,
		y: (viewportHeight - bounds.height * zoom) / 2 - bounds.minY * zoom,
		zoom
	};
};
const focusBoardCamera = (board, viewportWidth, viewportHeight, padding = 64) => {
	const availW = Math.max(100, viewportWidth - padding * 2);
	const availH = Math.max(100, viewportHeight - padding * 2);
	const zoom = clampZoom(Math.min(availW / board.width, availH / board.totalHeight, 1));
	return {
		x: (viewportWidth - board.width * zoom) / 2 - board.x * zoom,
		y: (viewportHeight - board.totalHeight * zoom) / 2 - board.y * zoom,
		zoom
	};
};
// src/client/layout.ts
const computeCanvasLayout = (sections, stressMultiplier = 1) => {
	const expandedSections = [];
	for (let copy = 0; copy < Math.max(1, stressMultiplier); copy++) for (const section of sections) if (copy === 0) expandedSections.push(section);
	else expandedSections.push({
		...section,
		id: `${section.id}__stress_${copy}`,
		title: `${section.title} (Copy ${copy + 1})`,
		boards: section.boards.map((b) => {
			return {
				...b,
				id: `${b.id}__stress_${copy}`,
				title: `${b.title} #${copy + 1}`
			};
		})
	});
	const positionedSections = [];
	const allBoards = [];
	let cursorY = 120;
	let maxRight = 120;
	for (const section of expandedSections) {
		const sectionX = 120;
		const sectionY = cursorY;
		let rowX = sectionX;
		let rowY = sectionY + 44;
		let rowMaxHeight = 0;
		let sectionMaxRight = sectionX;
		const sectionBoards = [];
		for (const board of section.boards) {
			const boardWidth = board.viewport.width;
			const boardHeight = board.viewport.height;
			const totalHeight = boardHeight + 36;
			if (rowX > sectionX && rowX + boardWidth - sectionX > 2800) {
				rowX = sectionX;
				rowY += rowMaxHeight + 56;
				rowMaxHeight = 0;
			}
			const positioned = {
				id: board.id,
				sectionId: section.id,
				title: board.title,
				viewport: board.viewport,
				defaultTheme: board.defaultTheme,
				x: rowX,
				y: rowY,
				width: boardWidth,
				height: boardHeight,
				totalHeight
			};
			sectionBoards.push(positioned);
			allBoards.push(positioned);
			rowX += boardWidth + 48;
			rowMaxHeight = Math.max(rowMaxHeight, totalHeight);
			sectionMaxRight = Math.max(sectionMaxRight, positioned.x + boardWidth);
		}
		const sectionBottom = sectionBoards.length > 0 ? rowY + rowMaxHeight : sectionY + 44;
		positionedSections.push({
			id: section.id,
			title: section.title,
			subtitle: section.subtitle,
			category: section.category,
			x: sectionX,
			y: sectionY,
			width: Math.max(320, sectionMaxRight - sectionX),
			height: sectionBottom - sectionY,
			boards: sectionBoards
		});
		maxRight = Math.max(maxRight, sectionMaxRight);
		cursorY = sectionBottom + 88;
	}
	const maxBottom = Math.max(520, cursorY - 88 + 120);
	return {
		sections: positionedSections,
		boards: allBoards,
		bounds: {
			minX: 0,
			minY: 0,
			maxX: maxRight + 120,
			maxY: maxBottom,
			width: maxRight + 120,
			height: maxBottom
		}
	};
};
// src/client/studio-store.ts
const stripStressSuffix = (boardId) => {
	return boardId.replace(/__stress_\d+$/, "");
};
const createStudioStore = (options) => {
	const { config } = options;
	const prefs = loadPrefs(config.storageKey, config.studioTheme, config.defaultDebug);
	const [sections, setSections] = createSignal(options.sections);
	const [themes, setThemes] = createSignal(options.themes);
	const [stressMultiplier, setStressMultiplierSignal] = createSignal(1);
	const [camera, setCamera] = createSignal({
		x: 80,
		y: 60,
		zoom: .85
	});
	const [interactionMode, setInteractionMode] = createSignal("pan");
	const [spaceHeld, setSpaceHeld] = createSignal(false);
	const [isPanning, setIsPanning] = createSignal(false);
	const [sidebarOpen, setSidebarOpen] = createSignal(prefs.sidebarOpen);
	const [searchQuery, setSearchQuery] = createSignal("");
	const [selectedCategory, setSelectedCategory] = createSignal("all");
	const [studioTheme, setStudioThemeSignal] = createSignal(prefs.studioTheme);
	const [systemPrefersDark, setSystemPrefersDark] = createSignal(typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);
	const [globalThemeId, setGlobalThemeIdSignal] = createSignal(prefs.globalThemeId);
	const [boardThemes, setBoardThemes] = createSignal({});
	const [mountedBoards, setMountedBoards] = createSignal({});
	const [debugOpen, setDebugOpen] = createSignal(prefs.debug);
	const [fps, setFps] = createSignal(0);
	let viewportEl;
	let searchInputEl;
	let observer = null;
	let rafId = 0;
	let dragStartX = 0;
	let dragStartY = 0;
	let dragCameraX = 0;
	let dragCameraY = 0;
	let activePointerId = null;
	const layout = createMemo(() => {
		return computeCanvasLayout(sections(), stressMultiplier());
	});
	const resolvedStudioTheme = createMemo(() => {
		const t = studioTheme();
		if (t === "system") return systemPrefersDark() ? "dark" : "light";
		return t;
	});
	const isPanModeActive = createMemo(() => {
		return interactionMode() === "pan" || spaceHeld() || isPanning();
	});
	const zoomPercent = createMemo(() => {
		return `${Math.round(camera().zoom * 100)}%`;
	});
	const canvasTransform = createMemo(() => {
		const c = camera();
		return `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.zoom})`;
	});
	const categories = createMemo(() => {
		const seen = /* @__PURE__ */ new Set();
		for (const s of sections()) if (s.category) seen.add(s.category);
		return ["all", ...Array.from(seen)];
	});
	const filteredSections = createMemo(() => {
		const query = searchQuery().trim().toLowerCase();
		const cat = selectedCategory();
		return layout().sections.filter((sec) => {
			return cat === "all" || sec.category === cat;
		}).map((sec) => {
			if (!query) return sec;
			const matchingBoards = sec.boards.filter((b) => {
				return b.title.toLowerCase().includes(query) || b.id.toLowerCase().includes(query) || sec.title.toLowerCase().includes(query);
			});
			return {
				...sec,
				boards: matchingBoards
			};
		}).filter((sec) => {
			return sec.boards.length > 0;
		});
	});
	const mountedCount = createMemo(() => {
		const map = mountedBoards();
		let count = 0;
		for (const key of Object.keys(map)) if (map[key]) count += 1;
		return count;
	});
	const totalBoardCount = createMemo(() => {
		return layout().boards.length;
	});
	const persistPrefs = () => {
		savePrefs(config.storageKey, {
			studioTheme: studioTheme(),
			debug: debugOpen(),
			sidebarOpen: sidebarOpen(),
			globalThemeId: globalThemeId()
		});
	};
	const observeBoardSlots = () => {
		if (!observer || !viewportEl) return;
		observer.disconnect();
		const slots = viewportEl.querySelectorAll(".ta-board-slot");
		for (const slot of slots) observer.observe(slot);
	};
	const getEffectiveThemeId = (boardId, defaultTheme) => {
		return boardThemes()[boardId] || globalThemeId() || defaultTheme || "";
	};
	const frameSrc = (board) => {
		const realId = stripStressSuffix(board.id);
		const themeId = getEffectiveThemeId(board.id, board.defaultTheme);
		const params = new URLSearchParams({ board: realId });
		if (themeId) params.set("theme", themeId);
		return `${config.frameRoute}?${params.toString()}`;
	};
	const postThemeToFrame = (boardId, themeId) => {
		document.querySelector(`iframe[data-frame-board-id="${CSS.escape(boardId)}"]`)?.contentWindow?.postMessage({
			type: "tiny-artboard:set-theme",
			themeId
		}, window.location.origin);
	};
	const broadcastThemesToFrames = () => {
		const mounted = mountedBoards();
		for (const board of layout().boards) if (mounted[board.id]) postThemeToFrame(board.id, getEffectiveThemeId(board.id, board.defaultTheme));
	};
	const setGlobalTheme = (themeId) => {
		setGlobalThemeIdSignal(themeId);
		persistPrefs();
		broadcastThemesToFrames();
	};
	const setBoardTheme = (boardId, themeId) => {
		setBoardThemes((prev) => {
			const next = { ...prev };
			if (!themeId) delete next[boardId];
			else next[boardId] = themeId;
			return next;
		});
		const board = layout().boards.find((b) => {
			return b.id === boardId;
		});
		postThemeToFrame(boardId, getEffectiveThemeId(boardId, board?.defaultTheme));
	};
	const toggleSidebar = () => {
		setSidebarOpen((v) => {
			return !v;
		});
		persistPrefs();
	};
	const cycleStudioTheme = () => {
		const order = [
			"dark",
			"light",
			"system"
		];
		const idx = order.indexOf(studioTheme());
		setStudioThemeSignal(order[(idx + 1) % order.length]);
		persistPrefs();
	};
	const fitAll = () => {
		if (!viewportEl) return;
		const rect = viewportEl.getBoundingClientRect();
		setCamera(fitBoundsCamera(layout().bounds, rect.width, rect.height));
	};
	const focusBoard = (boardId) => {
		const board = layout().boards.find((b) => {
			return b.id === boardId;
		});
		if (!board || !viewportEl) return;
		const rect = viewportEl.getBoundingClientRect();
		setCamera(focusBoardCamera(board, rect.width, rect.height));
	};
	const setZoom = (nextZoom) => {
		if (!viewportEl) {
			setCamera((c) => {
				return {
					...c,
					zoom: clampZoom(nextZoom)
				};
			});
			return;
		}
		const rect = viewportEl.getBoundingClientRect();
		setCamera((c) => {
			return zoomAtPoint(c, nextZoom, rect.width / 2, rect.height / 2);
		});
	};
	const zoomIn = () => {
		setZoom(camera().zoom * ZOOM_STEP);
	};
	const zoomOut = () => {
		setZoom(camera().zoom / ZOOM_STEP);
	};
	const toggleDebug = () => {
		setDebugOpen((v) => {
			return !v;
		});
		persistPrefs();
	};
	const setStressMultiplier = (multiplier) => {
		setMountedBoards({});
		setStressMultiplierSignal(multiplier);
	};
	const onWheel = (e) => {
		if (!viewportEl) return;
		if (e.ctrlKey || e.metaKey) {
			e.preventDefault();
			const rect = viewportEl.getBoundingClientRect();
			const pointerX = e.clientX - rect.left;
			const pointerY = e.clientY - rect.top;
			const factor = Math.exp(-e.deltaY * .0025);
			setCamera((c) => {
				return zoomAtPoint(c, c.zoom * factor, pointerX, pointerY);
			});
			return;
		}
		e.preventDefault();
		setCamera((c) => {
			return {
				...c,
				x: c.x - e.deltaX,
				y: c.y - e.deltaY
			};
		});
	};
	const onPointerDown = (e) => {
		if (e.target?.closest(".ta-debug-hud, button, select, input, a")) return;
		const isMiddle = e.button === 1;
		const isPrimaryInPan = e.button === 0 && (interactionMode() === "pan" || spaceHeld());
		if (!isMiddle && !isPrimaryInPan) return;
		e.preventDefault();
		activePointerId = e.pointerId;
		setIsPanning(true);
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		const c = camera();
		dragCameraX = c.x;
		dragCameraY = c.y;
		viewportEl?.setPointerCapture?.(e.pointerId);
	};
	const onPointerMove = (e) => {
		if (!isPanning() || e.pointerId !== activePointerId) return;
		setCamera((c) => {
			return {
				...c,
				x: dragCameraX + (e.clientX - dragStartX),
				y: dragCameraY + (e.clientY - dragStartY)
			};
		});
	};
	const onPointerUp = (e) => {
		if (e.pointerId !== activePointerId) return;
		setIsPanning(false);
		activePointerId = null;
		if (viewportEl?.hasPointerCapture?.(e.pointerId)) viewportEl.releasePointerCapture(e.pointerId);
	};
	onSettled(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		setSystemPrefersDark(media.matches);
		const onMediaChange = () => {
			setSystemPrefersDark(media.matches);
		};
		media.addEventListener("change", onMediaChange);
		observer = new IntersectionObserver((entries) => {
			setMountedBoards((prev) => {
				const next = { ...prev };
				for (const entry of entries) {
					const id = entry.target.dataset.boardId;
					if (id) next[id] = entry.isIntersecting;
				}
				return next;
			});
		}, {
			root: viewportEl ?? null,
			rootMargin: "240px",
			threshold: 0
		});
		const onKeyDown = (e) => {
			const target = e.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
				if (e.key === "Escape") target.blur();
				return;
			}
			if (e.code === "Space" && !e.repeat) {
				e.preventDefault();
				setSpaceHeld(true);
				return;
			}
			if (e.key === "h" || e.key === "H") setInteractionMode("pan");
			else if (e.key === "v" || e.key === "V") setInteractionMode("interact");
			else if (e.key === "f" || e.key === "F" || e.key === "0") fitAll();
			else if (e.key === "1") setZoom(1);
			else if (e.key === "d" || e.key === "D") toggleDebug();
			else if (e.key === "/" || (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				if (!sidebarOpen()) {
					setSidebarOpen(true);
					persistPrefs();
				}
				queueMicrotask(() => {
					return searchInputEl?.focus();
				});
			} else if (e.key === "=" || e.key === "+") zoomIn();
			else if (e.key === "-") zoomOut();
		};
		const onKeyUp = (e) => {
			if (e.code === "Space") setSpaceHeld(false);
		};
		const onEntryUpdated = (event) => {
			const detail = event.detail;
			if (!detail) return;
			setSections(detail.sections);
			setThemes(detail.themes);
		};
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("tiny-artboard:entry-updated", onEntryUpdated);
		fitAll();
		observeBoardSlots();
		onCleanup(() => {
			observer?.disconnect();
			observer = null;
			if (rafId) cancelAnimationFrame(rafId);
			media.removeEventListener("change", onMediaChange);
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("tiny-artboard:entry-updated", onEntryUpdated);
		});
	});
	createEffect(() => {
		return layout();
	}, () => {
		queueMicrotask(() => {
			return observeBoardSlots();
		});
	});
	createEffect(() => {
		return debugOpen();
	}, (isOpen) => {
		if (!isOpen) {
			if (rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
			return;
		}
		let frames = 0;
		let lastTime = performance.now();
		const tick = (now) => {
			if (!debugOpen()) return;
			frames += 1;
			if (now - lastTime >= 500) {
				setFps(Math.round(frames * 1e3 / (now - lastTime)));
				frames = 0;
				lastTime = now;
			}
			rafId = requestAnimationFrame(tick);
		};
		rafId = requestAnimationFrame(tick);
		onCleanup(() => {
			if (rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
		});
	});
	return {
		config,
		themes,
		layout,
		camera,
		interactionMode,
		setInteractionMode,
		isPanning,
		isPanModeActive,
		sidebarOpen,
		toggleSidebar,
		searchQuery,
		setSearchQuery,
		selectedCategory,
		setSelectedCategory,
		studioTheme,
		resolvedStudioTheme,
		cycleStudioTheme,
		globalThemeId,
		setGlobalTheme,
		boardThemes,
		setBoardTheme,
		mountedBoards,
		mountedCount,
		totalBoardCount,
		debugOpen,
		toggleDebug,
		fps,
		stressMultiplier,
		setStressMultiplier,
		zoomPercent,
		canvasTransform,
		categories,
		filteredSections,
		frameSrc,
		fitAll,
		focusBoard,
		setZoom,
		zoomIn,
		zoomOut,
		onWheel,
		onPointerDown,
		onPointerMove,
		onPointerUp,
		setViewportEl: (el) => {
			viewportEl = el;
		},
		setSearchInputEl: (el) => {
			searchInputEl = el;
		}
	};
};
// src/client/StudioContext.tsx
const StudioContext = createContext();
const useStudio = () => {
	const store = useContext(StudioContext);
	if (!store) throw new Error("useStudio must be used inside StudioContext.Provider");
	return store;
};
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/bug.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Bug = [
	["path", { d: "M12 20v-9" }],
	["path", { d: "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" }],
	["path", { d: "M14.12 3.88 16 2" }],
	["path", { d: "M21 21a4 4 0 0 0-3.81-4" }],
	["path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }],
	["path", { d: "M22 13h-4" }],
	["path", { d: "M3 21a4 4 0 0 1 3.81-4" }],
	["path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }],
	["path", { d: "M6 13H2" }],
	["path", { d: "m8 2 1.88 1.88" }],
	["path", { d: "M9 7.13V6a3 3 0 1 1 6 0v1.13" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/chevron-down.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ChevronDown = [["path", { d: "m6 9 6 6 6-6" }]];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/hand.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Hand = [
	["path", { d: "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
	["path", { d: "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
	["path", { d: "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" }],
	["path", { d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/layers.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Layers = [
	["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
	["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
	["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/maximize-2.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Maximize2 = [
	["path", { d: "M15 3h6v6" }],
	["path", { d: "m21 3-7 7" }],
	["path", { d: "m3 21 7-7" }],
	["path", { d: "M9 21H3v-6" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/monitor.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Monitor = [
	["rect", {
		width: "20",
		height: "14",
		x: "2",
		y: "3",
		rx: "2"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "21",
		y2: "21"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "17",
		y2: "21"
	}]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/moon.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Moon = [["path", { d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" }]];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/mouse-pointer-2.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const MousePointer2 = [["path", { d: "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z" }]];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/panel-left-close.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const PanelLeftClose = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "m16 15-3-3 3-3" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/panel-left-open.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const PanelLeftOpen = [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2"
	}],
	["path", { d: "M9 3v18" }],
	["path", { d: "m14 9 3 3-3 3" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/sun.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Sun = [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4"
	}],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "m17.66 17.66 1.41 1.41" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "m6.34 17.66-1.41 1.41" }],
	["path", { d: "m19.07 4.93-1.41 1.41" }]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/zoom-in.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ZoomIn = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65"
	}],
	["line", {
		x1: "11",
		x2: "11",
		y1: "8",
		y2: "14"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11"
	}]
];
// node_modules/.pnpm/lucide@1.93.0/node_modules/lucide/dist/esm/icons/zoom-out.mjs
/**
* @license lucide v1.93.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ZoomOut = [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11"
	}]
];
// src/client/components/icons.tsx
var _tmpl$$6 = /* @__PURE__ */ template(`<svg viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true>`);
function renderLucide(icon, props) {
	var _el$ = _tmpl$$6();
	insert(_el$, createComponent(For, {
		each: icon,
		children: ([tag, attrs]) => {
			const Tag = dynamic(() => {
				return tag;
			});
			return createComponent(Tag, attrs);
		}
	}));
	effect(() => {
		return {
			e: props.size ?? 15,
			t: props.size ?? 15,
			a: readShallow(props.class)
		};
	}, ({ e, t, a }, _p$) => {
		e !== _p$?.e && setAttribute(_el$, "width", e);
		t !== _p$?.t && setAttribute(_el$, "height", t);
		className(_el$, a, _p$?.a);
	});
	return _el$;
}
function IconPanelLeftOpen(props) {
	return renderLucide(PanelLeftOpen, props);
}
function IconPanelLeftClose(props) {
	return renderLucide(PanelLeftClose, props);
}
function IconHand(props) {
	return renderLucide(Hand, props);
}
function IconMousePointer(props) {
	return renderLucide(MousePointer2, props);
}
function IconSun(props) {
	return renderLucide(Sun, props);
}
function IconMoon(props) {
	return renderLucide(Moon, props);
}
function IconMonitor(props) {
	return renderLucide(Monitor, props);
}
function IconZoomIn(props) {
	return renderLucide(ZoomIn, props);
}
function IconZoomOut(props) {
	return renderLucide(ZoomOut, props);
}
function IconMaximize(props) {
	return renderLucide(Maximize2, props);
}
function IconLayers(props) {
	return renderLucide(Layers, props);
}
function IconBug(props) {
	return renderLucide(Bug, props);
}
function IconChevronDown(props) {
	return renderLucide(ChevronDown, props);
}
// src/client/components/BoardSlot.tsx
var _tmpl$$5 = /* @__PURE__ */ template(`<div class=ta-board-slot><div class=ta-board-header><div class=ta-board-header-left><span class=ta-board-title></span><span class=ta-board-dims></span></div></div><div class=ta-board-surface>`);
var _tmpl$2$4 = /* @__PURE__ */ template(`<span class=ta-select-box><select class=ta-board-theme-select aria-label="Board theme"><option value>Inherit`);
var _tmpl$3$3 = /* @__PURE__ */ template(`<option>`);
var _tmpl$4$2 = /* @__PURE__ */ template(`<iframe class=ta-board-iframe>`);
var _tmpl$5$2 = /* @__PURE__ */ template(`<div class=ta-board-placeholder>Virtualizing…`);
function BoardSlot(props) {
	const studio = useStudio();
	const isMounted = () => {
		return Boolean(studio.mountedBoards()[props.board.id]);
	};
	const dimsLabel = () => {
		const vp = props.board.viewport;
		return vp.label ? `${vp.label} · ${vp.width}×${vp.height}` : `${vp.width}×${vp.height}`;
	};
	var _el$ = _tmpl$$5();
	var _el$2 = _el$.firstChild;
	var _el$4 = _el$2.firstChild.firstChild;
	var _el$5 = _el$4.nextSibling;
	var _el$6 = _el$2.nextSibling;
	insert(_el$4, () => {
		return props.board.title;
	});
	insert(_el$5, dimsLabel);
	insert(_el$2, (() => {
		var _c$ = memo(() => {
			return studio.themes().length > 0;
		});
		return () => {
			return _c$() ? (() => {
				var _el$7 = _tmpl$2$4();
				var _el$8 = _el$7.firstChild;
				_el$8.addEventListener("change", (e) => {
					return studio.setBoardTheme(props.board.id, e.currentTarget.value);
				});
				insert(_el$8, createComponent(For, {
					get each() {
						return studio.themes();
					},
					children: (theme) => {
						var _el$10 = _tmpl$3$3();
						insert(_el$10, () => {
							return theme.label;
						});
						effect(() => theme.id, (_v$) => {
							_el$10.value = _v$;
						});
						return _el$10;
					}
				}), null);
				insert(_el$7, createComponent(IconChevronDown, {
					size: 11,
					class: "ta-select-chevron"
				}), null);
				effect(() => studio.boardThemes()[props.board.id] ?? "", (_v$) => {
					setProperty(_el$8, "value", _v$);
				});
				return _el$7;
			})() : void 0;
		};
	})(), null);
	insert(_el$6, (() => {
		var _c$2 = memo(() => {
			return !!isMounted();
		});
		return () => {
			return _c$2() ? (() => {
				var _el$11 = _tmpl$4$2();
				effect(() => {
					return {
						e: props.board.id,
						t: studio.frameSrc(props.board),
						a: props.board.title
					};
				}, ({ e, t, a }, _p$) => {
					e !== _p$?.e && setAttribute(_el$11, "data-frame-board-id", e);
					t !== _p$?.t && setAttribute(_el$11, "src", t);
					a !== _p$?.a && setAttribute(_el$11, "title", a);
				});
				return _el$11;
			})() : _tmpl$5$2();
		};
	})());
	effect(() => {
		return {
			e: props.board.id,
			t: `${props.board.x}px`,
			a: `${props.board.y}px`,
			o: `${props.board.width}px`,
			i: `${props.board.totalHeight}px`,
			n: `${props.board.width}px`,
			s: `${props.board.height}px`
		};
	}, ({ e, t, a, o, i, n, s }, _p$) => {
		e !== _p$?.e && setAttribute(_el$, "data-board-id", e);
		t !== _p$?.t && setStyleProperty(_el$, "left", t);
		a !== _p$?.a && setStyleProperty(_el$, "top", a);
		o !== _p$?.o && setStyleProperty(_el$, "width", o);
		i !== _p$?.i && setStyleProperty(_el$, "height", i);
		n !== _p$?.n && setStyleProperty(_el$6, "width", n);
		s !== _p$?.s && setStyleProperty(_el$6, "height", s);
	});
	return _el$;
}
// src/client/components/DebugHud.tsx
var _tmpl$$4 = /* @__PURE__ */ template(`<div class=ta-debug-hud><div class=ta-debug-row><span>FPS</span><strong></strong></div><div class=ta-debug-row><span>Mounted</span><strong> / <!></strong></div><div class=ta-debug-row><span>Mode</span><strong></strong></div><div class=ta-debug-stress><span>Stress</span><div class=ta-debug-stress-btns>`);
var _tmpl$2$3 = /* @__PURE__ */ template(`<button type=button class=ta-mini-btn>x`);
function DebugHud() {
	const studio = useStudio();
	return memo(() => {
		return memo(() => {
			return !!studio.debugOpen();
		})() ? (() => {
			var _el$ = _tmpl$$4();
			var _el$2 = _el$.firstChild;
			var _el$4 = _el$2.firstChild.nextSibling;
			var _el$5 = _el$2.nextSibling;
			var _el$7 = _el$5.firstChild.nextSibling;
			var _el$8 = _el$7.firstChild;
			var _el$9 = _el$8.nextSibling;
			var _el$10 = _el$5.nextSibling;
			var _el$12 = _el$10.firstChild.nextSibling;
			var _el$15 = _el$10.nextSibling.firstChild.nextSibling;
			insert(_el$4, () => {
				return studio.fps();
			});
			insert(_el$7, () => {
				return studio.mountedCount();
			}, _el$8);
			insert(_el$7, () => {
				return studio.totalBoardCount();
			}, _el$9);
			insert(_el$12, () => {
				return studio.interactionMode();
			});
			insert(_el$15, createComponent(For, {
				each: [
					1,
					2,
					4
				],
				children: (mult) => {
					var _el$16 = _tmpl$2$3();
					var _el$17 = _el$16.firstChild;
					_el$16._$$click = () => {
						studio.setStressMultiplier(mult);
					};
					insert(_el$16, mult, _el$17);
					effect(() => !!(studio.stressMultiplier() === mult), (_v$) => {
						_el$16.classList.toggle("ta-mini-btn-active", _v$);
					});
					return _el$16;
				}
			}));
			return _el$;
		})() : void 0;
	});
}
delegateEvents(["click"]);
// src/client/components/CanvasViewport.tsx
var _tmpl$$3 = /* @__PURE__ */ template(`<div class=ta-viewport><div class=ta-canvas><!><!>`);
var _tmpl$2$2 = /* @__PURE__ */ template(`<div class=ta-section-label><span class=ta-section-title>`);
var _tmpl$3$2 = /* @__PURE__ */ template(`<span class=ta-section-sub>`);
function CanvasViewport() {
	const studio = useStudio();
	var _el$ = _tmpl$$3();
	var _el$2 = _el$.firstChild;
	var _el$3 = _el$2.firstChild;
	var _el$4 = _el$3.nextSibling;
	addEvent(_el$, "pointercancel", studio.onPointerUp);
	addEvent(_el$, "pointerup", studio.onPointerUp, true);
	addEvent(_el$, "pointermove", studio.onPointerMove, true);
	addEvent(_el$, "pointerdown", studio.onPointerDown, true);
	addEvent(_el$, "wheel", studio.onWheel);
	var _ref$ = studio.setViewportEl;
	typeof _ref$ === "function" || Array.isArray(_ref$) ? ref(() => {
		return _ref$;
	}, _el$) : studio.setViewportEl = _el$;
	insert(_el$2, createComponent(For, {
		get each() {
			return studio.layout().sections;
		},
		children: (sec) => {
			var _el$5 = _tmpl$2$2();
			var _el$6 = _el$5.firstChild;
			insert(_el$6, () => {
				return sec.title;
			});
			insert(_el$5, (() => {
				var _c$ = memo(() => {
					return !!sec.subtitle;
				});
				return () => {
					return _c$() ? (() => {
						var _el$7 = _tmpl$3$2();
						insert(_el$7, () => {
							return sec.subtitle;
						});
						return _el$7;
					})() : void 0;
				};
			})(), null);
			effect(() => {
				return {
					e: `${sec.x}px`,
					t: `${sec.y}px`
				};
			}, ({ e, t }, _p$) => {
				e !== _p$?.e && setStyleProperty(_el$5, "left", e);
				t !== _p$?.t && setStyleProperty(_el$5, "top", t);
			});
			return _el$5;
		}
	}), _el$3);
	insert(_el$2, createComponent(For, {
		get each() {
			return studio.layout().boards;
		},
		children: (board) => {
			return createComponent(BoardSlot, { board });
		}
	}), _el$4);
	insert(_el$, createComponent(DebugHud, {}), null);
	effect(() => {
		return {
			e: !!studio.isPanModeActive(),
			t: !!studio.isPanning(),
			a: studio.canvasTransform()
		};
	}, ({ e, t, a }, _p$) => {
		e !== _p$?.e && _el$.classList.toggle("ta-mode-pan", e);
		t !== _p$?.t && _el$.classList.toggle("ta-is-panning", t);
		a !== _p$?.a && setStyleProperty(_el$2, "transform", a);
	});
	return _el$;
}
delegateEvents([
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/client/components/StudioSidebar.tsx
var _tmpl$$2 = /* @__PURE__ */ template(`<div class=ta-sidebar-backdrop>`);
var _tmpl$2$1 = /* @__PURE__ */ template(`<aside class=ta-sidebar><div class=ta-sidebar-header><div class=ta-brand><span class=ta-brand-icon></span><span class=ta-brand-name></span></div><button type=button class=ta-icon-btn title="Collapse sidebar"aria-label="Collapse sidebar"></button></div><div class=ta-sidebar-search><input type=search class=ta-input></div><nav class=ta-sidebar-tree><!><!></nav><div class=ta-sidebar-footer><a class=ta-back-link>← Back to Live App</a><button type=button class=ta-icon-btn title="Toggle Debug HUD (D)"aria-label="Toggle Debug HUD">`);
var _tmpl$3$1 = /* @__PURE__ */ template(`<div class=ta-category-pills>`);
var _tmpl$4$1 = /* @__PURE__ */ template(`<button type=button class=ta-pill>`);
var _tmpl$5$1 = /* @__PURE__ */ template(`<div class=ta-tree-section><div class=ta-tree-section-title></div><ul class=ta-tree-list>`);
var _tmpl$6 = /* @__PURE__ */ template(`<li><button type=button class=ta-tree-item><span class=ta-tree-item-title></span><span class=ta-tree-item-size>×<!>`);
var _tmpl$7 = /* @__PURE__ */ template(`<div class=ta-empty-state>No matching artboards`);
function StudioSidebar() {
	const studio = useStudio();
	const handleFocusBoard = (boardId) => {
		studio.focusBoard(boardId);
		if (typeof window !== "undefined" && window.innerWidth < 768 && studio.sidebarOpen()) studio.toggleSidebar();
	};
	return memo(() => {
		return memo(() => {
			return !!studio.sidebarOpen();
		})() ? [(() => {
			var _el$ = _tmpl$$2();
			addEvent(_el$, "click", studio.toggleSidebar, true);
			return _el$;
		})(), (() => {
			var _el$2 = _tmpl$2$1();
			var _el$3 = _el$2.firstChild;
			var _el$4 = _el$3.firstChild;
			var _el$5 = _el$4.firstChild;
			var _el$6 = _el$5.nextSibling;
			var _el$7 = _el$4.nextSibling;
			var _el$8 = _el$3.nextSibling;
			var _el$9 = _el$8.firstChild;
			var _el$10 = _el$8.nextSibling;
			var _el$11 = _el$10.firstChild;
			var _el$12 = _el$11.nextSibling;
			var _el$14 = _el$10.nextSibling.firstChild;
			var _el$15 = _el$14.nextSibling;
			var _o$ = getOwner();
			insert(_el$5, createComponent(IconLayers, { size: 15 }));
			insert(_el$6, () => {
				return studio.config.title;
			});
			addEvent(_el$7, "click", studio.toggleSidebar, true);
			insert(_el$7, createComponent(IconPanelLeftClose, { size: 15 }));
			_el$9._$$input = (e) => {
				return studio.setSearchQuery(e.currentTarget.value);
			};
			var _ref$ = studio.setSearchInputEl;
			typeof _ref$ === "function" || Array.isArray(_ref$) ? ref(() => {
				return _ref$;
			}, _el$9) : studio.setSearchInputEl = _el$9;
			insert(_el$2, (() => {
				var _c$ = memo(() => {
					return studio.categories().length > 2;
				});
				return () => {
					return _c$() ? (() => {
						var _el$16 = _tmpl$3$1();
						insert(_el$16, createComponent(For, {
							get each() {
								return studio.categories();
							},
							children: (cat) => {
								var _el$17 = _tmpl$4$1();
								_el$17._$$click = () => {
									studio.setSelectedCategory(cat);
								};
								insert(_el$17, cat);
								effect(() => !!(studio.selectedCategory() === cat), (_v$) => {
									_el$17.classList.toggle("ta-pill-active", _v$);
								});
								return _el$17;
							}
						}));
						return _el$16;
					})() : void 0;
				};
			})(), _el$10);
			insert(_el$10, createComponent(For, {
				get each() {
					return studio.filteredSections();
				},
				children: (sec) => {
					var _el$18 = _tmpl$5$1();
					var _el$19 = _el$18.firstChild;
					var _el$20 = _el$19.nextSibling;
					insert(_el$19, () => {
						return sec.title;
					});
					insert(_el$20, createComponent(For, {
						get each() {
							return sec.boards;
						},
						children: (board) => {
							var _el$21 = _tmpl$6();
							var _el$22 = _el$21.firstChild;
							var _el$23 = _el$22.firstChild;
							var _el$24 = _el$23.nextSibling;
							var _el$25 = _el$24.firstChild;
							var _el$26 = _el$25.nextSibling;
							_el$22._$$click = () => {
								handleFocusBoard(board.id);
							};
							insert(_el$23, () => {
								return board.title;
							});
							insert(_el$24, () => {
								return board.viewport.width;
							}, _el$25);
							insert(_el$24, () => {
								return board.viewport.height;
							}, _el$26);
							return _el$21;
						}
					}));
					return _el$18;
				}
			}), _el$11);
			insert(_el$10, (() => {
				var _c$2 = memo(() => {
					return studio.filteredSections().length === 0;
				});
				return () => {
					return _c$2() ? _tmpl$7() : void 0;
				};
			})(), _el$12);
			addEvent(_el$15, "click", studio.toggleDebug, true);
			insert(_el$15, createComponent(IconBug, { size: 14 }));
			effect(() => {
				return {
					e: `Search ${studio.totalBoardCount()} boards... (/)`,
					t: studio.searchQuery(),
					a: studio.config.appUrl,
					o: !!studio.debugOpen(),
					i: heldRead()
				};
			}, ({ e, t, a, o, i }, _p$) => {
				e !== _p$?.e && setAttribute(_el$9, "placeholder", e);
				(t !== _p$?.t || !i) && (_el$9.value = t ?? "");
				a !== _p$?.a && setAttribute(_el$14, "href", a);
				o !== _p$?.o && _el$15.classList.toggle("ta-icon-btn-active", o);
				claimElement(_el$14, _o$);
			});
			return _el$2;
		})()] : void 0;
	});
}
delegateEvents(["click", "input"]);
// src/client/components/StudioTopbar.tsx
var _tmpl$$1 = /* @__PURE__ */ template(`<div class=ta-topbar><div class=ta-topbar-left><div class=ta-pill-group role=group aria-label="Canvas mode"><button type=button class=ta-tool-btn title="Interact with UI components (V)"aria-label=Interact>Interact</button><button type=button class=ta-tool-btn title="Pan Canvas (H or hold Space)"aria-label=Pan>Pan</button></div></div><div class="ta-pill-group ta-topbar-right"><button type=button class=ta-icon-btn title="Toggle Debug &amp; Performance Tools (D)"aria-label="Toggle debug tools"></button><button type=button class=ta-icon-btn aria-label="Toggle studio theme"></button><div class=ta-divider></div><button type=button class=ta-icon-btn title="Zoom out (-)"aria-label="Zoom Out"></button><button type=button class=ta-zoom-val title="Reset to 100% (1)"></button><button type=button class=ta-icon-btn title="Zoom in (+)"aria-label="Zoom In"></button><button type=button class=ta-icon-btn title="Fit all boards (F)"aria-label="Fit All">`);
var _tmpl$2 = /* @__PURE__ */ template(`<button type=button class="ta-pill-group ta-icon-pad"title="Open sidebar"aria-label="Open Sidebar">`);
var _tmpl$3 = /* @__PURE__ */ template(`<span class=ta-select-box><select class=ta-select aria-label="Global app theme"><option value>Board Default`);
var _tmpl$4 = /* @__PURE__ */ template(`<div class=ta-divider>`);
var _tmpl$5 = /* @__PURE__ */ template(`<option>`);
function StudioTopbar() {
	const studio = useStudio();
	var _el$ = _tmpl$$1();
	var _el$2 = _el$.firstChild;
	var _el$3 = _el$2.firstChild;
	var _el$4 = _el$3.firstChild;
	var _el$5 = _el$4.firstChild;
	var _el$6 = _el$4.nextSibling;
	var _el$7 = _el$6.firstChild;
	var _el$8 = _el$2.nextSibling;
	var _el$9 = _el$8.firstChild;
	var _el$10 = _el$9.nextSibling;
	var _el$12 = _el$10.nextSibling.nextSibling;
	var _el$13 = _el$12.nextSibling;
	var _el$14 = _el$13.nextSibling;
	var _el$15 = _el$14.nextSibling;
	insert(_el$2, (() => {
		var _c$ = memo(() => {
			return !studio.sidebarOpen();
		});
		return () => {
			return _c$() ? (() => {
				var _el$16 = _tmpl$2();
				addEvent(_el$16, "click", studio.toggleSidebar, true);
				insert(_el$16, createComponent(IconPanelLeftOpen, { size: 16 }));
				return _el$16;
			})() : void 0;
		};
	})(), _el$3);
	_el$4._$$click = () => {
		return studio.setInteractionMode("interact");
	};
	insert(_el$4, createComponent(IconMousePointer, { size: 14 }), _el$5);
	_el$6._$$click = () => {
		return studio.setInteractionMode("pan");
	};
	insert(_el$6, createComponent(IconHand, { size: 14 }), _el$7);
	insert(_el$8, (() => {
		var _c$2 = memo(() => {
			return studio.themes().length > 0;
		});
		return () => {
			return _c$2() ? [(() => {
				var _el$17 = _tmpl$3();
				var _el$18 = _el$17.firstChild;
				_el$18.addEventListener("change", (e) => {
					return studio.setGlobalTheme(e.currentTarget.value);
				});
				insert(_el$18, createComponent(For, {
					get each() {
						return studio.themes();
					},
					children: (theme) => {
						var _el$21 = _tmpl$5();
						insert(_el$21, () => {
							return theme.label;
						});
						effect(() => theme.id, (_v$) => {
							_el$21.value = _v$;
						});
						return _el$21;
					}
				}), null);
				insert(_el$17, createComponent(IconChevronDown, {
					size: 13,
					class: "ta-select-chevron"
				}), null);
				effect(() => studio.globalThemeId(), (_v$) => {
					setProperty(_el$18, "value", _v$);
				});
				return _el$17;
			})(), _tmpl$4()] : void 0;
		};
	})(), _el$9);
	addEvent(_el$9, "click", studio.toggleDebug, true);
	insert(_el$9, createComponent(IconBug, { size: 14 }));
	addEvent(_el$10, "click", studio.cycleStudioTheme, true);
	insert(_el$10, createComponent(Switch, {
		get fallback() {
			return createComponent(IconMonitor, { size: 14 });
		},
		get children() {
			return [createComponent(Match, {
				get when() {
					return studio.studioTheme() === "dark";
				},
				get children() {
					return createComponent(IconMoon, {
						size: 14,
						class: "ta-icon-moon"
					});
				}
			}), createComponent(Match, {
				get when() {
					return studio.studioTheme() === "light";
				},
				get children() {
					return createComponent(IconSun, {
						size: 14,
						class: "ta-icon-sun"
					});
				}
			})];
		}
	}));
	addEvent(_el$12, "click", studio.zoomOut, true);
	insert(_el$12, createComponent(IconZoomOut, { size: 14 }));
	_el$13._$$click = () => {
		return studio.setZoom(1);
	};
	insert(_el$13, () => {
		return studio.zoomPercent();
	});
	addEvent(_el$14, "click", studio.zoomIn, true);
	insert(_el$14, createComponent(IconZoomIn, { size: 14 }));
	addEvent(_el$15, "click", studio.fitAll, true);
	insert(_el$15, createComponent(IconMaximize, { size: 14 }));
	effect(() => {
		return {
			e: !!(studio.interactionMode() === "interact"),
			t: !!(studio.interactionMode() === "pan"),
			a: !!studio.debugOpen(),
			o: `Studio Theme: ${studio.studioTheme()}`
		};
	}, ({ e, t, a, o }, _p$) => {
		e !== _p$?.e && _el$4.classList.toggle("ta-tool-active", e);
		t !== _p$?.t && _el$6.classList.toggle("ta-tool-active", t);
		a !== _p$?.a && _el$9.classList.toggle("ta-tool-debug", a);
		o !== _p$?.o && setAttribute(_el$10, "title", o);
	});
	return _el$;
}
delegateEvents(["click"]);
// src/client/components/StudioShell.tsx
var _tmpl$ = /* @__PURE__ */ template(`<div class=ta-shell><main class=ta-main><!><!>`);
function StudioShell(props) {
	const store = createStudioStore(props.options);
	return createComponent(StudioContext, {
		value: store,
		get children() {
			var _el$ = _tmpl$();
			var _el$2 = _el$.firstChild;
			var _el$3 = _el$2.firstChild;
			var _el$4 = _el$3.nextSibling;
			insert(_el$, createComponent(StudioSidebar, {}), _el$2);
			insert(_el$2, createComponent(CanvasViewport, {}), _el$3);
			insert(_el$2, createComponent(StudioTopbar, {}), _el$4);
			effect(() => store.resolvedStudioTheme(), (_v$) => {
				setAttribute(_el$, "data-studio-theme", _v$);
			});
			return _el$;
		}
	});
}
// src/client/studio.tsx
const mountStudio = (options) => {
	const { target } = options;
	if (!target) return;
	render(() => {
		return createComponent(StudioShell, { options });
	}, target);
};
export { mountStudio };
