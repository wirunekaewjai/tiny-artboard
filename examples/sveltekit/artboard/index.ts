import { mount, unmount } from 'svelte';
import {
  type ArtboardRenderContext,
  type ArtboardViewport,
  defineArtboards,
  defineThemes,
} from 'tiny-artboard/registry';

import Artboard from './Artboard.svelte';

const MOBILE: Readonly<ArtboardViewport> = { label: 'Mobile', width: 375, height: 820 };
const TABLET: Readonly<ArtboardViewport> = { label: 'Tablet', width: 768, height: 820 };
const DESKTOP: Readonly<ArtboardViewport> = { label: 'Desktop', width: 1280, height: 820 };
const DESKTOP_COMPACT: Readonly<ArtboardViewport> = {
  label: 'Desktop',
  width: 1080,
  height: 700,
};

const renderBoard = (el: HTMLElement, ctx: ArtboardRenderContext) => {
  const instance = mount(Artboard, {
    target: el,
    props: { boardId: ctx.boardId, ctx },
  });
  return () => unmount(instance);
};

export const themes = defineThemes([
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark', class: 'dark' },
]);

export const sections = defineArtboards([
  {
    id: 'sec-atoms',
    title: '01 / Atoms',
    subtitle: 'Core primitive UI building blocks — stateless, theme-aware, and composable',
    category: 'atoms',
    boards: [
      {
        id: 'atom-buttons',
        title: 'Buttons Matrix',
        viewport: { width: 440, height: 320 },
        render: renderBoard,
      },
      {
        id: 'atom-badges',
        title: 'Badges & Status Dots',
        viewport: { width: 380, height: 260 },
        render: renderBoard,
      },
      {
        id: 'atom-inputs',
        title: 'Text Inputs & States',
        viewport: { width: 400, height: 340 },
        render: renderBoard,
      },
      {
        id: 'atom-toggles',
        title: 'Switch Toggles',
        viewport: { width: 400, height: 280 },
        render: renderBoard,
      },
      {
        id: 'atom-avatars',
        title: 'Avatars & Progress Bars',
        viewport: { width: 400, height: 300 },
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-molecules',
    title: '02 / Molecules',
    subtitle: 'Composite patterns adapting via CSS Container Queries (@container)',
    category: 'molecules',
    boards: [
      {
        id: 'mol-metrics',
        title: 'KPI Metric Cards',
        viewport: { width: 620, height: 290 },
        render: renderBoard,
      },
      {
        id: 'mol-search-mobile',
        title: 'SearchFilterBar — Mobile',
        viewport: { ...MOBILE, height: 200 },
        render: renderBoard,
      },
      {
        id: 'mol-search-desktop',
        title: 'SearchFilterBar — Wide',
        viewport: { label: 'Wide', width: 840, height: 120 },
        render: renderBoard,
      },
      {
        id: 'mol-project-card',
        title: 'ProjectCard Grid',
        viewport: { width: 720, height: 320 },
        render: renderBoard,
      },
      {
        id: 'mol-pricing',
        title: 'Pricing Cards',
        viewport: { width: 920, height: 480 },
        render: renderBoard,
      },
      {
        id: 'mol-empty',
        title: 'Empty State',
        viewport: { width: 460, height: 340 },
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-organisms-dialogs',
    title: '03 / Organisms & Dialogs',
    subtitle: 'Complex data views and contained modal dialogs for isolated review',
    category: 'dialogs',
    boards: [
      {
        id: 'org-chart',
        title: 'RevenueChart — Compact',
        viewport: { width: 480, height: 360 },
        render: renderBoard,
      },
      {
        id: 'org-activity-mobile',
        title: 'ActivityTable — Mobile Stack',
        viewport: { ...MOBILE, height: 380 },
        render: renderBoard,
      },
      {
        id: 'org-activity-desktop',
        title: 'ActivityTable — Table View',
        viewport: { label: 'Desktop', width: 760, height: 340 },
        render: renderBoard,
      },
      {
        id: 'dlg-create-default',
        title: 'CreateProjectDialog — Default',
        viewport: { width: 540, height: 480 },
        render: renderBoard,
      },
      {
        id: 'dlg-create-error',
        title: 'CreateProjectDialog — Validation Error',
        viewport: { width: 540, height: 480 },
        render: renderBoard,
      },
      {
        id: 'dlg-delete',
        title: 'DeleteWorkspaceDialog — Confirm',
        viewport: { width: 500, height: 420 },
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-page-landing',
    title: '04 / Page 1 — Marketing Landing',
    subtitle: 'Side-by-side responsive artboards across Mobile, Tablet, and Desktop',
    category: 'templates',
    boards: [
      {
        id: 'tpl-landing-mobile',
        title: 'Landing — Mobile',
        viewport: MOBILE,
        render: renderBoard,
      },
      {
        id: 'tpl-landing-tablet',
        title: 'Landing — Tablet',
        viewport: TABLET,
        render: renderBoard,
      },
      {
        id: 'tpl-landing-desktop',
        title: 'Landing — Desktop',
        viewport: { ...DESKTOP, height: 860 },
        render: renderBoard,
      },
      {
        id: 'tpl-landing-dark',
        title: 'Landing — Desktop (Dark)',
        viewport: { ...DESKTOP, height: 860 },
        defaultTheme: 'dark',
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-page-dashboard',
    title: '05 / Page 2 — Analytics Dashboard',
    subtitle: 'AppShell switches from topbar to full sidebar at @5xl (1024px+)',
    category: 'templates',
    boards: [
      {
        id: 'tpl-dash-mobile',
        title: 'Dashboard — Mobile',
        viewport: MOBILE,
        render: renderBoard,
      },
      {
        id: 'tpl-dash-tablet',
        title: 'Dashboard — Tablet',
        viewport: TABLET,
        render: renderBoard,
      },
      {
        id: 'tpl-dash-desktop',
        title: 'Dashboard — Desktop',
        viewport: DESKTOP,
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-page-projects',
    title: '06 / Page 3 — Projects Catalog & States',
    subtitle: 'Responsive breakpoints plus Empty, Loading, and Dialog-open review states',
    category: 'templates',
    boards: [
      {
        id: 'tpl-proj-mobile',
        title: 'Projects — Mobile',
        viewport: { ...MOBILE, height: 800 },
        render: renderBoard,
      },
      {
        id: 'tpl-proj-desktop',
        title: 'Projects — Desktop',
        viewport: { ...DESKTOP, height: 760 },
        render: renderBoard,
      },
      {
        id: 'tpl-proj-empty',
        title: 'Projects — Empty State',
        viewport: DESKTOP_COMPACT,
        render: renderBoard,
      },
      {
        id: 'tpl-proj-loading',
        title: 'Projects — Loading Skeleton',
        viewport: DESKTOP_COMPACT,
        render: renderBoard,
      },
      {
        id: 'tpl-proj-dialog',
        title: 'Projects — Create Dialog Open',
        viewport: { ...DESKTOP_COMPACT, height: 720 },
        render: renderBoard,
      },
    ],
  },
  {
    id: 'sec-page-settings',
    title: '07 / Page 4 — Workspace Settings',
    subtitle: 'Profile, Notifications, and Danger Zone with contained Delete Dialog',
    category: 'templates',
    boards: [
      {
        id: 'tpl-set-mobile',
        title: 'Settings — Mobile Profile',
        viewport: { ...MOBILE, height: 760 },
        render: renderBoard,
      },
      {
        id: 'tpl-set-notif',
        title: 'Settings — Notifications Tab',
        viewport: { ...DESKTOP_COMPACT, width: 1120, height: 720 },
        render: renderBoard,
      },
      {
        id: 'tpl-set-delete-dialog',
        title: 'Settings — Delete Dialog Open',
        viewport: { ...DESKTOP_COMPACT, width: 1120, height: 720 },
        render: renderBoard,
      },
    ],
  },
]);
