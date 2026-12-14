# T3 Code for the Xbox 360

A T3 Code client for the Xbox 360, written in plain React Native and built into a `.xex` with [react-native-xbox-360](https://github.com/ThallesP/react-native-xbox-360). It connects to your own T3 Code over the LAN the way the mobile app does: pair once with a code, then browse your projects and threads, watch replies and tool work stream in, send messages, stop a run, and answer approvals and questions, all with a controller. The agents keep running on your computer; the console is a remote.

It recreates T3 Code's desktop layout: the sidebar with projects, threads and Working/Settled groups, the chat with user bubbles, work logs, subagent cards and streaming replies, the composer with the model, and the git and lineage panel.

![T3 Code running in Xenia](docs/xenia-streaming.png)

## Connect to your T3 Code

1. On the computer running T3 Code, allow LAN connections once: `t3 up --lan` (or turn on network access in T3 Code's settings). This restarts T3 Code's server. Anyone on the LAN can then reach the port; a pairing code is the only lock, as with the mobile app.
2. Create a pairing code: `t3 pair --label "Xbox 360" --scope orchestration:read --scope orchestration:operate`. Those two scopes are all this client needs; without `--scope` the code grants T3 Code's full default set. Codes are 12 letters and numbers and last 5 minutes (`--ttl 15m` for longer).
3. On the console, open T3 Code, enter the computer's address (`192.168.0.10:3773`) and the code, and press Connect. The address field also takes the whole pairing link (`http://…#token=…`).

For a T3 Code that is reached over HTTPS (a tunnel, a reverse proxy, Tailscale Funnel), enter the address with its scheme, `https://t3.example.com`, or the whole `https://…#token=…` pairing link. An address without a scheme is taken as `http://`.

The console then holds its own 30-day session, listed as "Xbox 360" in T3 Code's connections, where you can revoke it. When it ends, the app asks for a new code.

How it talks to T3 Code, mirroring the mobile app's flow in [pingdotgg/t3code](https://github.com/pingdotgg/t3code):
- Pairing: `POST /oauth/token` exchanges the code (`urn:t3:params:oauth:token-type:environment-bootstrap`) for a Bearer access token.
- Each connection: `POST /api/auth/websocket-ticket/rpc` gives a short ticket, then `ws://host/ws?orchestrationProtocol=2&wsTicket=…` (`wss://` when the address is `https://`) carries Effect RPC as JSON frames (`Request`, `Chunk` with an `Ack` for each, `Exit`, `Ping`/`Pong`).
- Data: `orchestration.subscribeShell` (projects and threads, then updates) and one `orchestration.subscribeThread` per thread on screen (a bounded snapshot, then `turn-item.updated`, `run.updated` and `runtime-request.updated` events). Commands go through `orchestration.dispatchCommand` (`message.dispatch`, `runtime-request.respond`, `run.interrupt`) and new threads through `orchestration.launchThread`.

HTTPS works with any certificate a public authority issued, which covers tunnels and Tailscale's Let's Encrypt certificates; a self-signed certificate is refused, so stay on plain `http://` on the LAN for that. A `tailscale serve` address only resolves inside the tailnet, which a console cannot join: that works in Xenia on a PC in the tailnet, and a console needs Tailscale Funnel or a tunnel instead. HTTPS is checked in Xenia against a T3 Code behind `tailscale serve` and not yet on a console. T3 Connect has not been tried.

## Controls

| Button | Action |
| --- | --- |
| D-pad / left stick | Move focus |
| A | Select a thread, press a button, open the keyboard on the message box |
| B | Back |
| X | New thread, in the open thread's project with its model |
| Y | Show or hide the git panel |
| Start | Jump to the message box |
| LB / RB | Previous / next thread (in the active pane when the screen is split) |
| LT / RT | Split screen: fewer / more threads on screen (1, 2, 4 or 8) |
| Right stick | Scroll the chat |

**Split screen.** RT splits the screen so 2, 4 or 8 threads are open at once, each streaming live with its own message box; LT goes back. Each pane has a player tag (P1 to P8). The pane whose message box has focus is the active one, outlined in blue: LB / RB, X and Start act on it. The sidebar and the git panel are hidden while the screen is split.

The gear at the bottom of the sidebar opens **Screen size**, which fits the app to your TV; every app on the console uses that calibration.

Hardware comes from the Xpo modules: switching threads gives a short rumble (`xpo-haptics`) and a soft tick (`xpo-audio`), sending gives a light impact and a higher tone, the git panel shows the signed-in gamertag (`xpo-device`), and the last open thread survives a restart (`xpo-storage`).

The suggestion chips above the composer send a prompt without typing; the message box opens the console's on-screen keyboard. While the agent works, the send button becomes a stop button. An approval shows as a card with its options (Approve focused), and a question with options as buttons; one choice answers it, several questions or multi-select ones get a Submit button.

Not yet: free-text answers to questions, attachments, diffs and the terminal, loading history older than the snapshot's window, archived and older settled threads (the Settled count includes them), and picking a model or project for a new thread.

## Compared with T3 Code

Top: T3 Code (from t3.codes). Bottom: this port, rendered by the same native UI code that runs on the console.

![Comparison](docs/comparison.png)

Differences on purpose: a margin around the app so a TV's overscan doesn't crop it (`SafeAreaView`), a controller-hints bar at the bottom, suggestion chips, a focus ring on whatever the controller points at, slightly larger text for a TV, and Lucide-based provider marks instead of the vendor logos.

## Build and run

Clone [react-native-xbox-360](https://github.com/ThallesP/react-native-xbox-360) next to this folder, run `bun install` in it, then:

```sh
bun install
bun ../react-native-xbox-360/packages/cli/src/cli.ts build      # build/t3code/t3code.xex
bun ../react-native-xbox-360/packages/cli/src/cli.ts run --seconds 50 --shots 30,40 --input "30:up,32:a,34:rb,36:right,37:a,45:y"
bun ../react-native-xbox-360/packages/cli/src/cli.ts deploy --host 192.168.0.51   # over XBDM, prints the console's log
bun ../react-native-xbox-360/packages/cli/src/cli.ts package --host 192.168.0.51  # installs it in My games & apps with its icon
```

`bun ../react-native-xbox-360/packages/cli/src/cli.ts run` in Xenia reaches a T3 Code on the same PC at `127.0.0.1:3773`; on the console use the PC's LAN address.

## Performance

On an RGH Corona connected to a real T3 Code with about 80 threads: the bundle evaluates in 0.4 s and the threads are on screen about 2 s after launch (the shell snapshot is 770 KB of JSON). The app holds 59–60 fps with the UI thread at about 1.2 ms per frame, 8 ms while a "working" spinner animates; JavaScript stays around 6 % busy, with short spikes while large thread updates arrive. The chat renders the latest 30 messages, which keeps long threads at 60 fps. Xenia gives similar numbers.

## Code

| Path | What |
| --- | --- |
| `src/app.tsx` | Connect screen or workspace, layout and controller shortcuts |
| `src/connection/` | Connect screen and the saved session |
| `src/t3/` | The T3 Code client: pairing and tickets, Effect RPC over WebSocket, shell and thread reducers, commands, wire types |
| `src/threads/threads-store.tsx` | Live state: connection and reconnects, subscriptions, selection, sending, approvals |
| `src/threads/view-model.ts` | T3 Code's projects, threads and turn items as the UI's threads and messages |
| `src/sidebar/` | Sidebar, thread rows, status |
| `src/chat/` | Chat view, messages, work log, subagents card, approval and question cards, composer, suggestions |
| `src/panel/` | Git and lineage panel |
| `src/components/` | Icons (Lucide font), provider marks, project badges, controller hints |
