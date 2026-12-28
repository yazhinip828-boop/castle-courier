export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 540;

export const PALETTE = {
  skyTop: "#0e1320",
  skyBottom: "#1d263b",
  moon: "#f4e9cd",
  distantTower: "#141a29",
  stoneDark: "#252936",
  stoneMid: "#363c4f",
  stoneLight: "#4b526b",
  stoneHighlight: "#67708f",
  woodDark: "#4a3222",
  woodLight: "#734d34",
  torchCore: "#fff3b0",
  torchGlow: "#f59e0b",
  royalCrimson: "#9e2a2b",
  royalGold: "#e09f3e",
  textPrimary: "#f1f5f9",
  textMuted: "#94a3b8",
  hudBg: "rgba(14, 19, 32, 0.78)",
};

export const GAME_STATES = {
  TITLE: "TITLE",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  SHIFT_COMPLETE: "SHIFT_COMPLETE",
  GAME_OVER: "GAME_OVER",
};

export const SHIFT_DURATION_SECONDS = 90;

export const CASTLE_ZONES = [
  { id: "courtyard", name: "Courtyard", x: 110, y: 430, color: "#52b788" },
  { id: "great_hall", name: "Great Hall", x: 480, y: 430, color: "#e09f3e" },
  { id: "armory", name: "Armory", x: 850, y: 430, color: "#e63946" },
  { id: "library", name: "Library", x: 250, y: 270, color: "#4cc9f0" },
  { id: "watchtower", name: "Watchtower", x: 710, y: 270, color: "#c77dff" },
];
