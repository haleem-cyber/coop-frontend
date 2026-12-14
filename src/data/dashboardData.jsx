export const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Overview', icon: 'grid' },
      { name: 'Members', icon: 'users', count: '1,284' },
      { name: 'Loan applications', icon: 'file', count: '12' },
      { name: 'Savings & shares', icon: 'wallet' },
      { name: 'Transactions', icon: 'arrows' },
      { name: 'Branches', icon: 'building' },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { name: 'Policies & rules', icon: 'sliders' },
      { name: 'Approval workflows', icon: 'check' },
      { name: 'Audit trail', icon: 'activity' },
      { name: 'Team & roles', icon: 'shield' },
      { name: 'System settings', icon: 'settings' },
    ],
  },
]

export const loanApplications = [
  { id: 'LN-2048', name: 'Chidi Okafor', initials: 'CO', color: 'peach', product: 'Business loan', amount: 2500000, term: '12 months', date: 'Today, 10:42 AM', status: 'Under review' },
  { id: 'LN-2047', name: 'Amara Eze', initials: 'AE', color: 'lilac', product: 'Personal loan', amount: 850000, term: '6 months', date: 'Today, 9:18 AM', status: 'Awaiting approval' },
  { id: 'LN-2046', name: 'Tunde Adebayo', initials: 'TA', color: 'mint', product: 'Asset finance', amount: 4200000, term: '18 months', date: 'Yesterday', status: 'Under review' },
  { id: 'LN-2045', name: 'Ngozi Okonkwo', initials: 'NO', color: 'blue', product: 'Personal loan', amount: 1200000, term: '9 months', date: 'Yesterday', status: 'Approved' },
  { id: 'LN-2044', name: 'Bola Adeyemi', initials: 'BA', color: 'yellow', product: 'Business loan', amount: 3100000, term: '12 months', date: 'Oct 16, 2026', status: 'Awaiting approval' },
]

export const activityItems = [
  { icon: 'userPlus', tone: 'mint', title: 'New member joined', detail: 'Ifeoma Nwosu · Main branch', time: '12 min ago' },
  { icon: 'check', tone: 'lilac', title: 'Loan application approved', detail: 'LN-2042 · ₦1,800,000', time: '48 min ago' },
  { icon: 'wallet', tone: 'peach', title: 'Savings contribution received', detail: 'Sani Musa · ₦50,000', time: '1 hr ago' },
  { icon: 'file', tone: 'blue', title: 'Policy updated', detail: 'Maximum loan multiplier changed', time: '3 hrs ago' },
]

export const sampleMembers = [
  { id: 'MBR-1001', name: 'Chidi Okafor', email: 'chidi.okafor@example.com', phone: '+234 803 111 2201', branch: 'Main branch', status: 'Active', savings: 1250000 },
  { id: 'MBR-1002', name: 'Amara Eze', email: 'amara.eze@example.com', phone: '+234 803 111 2202', branch: 'Main branch', status: 'Active', savings: 870000 },
  { id: 'MBR-1003', name: 'Tunde Adebayo', email: 'tunde.adebayo@example.com', phone: '+234 803 111 2203', branch: 'Ikeja branch', status: 'Active', savings: 2100000 },
  { id: 'MBR-1004', name: 'Ngozi Okonkwo', email: 'ngozi.okonkwo@example.com', phone: '+234 803 111 2204', branch: 'Main branch', status: 'Pending', savings: 430000 },
  { id: 'MBR-1005', name: 'Bola Adeyemi', email: 'bola.adeyemi@example.com', phone: '+234 803 111 2205', branch: 'Ikeja branch', status: 'Active', savings: 1600000 },
]

export const roleTemplates = [
  { role: 'Tenant admin', access: 'All cooperative settings and records', scope: 'All branches' },
  { role: 'Secretary', access: 'Members, communications, meeting records', scope: 'Assigned branches' },
  { role: 'Treasurer', access: 'Transactions, reconciliation, financial reports', scope: 'Assigned branches' },
  { role: 'Credit committee', access: 'Loan review, guarantors, approval recommendations', scope: 'Assigned branches' },
  { role: 'Field agent', access: 'Member lookup and contribution collection', scope: 'Assigned branch only' },
]

export const moduleCopy = {
  Members: ['Member directory', 'Manage member profiles, invitations, and cooperative membership records.', ['Bulk import members', 'Review duplicate matches', 'Assign members to branches']],
  'Loan applications': ['Loan pipeline', 'Review applications, assess guarantors, and move requests through your approval workflow.', ['Configure loan products', 'Review guarantor requests', 'Set approval limits']],
  'Savings & shares': ['Savings & share accounts', 'Track member balances, share capital, and account activity in one place.', ['Create account types', 'Record contributions', 'Review share transactions']],
  Transactions: ['Transaction ledger', 'A clear record of savings, share, and loan repayment activity across your cooperative.', ['Review pending entries', 'Export transaction history', 'Reconcile branch activity']],
  Branches: ['Branch management', 'Organize your cooperative across branches, or run everything from one central location.', ['Add a branch', 'Set a default branch', 'Assign branch staff']],
  'Policies & rules': ['Policies & rules', 'Configure cooperative-specific loan and savings rules without waiting on a developer.', ['Set borrowing limits', 'Define interest methods', 'Create guarantor requirements']],
  'Approval workflows': ['Approval workflows', 'Decide who reviews, approves, and releases funds at each stage.', ['Set approval stages', 'Assign reviewers', 'Configure dual authorization']],
  'Audit trail': ['Live audit trail', 'See who changed what and when across your cooperative workspace.', ['Filter by team member', 'Review financial changes', 'Export an audit report']],
  'Team & roles': ['Team & roles', 'Give your secretary, treasurer, and credit committee the right access for their work.', ['Invite a teammate', 'Assign a role', 'Review permissions']],
  'System settings': ['Workspace settings', 'Customize your cooperative workspace, branches, and member-facing preferences.', ['Update organization profile', 'Configure notifications', 'Manage workspace preferences']],
}

export const iconPaths = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M16 15h.01M7 5V3h12" /></>,
  arrows: <><path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3" /></>,
  building: <><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" /><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01M16 14v.01M16 17v.01" /></>,
  sliders: <><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  activity: <><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" /><path d="m9 12 2 2 4-4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4 1.4-1.1A7 7 0 0 1 7 13l-1.8-.3V9.9L7 9.6a8 8 0 0 1 .9-1.6L7.3 6.3l2.4-1.4 1.1 1.4a8 8 0 0 1 1.8-.3l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 .3 1.8l1.8.3v2.8l-1.8.3a8 8 0 0 1-.3 1.2z" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  userPlus: <><path d="M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  arrowUpRight: <><path d="M7 17 17 7M7 7h10v10" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3zM19 14l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" /></>,
}
