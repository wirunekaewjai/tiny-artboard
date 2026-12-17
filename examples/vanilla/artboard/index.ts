import {
  type ArtboardRenderContext,
  type ArtboardViewport,
  defineArtboards,
  defineThemes,
} from 'tiny-artboard/registry';

import {
  FIXTURE_ACTIVITIES,
  FIXTURE_METRICS,
  FIXTURE_PRICING,
  FIXTURE_PROJECTS,
  FIXTURE_REVENUE,
} from './fixtures.ts';

const MOBILE: Readonly<ArtboardViewport> = { label: 'Mobile', width: 375, height: 680 };
const DESKTOP: Readonly<ArtboardViewport> = { label: 'Desktop', width: 1120, height: 680 };

export const themes = defineThemes([
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark', class: 'dark' },
]);

const renderSearchFilter = (el: HTMLElement) => {
  let active = 'all';
  const draw = () => {
    el.innerHTML = `
      <div class="pad between" style="flex-wrap:wrap;">
        <input class="input" style="max-width:240px;" placeholder="Filter projects..." />
        <div class="row">
          ${(['all', 'active', 'review', 'draft'] as const)
            .map(
              (s) =>
                `<button class="btn btn-sm ${active === s ? 'btn-primary' : ''}" data-status="${s}">${s}</button>`,
            )
            .join('')}
        </div>
      </div>
    `;
    for (const btn of el.querySelectorAll<HTMLButtonElement>('[data-status]')) {
      btn.addEventListener('click', () => {
        active = btn.dataset.status ?? 'all';
        draw();
      });
    }
  };
  draw();
};

const renderDashboard = (_el: HTMLElement, ctx: ArtboardRenderContext) => `
  <div class="app-shell">
    <aside class="app-nav">
      <div style="font-weight:700;padding:4px 10px 10px;">Nimbus</div>
      <div class="app-nav-item app-nav-item-active">Dashboard</div>
      <div class="app-nav-item">Projects</div>
      <div class="app-nav-item">Billing</div>
      <div class="app-nav-item">Settings</div>
    </aside>
    <main class="pad stack" style="flex:1;min-width:0;">
      <div class="between">
        <div>
          <h2 style="margin:0;">Dashboard</h2>
          <div class="muted">${ctx.viewport.label ?? 'Viewport'} · Theme: ${ctx.theme?.label ?? 'Default'}</div>
        </div>
        <button class="btn btn-primary btn-sm">+ New Project</button>
      </div>
      <div class="grid-4">
        ${FIXTURE_METRICS.map(
          (m) => `
          <div class="card">
            <div class="muted">${m.label}</div>
            <div class="metric-val">${m.value}</div>
            <span class="badge ${m.positive ? 'badge-success' : 'badge-warning'}">${m.delta}</span>
          </div>`,
        ).join('')}
      </div>
      <div class="card">
        <div class="between">
          <strong>Revenue (6m)</strong>
          <span class="badge badge-info">+14.2% YoY</span>
        </div>
        <div class="chart-bars">
          ${FIXTURE_REVENUE.map(
            (r) => `
            <div class="chart-col">
              <div class="chart-bar" style="height:${r.value}%;"></div>
              <span class="muted">${r.month}</span>
            </div>`,
          ).join('')}
        </div>
      </div>
    </main>
  </div>
`;

const renderLanding = () => `
  <div class="pad stack" style="gap:24px;">
    <header class="between">
      <strong>Nimbus UI</strong>
      <div class="row">
        <button class="btn btn-ghost btn-sm">Docs</button>
        <button class="btn btn-primary btn-sm">Get Started</button>
      </div>
    </header>
    <section class="stack" style="max-width:560px;">
      <span class="badge badge-info" style="width:fit-content;">Framework Agnostic</span>
      <h1 style="margin:0;font-size:28px;line-height:1.2;">Ship consistent UI faster across every viewport.</h1>
      <p class="muted" style="font-size:14px;margin:0;">
        Review atoms, molecules, dialogs, and full-page templates side by side.
      </p>
      <div class="row">
        <button class="btn btn-primary">Start Free Trial</button>
        <button class="btn">View Demo</button>
      </div>
    </section>
    <div class="grid-2">
      ${FIXTURE_PRICING.map(
        (p) => `
        <div class="card stack ${p.featured ? 'card-featured' : ''}">
          <div class="between">
            <strong>${p.tier}</strong>
            <span style="font-size:20px;font-weight:700;">${p.price}<span class="muted">/mo</span></span>
          </div>
          <div class="muted">${p.desc}</div>
          <ul style="margin:0;padding-left:18px;">
            ${p.features.map((f) => `<li>${f}</li>`).join('')}
          </ul>
          <button class="btn ${p.featured ? 'btn-primary' : ''}">Choose ${p.tier}</button>
        </div>`,
      ).join('')}
    </div>
  </div>
`;

export const sections = defineArtboards([
  {
    id: 'sec-atoms',
    title: '01 / Atoms',
    subtitle: 'Core primitive UI building blocks — stateless, theme-aware, and interactive',
    category: 'atoms',
    boards: [
      {
        id: 'atom-buttons',
        title: 'Buttons Matrix',
        viewport: { width: 440, height: 220, label: 'Component' },
        render(el, ctx) {
          let count = 0;
          el.innerHTML = `
            <div class="pad stack">
              <div class="row">
                <button class="btn btn-primary" data-counter>Clicked 0</button>
                <button class="btn">Secondary</button>
                <button class="btn btn-danger">Danger</button>
                <button class="btn" disabled>Disabled</button>
              </div>
              <div class="muted">Active theme: ${ctx.theme?.label ?? 'None'}</div>
            </div>
          `;
          const btn = el.querySelector<HTMLButtonElement>('[data-counter]');
          const onClick = () => {
            count += 1;
            if (btn) btn.textContent = `Clicked ${count}`;
          };
          btn?.addEventListener('click', onClick);
          return () => btn?.removeEventListener('click', onClick);
        },
      },
      {
        id: 'atom-badges',
        title: 'Badges & Status Dots',
        viewport: { width: 380, height: 200 },
        render: () => `
          <div class="pad row">
            <span class="badge"><span class="dot"></span>Neutral</span>
            <span class="badge badge-success"><span class="dot"></span>Operational</span>
            <span class="badge badge-warning"><span class="dot"></span>Degraded</span>
            <span class="badge badge-info"><span class="dot"></span>Beta v2</span>
          </div>
        `,
      },
      {
        id: 'atom-inputs',
        title: 'Text Inputs & States',
        viewport: { width: 380, height: 260 },
        render: () => `
          <div class="pad stack">
            <label class="field">
              <span class="field-label">Workspace Name</span>
              <input class="input" value="Acme Studio" />
            </label>
            <label class="field">
              <span class="field-label">API Endpoint (Error state)</span>
              <input class="input input-error" value="invalid-url" />
              <span style="color:var(--danger);font-size:11px;">Must start with https://</span>
            </label>
          </div>
        `,
      },
      {
        id: 'atom-toggles',
        title: 'Switch Toggles',
        viewport: { width: 380, height: 220 },
        render(el) {
          let emailOn = true;
          let slackOn = false;
          const draw = () => {
            el.innerHTML = `
              <div class="pad stack">
                <div class="between">
                  <div><strong>Email Alerts</strong><div class="muted">Daily digest summary</div></div>
                  <button class="switch" role="switch" aria-checked="${emailOn}" data-t="email"><span class="switch-thumb"></span></button>
                </div>
                <div class="between">
                  <div><strong>Slack Webhook</strong><div class="muted">Instant deploy notifications</div></div>
                  <button class="switch" role="switch" aria-checked="${slackOn}" data-t="slack"><span class="switch-thumb"></span></button>
                </div>
              </div>
            `;
            el.querySelector('[data-t="email"]')?.addEventListener('click', () => {
              emailOn = !emailOn;
              draw();
            });
            el.querySelector('[data-t="slack"]')?.addEventListener('click', () => {
              slackOn = !slackOn;
              draw();
            });
          };
          draw();
        },
      },
      {
        id: 'atom-avatars',
        title: 'Avatars & Progress Bars',
        viewport: { width: 380, height: 220 },
        render: () => `
          <div class="pad stack">
            <div class="row">
              <span class="avatar">AK</span>
              <span class="avatar">NS</span>
              <span class="avatar">PT</span>
              <span class="avatar">KP</span>
            </div>
            <div class="stack" style="gap:6px;">
              <div class="between"><span class="muted">Build Pipeline</span><strong>82%</strong></div>
              <div class="progress"><div class="progress-fill" style="width:82%;"></div></div>
            </div>
          </div>
        `,
      },
    ],
  },
  {
    id: 'sec-molecules',
    title: '02 / Molecules',
    subtitle: 'Composite patterns adapting to viewport breakpoints',
    category: 'molecules',
    boards: [
      {
        id: 'mol-metrics',
        title: 'KPI Metric Cards',
        viewport: { width: 640, height: 270 },
        render: () => `
          <div class="pad grid-2">
            ${FIXTURE_METRICS.map(
              (m) => `
              <div class="card">
                <div class="muted">${m.label}</div>
                <div class="metric-val">${m.value}</div>
                <span class="badge ${m.positive ? 'badge-success' : 'badge-warning'}">${m.delta}</span>
              </div>`,
            ).join('')}
          </div>
        `,
      },
      {
        id: 'mol-search-mobile',
        title: 'SearchFilterBar — Mobile',
        viewport: { ...MOBILE, height: 140 },
        render: renderSearchFilter,
      },
      {
        id: 'mol-search-wide',
        title: 'SearchFilterBar — Wide',
        viewport: { label: 'Wide', width: 760, height: 96 },
        render: renderSearchFilter,
      },
      {
        id: 'mol-projects',
        title: 'Project Cards',
        viewport: { width: 760, height: 240 },
        render: () => `
          <div class="pad grid-2">
            ${FIXTURE_PROJECTS.slice(0, 2)
              .map(
                (p) => `
              <div class="card stack">
                <div class="between">
                  <strong>${p.name}</strong>
                  <span class="badge">${p.status}</span>
                </div>
                <div class="progress"><div class="progress-fill" style="width:${p.progress}%;"></div></div>
                <div class="between muted"><span>${p.members} members</span><span>${p.updated}</span></div>
              </div>`,
              )
              .join('')}
          </div>
        `,
      },
    ],
  },
  {
    id: 'sec-organisms',
    title: '03 / Organisms',
    subtitle: 'Data visualizations and activity feeds',
    category: 'organisms',
    boards: [
      {
        id: 'org-chart',
        title: 'Revenue Chart',
        viewport: { width: 560, height: 250 },
        render: () => `
          <div class="pad">
            <div class="card">
              <div class="between">
                <strong>Monthly Recurring Revenue</strong>
                <span class="badge badge-success">+14.2%</span>
              </div>
              <div class="chart-bars">
                ${FIXTURE_REVENUE.map(
                  (r) => `
                  <div class="chart-col">
                    <div class="chart-bar" style="height:${r.value}%;"></div>
                    <span class="muted">${r.month}</span>
                  </div>`,
                ).join('')}
              </div>
            </div>
          </div>
        `,
      },
      {
        id: 'org-activity',
        title: 'Activity Table',
        viewport: { width: 640, height: 260 },
        render: () => `
          <div class="pad">
            <table class="table">
              <thead><tr><th>Member</th><th>Activity</th><th>Status</th><th>Time</th></tr></thead>
              <tbody>
                ${FIXTURE_ACTIVITIES.map(
                  (a) => `
                  <tr>
                    <td><strong>${a.user}</strong></td>
                    <td>${a.action}</td>
                    <td><span class="badge badge-${a.status}">${a.status}</span></td>
                    <td class="muted">${a.time}</td>
                  </tr>`,
                ).join('')}
              </tbody>
            </table>
          </div>
        `,
      },
    ],
  },
  {
    id: 'sec-dialogs',
    title: '04 / Overlays & Dialogs',
    subtitle: 'Fixed-position modals & bottom sheets contained inside each iframe viewport',
    category: 'overlays',
    boards: [
      {
        id: 'mobile-sheet',
        title: 'Bottom Sheet — Mobile',
        viewport: MOBILE,
        render: () => `
          <div class="pad">
            <h2 style="margin:0 0 8px;">Checkout</h2>
            <p class="muted" style="margin:0;">Underlying page content</p>
          </div>
          <div class="sheet-backdrop">
            <div class="sheet-panel stack">
              <h3 style="margin:0;">Confirm Payment</h3>
              <p class="muted" style="margin:0;">
                Fixed-position bottom sheet stays contained inside this mobile iframe.
              </p>
              <button class="btn btn-primary" style="width:100%;">Pay $29.00</button>
            </div>
          </div>
        `,
      },
      {
        id: 'dialog-delete',
        title: 'Delete Workspace Dialog',
        viewport: { width: 600, height: 380 },
        defaultTheme: 'dark',
        render: () => `
          <div class="pad muted">Underlying workspace settings page</div>
          <div class="modal-backdrop">
            <div class="modal-panel stack">
              <h3 style="margin:0;">Delete Workspace?</h3>
              <p class="muted" style="margin:0;">
                This permanently removes all deployments and billing history.
              </p>
              <div class="row" style="justify-content:flex-end;">
                <button class="btn">Cancel</button>
                <button class="btn btn-danger">Delete Forever</button>
              </div>
            </div>
          </div>
        `,
      },
    ],
  },
  {
    id: 'sec-templates',
    title: '05 / Page Templates',
    subtitle: 'Full-screen responsive layouts across Mobile and Desktop',
    category: 'templates',
    boards: [
      {
        id: 'tpl-landing-mobile',
        title: 'Landing Page — Mobile',
        viewport: MOBILE,
        render: renderLanding,
      },
      {
        id: 'tpl-landing-desktop',
        title: 'Landing Page — Desktop',
        viewport: DESKTOP,
        render: renderLanding,
      },
      {
        id: 'tpl-dashboard-mobile',
        title: 'Dashboard — Mobile',
        viewport: MOBILE,
        render: renderDashboard,
      },
      {
        id: 'tpl-dashboard-desktop',
        title: 'Dashboard — Desktop',
        viewport: DESKTOP,
        defaultTheme: 'dark',
        render: renderDashboard,
      },
    ],
  },
]);
