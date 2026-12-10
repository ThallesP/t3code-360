import type { Project, Thread } from "../entities/thread";

export const projects: Project[] = [
  { id: "postplan", name: "postplan", badge: "PN", badgeBackground: "#3b0d12", badgeForeground: "#f87171" },
  { id: "t3code", name: "t3code", badge: "T3", badgeBackground: "#2563eb", badgeForeground: "#ffffff" },
  { id: "t3x", name: "t3x", badge: "T", badgeBackground: "#f59e0b", badgeForeground: "#ffffff" },
  { id: "xbox", name: "react-native-xbox-360", badge: "RN", badgeBackground: "#14532d", badgeForeground: "#4ade80" },
  { id: "none", name: "No project", badge: "", badgeBackground: "transparent", badgeForeground: "#a3a3a3" },
];

export const threads: Thread[] = [
  {
    id: "share-links",
    projectId: "postplan",
    title: "Add Expiring Draft Share Links",
    branch: "main",
    provider: "claude",
    model: "Opus 5.5 High",
    minutesAgo: 0,
    status: "waiting",
    messages: [
      { id: "m1", kind: "user", text: "Add expiring share links to drafts with 4 subagents" },
      {
        id: "m2",
        kind: "work",
        seconds: 20,
        isRunning: false,
        steps: [
          { id: "s1", label: "Read", detail: "apps/web/src/drafts/draft-page.tsx" },
          { id: "s2", label: "Search", detail: "shareLink in packages/api" },
          { id: "s3", label: "Spawned", detail: "4 subagents: docs, tests, API, dashboard button" },
        ],
      },
      {
        id: "m2b",
        kind: "subagents",
        seconds: 25,
        agents: [
          { provider: "claude", label: "Dashboard share button" },
          { provider: "codex", label: "Share link API" },
          { provider: "muse", label: "Share link tests" },
          { provider: "antigravity", label: "Share link docs" },
        ],
      },
      { id: "m3", kind: "assistant", isStreaming: false, text: "Okay, opening Claude, Codex, Muse and Gemini." },
    ],
  },
  {
    id: "xbox-port",
    projectId: "xbox",
    title: "Port React Native to the Xbox 360",
    branch: "main",
    provider: "claude",
    model: "Opus 5.5 High",
    minutesAgo: 2,
    status: "working",
    messages: [
      { id: "x1", kind: "user", text: "Port React Native to the Xbox 360. It should output a .xex and run at 60fps on homebrew consoles." },
      {
        id: "x2",
        kind: "work",
        seconds: 412,
        isRunning: false,
        steps: [
          { id: "x2a", label: "Built", detail: "XEX2 packer, import thunks for xboxkrnl and xam" },
          { id: "x2b", label: "Assembled", detail: "Xenos vertex and pixel shaders by hand" },
          { id: "x2c", label: "Ported", detail: "QuickJS, Yoga and a TrueType glyph atlas" },
        ],
      },
      { id: "x3", kind: "assistant", isStreaming: false, text: "The renderer draws every view as textured quads from one alpha atlas, so a whole screen is a handful of draw calls. Layout runs in Yoga, text in stb_truetype, and React commits through a Fabric-style host config. Focus moves natively with the D-pad, so navigation never waits on JavaScript." },
    ],
  },
  { id: "site-favorites", projectId: "postplan", title: "Site favorites and CLI page download", branch: "t3/site-favorites-cli-download", provider: "claude", model: "Opus 5.5 High", minutesAgo: 7, status: "idle", messages: [{ id: "f1", kind: "user", text: "Let people favorite sites and download the CLI from the docs page." }, { id: "f2", kind: "assistant", isStreaming: false, text: "Done. Favorites live in a new `site_favorites` table and the docs page links the CLI download per platform." }] },
  { id: "login-uploads", projectId: "postplan", title: "Require login for uploads", branch: "t3/disable-upload-for-logged-out-users", provider: "claude", model: "Opus 5.5 High", minutesAgo: 29, status: "idle", messages: [{ id: "l1", kind: "user", text: "Uploads should require a signed in user." }, { id: "l2", kind: "assistant", isStreaming: false, text: "The upload route now checks the session and returns 401 for anonymous users. The button is hidden when logged out." }] },
  { id: "screenshot-cropping", projectId: "t3code", title: "Built-in Screenshot Cropping", branch: "t3/screenshot-cropping-tool", provider: "codex", model: "GPT-5.5 Codex", minutesAgo: 60, status: "idle", messages: [{ id: "c1", kind: "user", text: "Add a crop step after taking a screenshot." }, { id: "c2", kind: "assistant", isStreaming: false, text: "Screenshots open in a crop sheet first. Enter confirms, Escape keeps the full image." }] },
  { id: "reserve-t3x", projectId: "t3x", title: "Reserve t3x on npm for npx alternative", branch: "main", provider: "claude", model: "Sonnet 5.5", minutesAgo: 120, status: "idle", messages: [{ id: "r1", kind: "user", text: "Reserve the t3x name on npm." }, { id: "r2", kind: "assistant", isStreaming: false, text: "Published t3x@0.0.1 with a placeholder bin that points to the docs." }] },
  { id: "dark-mode", projectId: "postplan", title: "Dark Mode Dashboard Polish", branch: "t3/dark-mode-dashboard", provider: "gemini", model: "Gemini 3 Pro", minutesAgo: 240, status: "idle", messages: [{ id: "d1", kind: "user", text: "Polish the dashboard in dark mode." }, { id: "d2", kind: "assistant", isStreaming: false, text: "Borders now use white at 8% and cards sit one step above the background." }] },
  { id: "disk-ram", projectId: "none", title: "Disk and RAM check", branch: "", provider: "claude", model: "Haiku 5.5", minutesAgo: 300, status: "done", messages: [{ id: "k1", kind: "user", text: "How much disk and RAM is free?" }, { id: "k2", kind: "assistant", isStreaming: false, text: "4.9 GB free on / and 204 GB on /work. 23 GB of RAM available." }] },
];

export const replies = [
  "Here's where this thread stands. The XEX packer writes a valid XEX2 image with SHA-1 page hashes, and the kernel and XAM imports resolve through generated thunks. The Xenos driver draws every view as quads from one alpha atlas, resolves the EDRAM tile into a front buffer and swaps on vblank. React commits through a Fabric-style host config into a native view tree, Yoga lays it out and the D-pad moves focus natively. What's left is mostly polish: shadows, an Animated driver and a pass on real hardware.",
  "Running the suite now. Host tests: layout 42 passed, text 18 passed, renderer snapshots 9 passed. Target tests in Xenia: QuickJS conformance 61 passed, React smoke test rendered 500 elements and updated them in a single commit. One flaky case was the vblank pacing test, which depends on the host GPU; it passes when lavapipe isn't under load. Nothing else regressed since the last run, so this branch is good to go.",
  "Opened the pull request. It has the toolchain, the Xenos renderer, the native UI module and the react-native package, split into commits that each build and boot. The description lists what was verified in Xenia, what is untested on a real console and how to reproduce every screenshot with the rnx CLI. I asked for review from the people who own the build scripts and the renderer.",
];
