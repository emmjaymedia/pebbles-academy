/**
 * Pebbles design tokens — Direction A ("Warm & playful").
 * Source of truth mirrors the Figma variables in "Pebbles · Design System".
 * Web consumes tokens.css; React Native (Expo) will import these objects directly.
 */

export const palette = {
  neutral: {
    0: "#FFFFFF",
    25: "#FBF7F1",
    50: "#F5EFE5",
    100: "#EEE7DB",
    150: "#E6DED0",
    300: "#B5AEBF",
    500: "#6E6880",
    700: "#3A3548",
    900: "#1E1A2B",
    950: "#15121E",
  },
  purple: { 100: "#EFE9FF", 200: "#E2D8FF", 500: "#8C66FF", 600: "#6B3FE0", 700: "#4C25B5" },
  green: { 100: "#E1F6EC", 500: "#2CC489", 600: "#21B57C", 700: "#128A5B" },
  blue: { 100: "#E0F0FF", 500: "#3AA0FF", 700: "#1F6FC0" },
  orange: { 100: "#FFE5DE", 500: "#FF6B4A", 700: "#C8462A" },
  yellow: { 100: "#FFF1D6", 500: "#FFB627", 600: "#E08F00" },
  red: { 100: "#FFE1E2", 600: "#E5484D", 700: "#B8323A" },
} as const;

export const color = {
  bg: palette.neutral[25],
  section: palette.neutral[50],
  surface: palette.neutral[0],
  ink: palette.neutral[900],
  inkMuted: palette.neutral[500],
  line: palette.neutral[150],
  action: palette.purple[600],
  actionEdge: palette.purple[700],
  actionSoft: palette.purple[100],
  success: palette.green[600],
  successEdge: palette.green[700],
  successSoft: palette.green[100],
  danger: palette.red[600],
  dangerEdge: palette.red[700],
  dangerSoft: palette.red[100],
  xp: palette.yellow[500],
  xpEdge: palette.yellow[600],
  streak: palette.orange[500],
} as const;

export const radius = { xs: 8, sm: 12, md: 18, lg: 24, xl: 32, pill: 999 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;

/** Subject accents used on course tiles and tags. */
export const subjects = {
  design: { tile: "#E6DCFF", pebble: "#8C66FF", ink: "#6B3FE0" },
  networking: { tile: "#DDEEFF", pebble: "#3AA0FF", ink: "#1F7FD6" },
  ai: { tile: "#D8F3E6", pebble: "#21B57C", ink: "#128A5B" },
  security: { tile: "#FFDCDC", pebble: "#F25358", ink: "#D23C42" },
  brand: { tile: "#FFE3DC", pebble: "#FF6B4A", ink: "#E2532F" },
} as const;

export type SubjectKey = keyof typeof subjects;
