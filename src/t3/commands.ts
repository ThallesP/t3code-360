import type { ApprovalDecision } from "./wire";

export type UserInputAnswers = Record<string, string | string[]>;

export function newId() {
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16));
  hex[12] = "4";
  hex[16] = ((Math.floor(Math.random() * 4) + 8) % 16).toString(16);
  const text = hex.join("");
  return `${text.slice(0, 8)}-${text.slice(8, 12)}-${text.slice(12, 16)}-${text.slice(16, 20)}-${text.slice(20)}`;
}

export function sendMessageCommand(threadId: string, text: string) {
  const commandId = newId();
  return {
    type: "message.dispatch",
    commandId,
    threadId,
    messageId: newId(),
    text,
    attachments: [],
    createdBy: "user",
    creationSource: "mobile",
    deliveryIntent: "auto",
    dispatchMode: { type: "start_immediately" },
  };
}

export function respondToApprovalCommand(threadId: string, requestId: string, decision: ApprovalDecision) {
  return { type: "runtime-request.respond", commandId: newId(), threadId, requestId, decision };
}

export function answerQuestionsCommand(threadId: string, requestId: string, answers: UserInputAnswers) {
  return { type: "runtime-request.respond", commandId: newId(), threadId, requestId, answers };
}

export function interruptRunCommand(threadId: string, runId: string) {
  return { type: "run.interrupt", commandId: newId(), threadId, runId };
}
