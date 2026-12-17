export const FIXTURE_METRICS = [
  { label: 'Monthly Revenue', value: '$48,920', delta: '+14.2%', positive: true },
  { label: 'Active Workspaces', value: '1,428', delta: '+6.8%', positive: true },
  { label: 'Avg. Latency', value: '42 ms', delta: '-9.1%', positive: true },
  { label: 'Error Rate', value: '0.18%', delta: '+0.03%', positive: false },
];

export const FIXTURE_PROJECTS = [
  {
    name: 'Nimbus Design System',
    status: 'active',
    members: 8,
    progress: 82,
    updated: '12m ago',
  },
  {
    name: 'Checkout Funnel v3',
    status: 'review',
    members: 5,
    progress: 64,
    updated: '2h ago',
  },
  {
    name: 'Edge Billing Gateway',
    status: 'draft',
    members: 3,
    progress: 35,
    updated: '1d ago',
  },
];

export const FIXTURE_PRICING = [
  {
    tier: 'Starter',
    price: '$0',
    desc: 'For personal prototypes & side projects',
    features: ['3 workspaces', 'Community support', 'Basic analytics'],
    featured: false,
  },
  {
    tier: 'Pro',
    price: '$29',
    desc: 'For growing product & design teams',
    features: ['Unlimited workspaces', 'Priority support', 'Custom themes & SSO'],
    featured: true,
  },
];

export const FIXTURE_ACTIVITIES = [
  { user: 'Ariya K.', action: 'Published v2.4 tokens', time: '4m ago', status: 'success' },
  { user: 'Niran S.', action: 'Updated Checkout mobile layout', time: '28m ago', status: 'info' },
  { user: 'Ploy T.', action: 'Flagged contrast on Dark card', time: '1h ago', status: 'warning' },
  { user: 'Korn P.', action: 'Deployed Edge Gateway', time: '3h ago', status: 'success' },
];

export const FIXTURE_REVENUE = [
  { month: 'Jul', value: 46 },
  { month: 'Aug', value: 58 },
  { month: 'Sep', value: 54 },
  { month: 'Oct', value: 72 },
  { month: 'Nov', value: 84 },
  { month: 'Dec', value: 96 },
];
