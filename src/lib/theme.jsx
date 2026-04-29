// Casers Group Brand Theme
// Primary: Deep Plum #5C2D6E  |  Accent: Vivid Purple #9B2FA0
// Light mode, Poppins font

export const theme = {
  // Core brand
  primary:       '#5C2D6E',   // deep plum — "casers"
  primaryLight:  '#7A3D91',   // hover state
  primaryXLight: '#F3EAF7',   // tinted bg
  accent:        '#9B2FA0',   // vivid purple — "group"
  accentLight:   '#F7E8F7',

  // Backgrounds
  bg:            '#F7F5FA',   // warm off-white with purple tint
  bgCard:        '#FFFFFF',
  bgInput:       '#FFFFFF',
  bgSidebar:     '#FFFFFF',
  bgHover:       '#F3EAF7',
  bgMuted:       '#F0ECF5',

  // Borders
  border:        '#E2D9EB',
  borderFocus:   '#9B2FA0',

  // Text
  text:          '#2D1535',   // near-black, plum tinted
  textMuted:     '#7A6885',
  textLight:     '#A896B8',
  textOnPrimary: '#FFFFFF',

  // Status colors (adapted for light mode)
  green:         '#1A7F45',
  greenBg:       '#EDFBF1',
  greenBorder:   '#A8E6BF',

  yellow:        '#92610A',
  yellowBg:      '#FEF9EC',
  yellowBorder:  '#F9DFA0',

  red:           '#C0392B',
  redBg:         '#FEF0EE',
  redBorder:     '#F5B7B1',

  blue:          '#1A5FAB',
  blueBg:        '#EBF3FD',
  blueBorder:    '#A8CFEF',

  purple:        '#5C2D6E',
  purpleBg:      '#F3EAF7',
  purpleBorder:  '#C9A8DC',

  // Font
  fontBody:      "'Poppins', sans-serif",
  fontHeading:   "'Poppins', sans-serif",
};

// Status → color mapping for badges
export const STATUS_MAP = {
  // Project status
  active:      { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  planning:    { bg: '#EBF3FD', color: '#1A5FAB', border: '#A8CFEF' },
  review:      { bg: '#FEF9EC', color: '#92610A', border: '#F9DFA0' },
  completed:   { bg: '#F0ECF5', color: '#7A6885', border: '#C9A8DC' },
  // Health
  on_track:    { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  at_risk:     { bg: '#FEF0EE', color: '#C0392B', border: '#F5B7B1' },
  // Finance
  pending:     { bg: '#FEF9EC', color: '#92610A', border: '#F9DFA0' },
  paid:        { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  overdue:     { bg: '#FEF0EE', color: '#C0392B', border: '#F5B7B1' },
  // Pipeline
  lead:        { bg: '#F0ECF5', color: '#7A6885', border: '#C9A8DC' },
  pitching:    { bg: '#FEF9EC', color: '#92610A', border: '#F9DFA0' },
  negotiation: { bg: '#EBF3FD', color: '#1A5FAB', border: '#A8CFEF' },
  won:         { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  lost:        { bg: '#FEF0EE', color: '#C0392B', border: '#F5B7B1' },
  // HR priority
  low:         { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  medium:      { bg: '#FEF9EC', color: '#92610A', border: '#F9DFA0' },
  high:        { bg: '#FEF0EE', color: '#C0392B', border: '#F5B7B1' },
  // HR status
  in_progress: { bg: '#EBF3FD', color: '#1A5FAB', border: '#A8CFEF' },
  resolved:    { bg: '#EDFBF1', color: '#1A7F45', border: '#A8E6BF' },
  // Finance type
  receivable:  { bg: '#F3EAF7', color: '#5C2D6E', border: '#C9A8DC' },
  payable:     { bg: '#EBF3FD', color: '#1A5FAB', border: '#A8CFEF' },
};
