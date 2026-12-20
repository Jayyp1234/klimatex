/** Every destination that doesn't live on the landing page, in one place. */
export const links = {
  app: "/app/",
  signIn: "/app/",
  /** Families start here: find solar or link the solar they have, then create an account. */
  getStarted: "/get-started/",
  /** Companies, installers, auditors and lenders: opens the work-email sign-in. Families use signIn (phone). */
  workSignIn: "/app/?as=work",
  requestDemo: "/app/?as=work",
  /** The household app for Android. Too big for the repository, so the address is set per deployment; empty hides the download. */
  androidApk: process.env.NEXT_PUBLIC_ANDROID_APK ?? (process.env.NODE_ENV === "development" ? "/downloads/klimatex.apk" : ""),
};

/** Details of the APK at links.androidApk; update them with each new build. */
export const androidApp = {
  version: "1.1.0",
  sizeMb: 48,
  sha256: "abe65cbe75c2428bdbbcb7a31d40d5d4fc019044cbd08f0193c5a8172a774648",
  builtOn: "20 Dec 2026",
  /** Built for ARM phones only (arm64-v8a, armeabi-v7a), minSdk 24. */
  requires: "Android 7 or later, on a phone",
};

export const solutions = [
  { id: "families", label: "Families" },
  { id: "installers", label: "Installers" },
  { id: "auditors", label: "Auditors" },
  { id: "buyers", label: "Buyers" },
  { id: "bank", label: "Access Bank" },
] as const;

export type SolutionId = (typeof solutions)[number]["id"];

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8080" : "");
