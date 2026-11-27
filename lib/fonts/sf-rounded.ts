import localFont from "next/font/local"

export const sfRounded = localFont({
  src: [
    { path: "./sf-rounded-regular.woff2", weight: "400" },
    { path: "./sf-rounded-medium.woff2", weight: "500" },
    { path: "./sf-rounded-semibold.woff2", weight: "600" },
    { path: "./sf-rounded-bold.woff2", weight: "700" },
  ],
  fallback: ["ui-rounded", "system-ui", "sans-serif"],
  display: "swap",
  preload: false,
})
