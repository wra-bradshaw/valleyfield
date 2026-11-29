import { pixelBasedPreset, type TailwindConfig } from "react-email";
import { THEME_COLORS } from "../lib/site";

export const EMAIL_COLORS = {
  background: THEME_COLORS.background,
  foreground: "#021c0c",
  card: "#fcfefc",
  muted: "#ebf5ec",
  "muted-foreground": "#4b5a50",
  "subtle-foreground": "#5c6c61",
  primary: "#18683c",
  "primary-hover": "#0f4828",
  "primary-foreground": "#f2fcf1",
  "primary-subtle": "#dff8df",
  border: "#c8d6c7",
  "border-strong": "#707f74",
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
