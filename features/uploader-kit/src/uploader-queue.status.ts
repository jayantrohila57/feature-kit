import type { UploaderWorkStatus } from "./uploader.store";
import { hasBrowserTransfer, isProcessingStarted } from "./uploader-queue.controller";
import type { UploaderQueueLabels } from "./uploader-queue.labels";
import type { UploaderQueueState } from "./uploader-queue.types";

export function uploaderQueueStatus(
  state: UploaderQueueState,
  labels: UploaderQueueLabels,
): UploaderWorkStatus {
  if (state.starting)
    return { phase: "active", label: labels.preparing, cardStepLabel: labels.cardStep(1) };
  const browser = hasBrowserTransfer(state);
  const batch = state.batches.find((b) =>
    b.items.some(
      (i) =>
        i.status === "queued" ||
        i.status === "running" ||
        state.transfers[i.id]?.status === "pending" ||
        state.transfers[i.id]?.status === "sending",
    ),
  );
  if (browser || batch) {
    const processing = batch ? isProcessingStarted(batch) : false;
    const item = batch?.items.find(
      (i) => state.transfers[i.id]?.status === "sending" || i.status === "running",
    );
    const items = state.batches
      .filter((b) =>
        b.items.some((i) => {
          const t = state.transfers[i.id];
          return t && t.status !== "failed";
        }),
      )
      .flatMap((b) => b.items);
    const totalBytes = items.reduce((sum, i) => sum + i.totalBytes, 0);
    const receivedBytes = items.reduce(
      (sum, i) => sum + Math.max(i.receivedBytes, state.transfers[i.id]?.receivedBytes ?? 0),
      0,
    );
    return {
      phase: "active",
      label: labels.working,
      cardStepLabel: labels.cardStep(processing ? 2 : 1),
      ...(item ? { stepLabel: labels.stage[item.stage] } : {}),
      ...(browser && totalBytes > 0
        ? { progress: Math.min(100, (receivedBytes / totalBytes) * 100) }
        : {}),
      ...(batch
        ? {
            currentStep: batch.items.filter((i) => i.status === "completed").length,
            totalSteps: batch.total,
          }
        : {}),
    };
  }
  if (state.draft.length)
    return {
      phase: "idle",
      label: labels.ready,
      draftCount: state.draft.length,
      cardStepLabel: labels.cardStep(1),
      ...(state.draft.some((d) => d.inspection === "checking")
        ? { draftStatus: labels.preparing }
        : {}),
      ...(state.draft.some((d) => d.inspection === "encrypted")
        ? {
            summaryLabel: labels.encryptedCount(
              state.draft.filter((d) => d.inspection === "encrypted").length,
            ),
          }
        : {}),
    };
  const conversation = state.batches.find((b) => b.id === state.conversationBatchId);
  if (conversation?.items.some((i) => i.status === "waiting_processing")) {
    return {
      phase: "active",
      label: labels.itemStatus.waiting_processing,
      cardStepLabel: labels.cardStep(1),
      currentStep: conversation.items.filter((i) => i.uploadStatus === "completed").length,
      totalSteps: conversation.total,
    };
  }
  const canceled = conversation?.items.filter((i) => i.status === "canceled").length ?? 0;
  const processed = conversation?.items.filter((i) => i.status === "completed").length ?? 0;
  if (conversation && canceled > 0 && canceled + processed === conversation.total) {
    return {
      phase: "canceled",
      label: `${labels.itemStatus.canceled} (${canceled})`,
      cardStepLabel: labels.cardStep(
        state.summaryBatchId === conversation.id ? 3 : isProcessingStarted(conversation) ? 2 : 1,
      ),
      currentStep: processed,
      totalSteps: conversation.total,
    };
  }
  if (
    (conversation ? [conversation] : []).some((b) =>
      b.items.some((i) =>
        ["failed", "blocked", "needs_password", "waiting_upload", "canceled"].includes(i.status),
      ),
    ) ||
    (conversation?.items.some((i) => state.transfers[i.id]?.status === "failed") ?? false)
  ) {
    return {
      phase: conversation?.items.some(
        (i) =>
          i.status === "failed" ||
          i.status === "blocked" ||
          state.transfers[i.id]?.status === "failed",
      )
        ? "failed"
        : "attention",
      cardStepLabel: labels.cardStep(
        state.summaryBatchId === conversation?.id
          ? 3
          : conversation && isProcessingStarted(conversation)
            ? 2
            : 1,
      ),
      ...(conversation
        ? {
            currentStep: conversation.items.filter((i) => i.status === "completed").length,
            totalSteps: conversation.total,
          }
        : {}),
      label: labels.attentionCount(
        conversation?.items.filter(
          (i) =>
            ["failed", "blocked", "needs_password", "waiting_upload", "canceled"].includes(
              i.status,
            ) || state.transfers[i.id]?.status === "failed",
        ).length ?? 0,
      ),
    };
  }
  const latest = conversation;
  if (latest?.status === "completed")
    return {
      phase: "completed",
      cardStepLabel: labels.cardStep(state.summaryBatchId === latest.id ? 3 : 2),
      label: labels.done,
      currentStep: latest.items.filter((i) => i.status === "completed").length,
      totalSteps: latest.total,
    };
  return {
    phase: "idle",
    label: labels.ready,
    cardStepLabel: labels.cardStep(conversation ? 3 : 1),
  };
}
