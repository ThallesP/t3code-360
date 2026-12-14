import { socketUrl, type Session } from "./session";

type Cause = { _tag: "Fail"; error: { message?: string; _tag?: string } } | { _tag: "Die"; defect: unknown } | { _tag: "Interrupt" };

type ServerMessage =
  | { _tag: "Chunk"; requestId: string; values: unknown[] }
  | { _tag: "Exit"; requestId: string; exit: { _tag: "Success"; value: unknown } | { _tag: "Failure"; cause: Cause[] } }
  | { _tag: "Pong" }
  | { _tag: "Defect"; defect: unknown }
  | { _tag: "ClientProtocolError"; error: unknown };

type Pending = {
  onValue(value: unknown): void;
  resolve(value: unknown): void;
  reject(error: Error): void;
};

export type RpcConnection = {
  request<T>(tag: string, payload: object): Promise<T>;
  subscribe<T>(tag: string, payload: object, onValue: (value: T) => void): () => void;
  close(): void;
};

export type RpcConnectionHandlers = {
  onClose: (reason: string) => void;
};

const PING_INTERVAL_MS = 10_000;
const SILENCE_LIMIT_MS = 45_000;

function causeMessage(causes: Cause[]) {
  const [cause] = causes;
  if (cause?._tag === "Fail") return cause.error.message ?? cause.error._tag ?? "The server refused the request";
  if (cause?._tag === "Die") return `Server defect: ${JSON.stringify(cause.defect)}`;
  return "The request was interrupted";
}

function ignore() {}

export async function openRpcConnection(session: Session, { onClose }: RpcConnectionHandlers): Promise<RpcConnection> {
  const url = await socketUrl(session);
  const socket = new WebSocket(url);
  const pending = new Map<string, Pending>();
  let nextId = 1;
  let lastMessageAtMs = Date.now();
  let isOpen = false;
  let isClosed = false;

  function send(message: object) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  }

  function finish(reason: string) {
    if (isClosed) return;
    isClosed = true;
    clearInterval(pinger);
    for (const entry of pending.values()) entry.reject(new Error(reason));
    pending.clear();
    socket.close();
    if (isOpen) onClose(reason);
  }

  function handle(message: ServerMessage) {
    if (message._tag === "Chunk") {
      send({ _tag: "Ack", requestId: message.requestId });
      const entry = pending.get(message.requestId);
      if (entry) for (const value of message.values) entry.onValue(value);
      return;
    }
    if (message._tag === "Exit") {
      const entry = pending.get(message.requestId);
      pending.delete(message.requestId);
      if (!entry) return;
      if (message.exit._tag === "Success") entry.resolve(message.exit.value);
      else entry.reject(new Error(causeMessage(message.exit.cause)));
      return;
    }
    if (message._tag === "ClientProtocolError" || message._tag === "Defect") finish(`The server reported a protocol error: ${JSON.stringify(message)}`);
  }

  const pinger = setInterval(() => {
    if (Date.now() - lastMessageAtMs > SILENCE_LIMIT_MS) {
      finish("The server stopped answering");
      return;
    }
    send({ _tag: "Ping" });
  }, PING_INTERVAL_MS);

  socket.onmessage = ({ data }) => {
    lastMessageAtMs = Date.now();
    const parsed: ServerMessage | ServerMessage[] = JSON.parse(String(data));
    for (const message of Array.isArray(parsed) ? parsed : [parsed]) handle(message);
  };
  socket.onclose = ({ code, reason }) => finish(reason || `The connection closed (${code})`);
  socket.onerror = () => finish("The connection failed");

  await new Promise<void>((resolve, reject) => {
    socket.onopen = () => {
      isOpen = true;
      resolve();
    };
    socket.addEventListener("close", () => reject(new Error("Could not connect to the server")));
  });

  function start(tag: string, payload: object, entry: Pending) {
    const id = String(nextId++);
    pending.set(id, entry);
    send({ _tag: "Request", id, tag, payload, headers: [] });
    return id;
  }

  return {
    request<T>(tag: string, payload: object) {
      return new Promise<T>((resolve, reject) => {
        start(tag, payload, { onValue: ignore, resolve, reject });
      });
    },
    subscribe<T>(tag: string, payload: object, onValue: (value: T) => void) {
      const id = start(tag, payload, { onValue, resolve: ignore, reject: ignore });
      return () => {
        if (!pending.delete(id)) return;
        send({ _tag: "Interrupt", requestId: id, interruptors: [] });
      };
    },
    close() {
      finish("Closed");
    },
  };
}
