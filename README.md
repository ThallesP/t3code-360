# T3 Code for the Xbox 360

A basic T3 Code client written in plain React Native and built into a `.xex` with [react-native-xbox-360](https://github.com/ThallesP/react-native-xbox-360). It recreates T3 Code's desktop layout: the sidebar with projects, threads and Working/Settled groups, the chat with user bubbles, work logs, subagent cards and streaming replies, the composer with the model picker, and the git and lineage panel. Everything is reachable with a controller.

![T3 Code running in Xenia](docs/xenia-streaming.png)

## Controls

| Button | Action |
| --- | --- |
| D-pad / left stick | Move focus |
| A | Select a thread, press a button, open the keyboard on the message box |
| B | Back |
| X | New thread |
| Y | Show or hide the git panel |
| LB / RB | Previous / next thread |
| Right stick | Scroll the chat |

Hardware comes from the Xpo modules: switching threads gives a short rumble (`xpo-haptics`) and a soft tick (`xpo-audio`), sending gives a light impact and a higher tone, the git panel shows the signed-in gamertag (`xpo-device`), and the last open thread survives a restart (`xpo-storage`).

The suggestion chips above the composer send a prompt without typing; the message box opens the console's on-screen keyboard. Replies come from a local simulated agent that streams text, counts work time and updates the thread status, so the app runs offline.

## Compared with T3 Code

Top: T3 Code (from t3.codes). Bottom: this port, rendered by the same native UI code that runs on the console.

![Comparison](docs/comparison.png)

Differences on purpose: a controller-hints bar at the bottom, suggestion chips, a focus ring on whatever the controller points at, slightly larger text for a TV, and Lucide-based provider marks instead of the vendor logos.

## Build and run

Clone [react-native-xbox-360](https://github.com/ThallesP/react-native-xbox-360) next to this folder, run `bun install` in it, then:

```sh
bun install
bun ../react-native-xbox-360/packages/cli/src/cli.ts build      # build/t3code/t3code.xex
bun ../react-native-xbox-360/packages/cli/src/cli.ts run --seconds 50 --shots 30,40 --input "30:up,32:a,34:rb,36:right,37:a,45:y"
bun ../react-native-xbox-360/packages/cli/src/cli.ts deploy --host 192.168.0.50   # Aurora/Dashlaunch FTP
```

## Performance (Xenia, RADV)

60 fps while a reply streams in and the chat scrolls: the UI thread takes 1.3–1.9 ms per frame and JavaScript keeps its own core 30–40 % busy. Idle, the app redraws nothing and costs about 0.1 ms per frame.

## Code

| Path | What |
| --- | --- |
| `src/app.tsx` | Layout and controller shortcuts |
| `src/threads/threads-store.tsx` | Threads state, selection, sending and the simulated agent |
| `src/sidebar/` | Sidebar, thread rows, status |
| `src/chat/` | Chat view, messages, work log, subagents card, composer, suggestions |
| `src/panel/` | Git and lineage panel |
| `src/components/` | Icons (Lucide font), provider marks, project badges, controller hints |
| `src/data/seed.ts` | Projects, threads and replies |
