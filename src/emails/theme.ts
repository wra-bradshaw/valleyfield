import { pixelBasedPreset, type TailwindConfig } from "react-email";
import { PALETTE } from "../lib/palette";

export const EMAIL_COLORS = {
  background: PALETTE.sage[50],
  foreground: PALETTE.pine[950],
  card: PALETTE.sage[0],
  muted: PALETTE.sage[100],
  "muted-foreground": PALETTE.sage[700],
  "subtle-foreground": PALETTE.sage[600],
  primary: PALETTE.pine[800],
  "primary-hover": PALETTE.pine[900],
  "primary-foreground": PALETTE.pine[50],
  "primary-subtle": PALETTE.pine[100],
  border: PALETTE.sage[200],
  "border-strong": PALETTE.sage[500],
} as const;

export const EMAIL_WORDMARK = {
  path: "/email/valleyfield-wordmark.png",
  width: 103,
  height: 19,
} as const;

export const emailTailwindConfig: TailwindConfig = {
  presets: [pixelBasedPreset],
  theme: {
    extend: {
      colors: { ...EMAIL_COLORS },
      fontFamily: {
        serif: ["Georgia", '"Times New Roman"', "Times", "serif"],
      },
    },
  },
};
