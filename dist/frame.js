import { C as createMemo, D as onSettled, E as onCleanup, S as createEffect, b as createComponent, c as memo, d as render, h as template, s as insert, u as ref, w as createSignal } from "./web-cb15b4d8.js";
// src/frame/frame.tsx
var _tmpl$ = /* @__PURE__ */ template(`<div style=width:100%;height:100%;position:relative>`);
var _tmpl$2 = /* @__PURE__ */ template(`<div style="padding:16px;font-family:system-ui, sans-serif;font-size:13px;color:#ef4444">Board &quot;<!>&quot; not found.`);
const findBoard = (sections, boardId) => {
	for (const section of sections) for (const board of section.boards) if (board.id === boardId) return board;
	return null;
};
const applyThemeToDocument = (prevTheme, nextTheme) => {
	const root = document.documentElement;
	if (prevTheme?.class) for (const cls of prevTheme.class.split(/\s+/).filter(Boolean)) root.classList.remove(cls);
	if (prevTheme?.attrs) for (const key of Object.keys(prevTheme.attrs)) root.removeAttribute(key);
	if (nextTheme?.class) for (const cls of nextTheme.class.split(/\s+/).filter(Boolean)) root.classList.add(cls);
	if (nextTheme?.attrs) for (const [key, val] of Object.entries(nextTheme.attrs)) root.setAttribute(key, val);
};
function FrameHost(props) {
	const params = new URLSearchParams(window.location.search);
	const boardId = params.get("board") ?? "";
	const [sections, setSections] = createSignal(props.initialSections);
	const [themes, setThemes] = createSignal(props.initialThemes);
	const [themeId, setThemeId] = createSignal(params.get("theme") ?? "");
	const [hostEl, setHostEl] = createSignal(null);
	let appliedTheme = null;
	const currentBoard = createMemo(() => {
		return findBoard(sections(), boardId);
	});
	const currentTheme = createMemo(() => {
		const board = currentBoard();
		const list = themes();
		const targetId = themeId() || board?.defaultTheme || "";
		if (!targetId) return list[0] ?? null;
		return list.find((t) => {
			return t.id === targetId;
		}) ?? list[0] ?? null;
	});
	onSettled(() => {
		const onMessage = (event) => {
			if (event.source !== window.parent) return;
			const data = event.data;
			if (!data || typeof data !== "object") return;
			if (data.type === "tiny-artboard:set-theme") setThemeId(data.themeId ?? "");
		};
		const onFrameUpdated = (event) => {
			const customEvent = event;
			if (customEvent.detail) {
				setSections(customEvent.detail.sections);
				setThemes(customEvent.detail.themes);
			}
		};
		window.addEventListener("message", onMessage);
		window.addEventListener("tiny-artboard:frame-updated", onFrameUpdated);
		onCleanup(() => {
			window.removeEventListener("message", onMessage);
			window.removeEventListener("tiny-artboard:frame-updated", onFrameUpdated);
		});
	});
	createEffect(() => {
		return {
			el: hostEl(),
			board: currentBoard(),
			theme: currentTheme()
		};
	}, ({ el, board, theme }) => {
		if (!el || !board) return;
		el.replaceChildren();
		applyThemeToDocument(appliedTheme, theme);
		appliedTheme = theme;
		const result = board.render(el, {
			theme,
			viewport: board.viewport,
			boardId: board.id
		});
		if (typeof result === "string") el.innerHTML = result;
		else if (typeof result === "function") onCleanup(() => {
			return result();
		});
	});
	return memo(() => {
		return memo(() => {
			return !!currentBoard();
		})() ? (() => {
			var _el$ = _tmpl$();
			ref(() => {
				return (el) => {
					return setHostEl(el);
				};
			}, _el$);
			return _el$;
		})() : (() => {
			var _el$2 = _tmpl$2();
			var _el$4 = _el$2.firstChild.nextSibling;
			insert(_el$2, boardId, _el$4);
			return _el$2;
		})();
	});
}
const mountFrame = (options) => {
	const { target, sections, themes } = options;
	if (!target) return;
	render(() => {
		return createComponent(FrameHost, {
			initialSections: sections,
			initialThemes: themes
		});
	}, target);
};
export { mountFrame };
