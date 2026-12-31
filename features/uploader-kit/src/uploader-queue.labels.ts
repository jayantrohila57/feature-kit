import type {
  UploaderBatch,
  UploaderItemStatus,
  UploaderQueueIssue,
  UploaderStage,
} from "./uploader-queue.types";
export type UploaderQueueLabels = {
  addFiles: string;
  chooseFiles: string;
  dropFiles: string;
  fileLimits: (count: number, size: string) => string;
  selectedFiles: string;
  removeFile: (name: string) => string;
  start: string;
  startProcessing: string;
  continueSummary: string;
  deferSummary: string;
  deferSummaryDescription: string;
  deferSummaryNotice: (passwordCount: number, otherCount: number) => string;
  preparing: string;
  history: string;
  loading: string;
  empty: string;
  disconnected: string;
  refresh: string;
  cancel: string;
  cancelBatch: string;
  retry: string;
  resume: string;
  password: string;
  optionalPassword: (name: string) => string;
  passwordProvided: string;
  inspecting: string;
  fileSelected: string;
  fileRegistered: string;
  encryptionCheck: string;
  encrypted: string;
  unencrypted: string;
  encryptionUnknown: string;
  readyToUpload: string;
  processingCompleted: string;
  verificationStored: string;
  verificationStoredDescription: string;
  selectStep: string;
  cardStep: (step: number) => string;
  processStep: string;
  resumeProcessing: string;
  uploading: string;
  pendingProcessing: string;
  summary: string;
  summaryComplete: string;
  summaryPending: string;
  summaryIssues: string;
  uploaded: string;
  processed: string;
  pendingPassword: string;
  pendingUpload: string;
  canceled: string;
  failed: string;
  doneAction: string;
  uploadMore: string;
  viewFiles: string;
  viewImportHistory: string;
  lastUpdate: string;
  lastRefresh: string;
  refreshFailed: string;
  skipped: string;
  attempt: (count: number) => string;
  formatTime: (time: string) => string;
  formatDuration: (milliseconds: number) => string;
  journalStep: (substep: string | null | undefined, stage: UploaderStage) => string;
  journalStatus: Readonly<
    Record<
      "running" | "completed" | "failed" | "blocked" | "needs_password" | "canceled" | "skipped",
      string
    >
  >;
  attentionCount: (count: number) => string;
  encryptedCount: (count: number) => string;
  passwordRequired: string;
  passwordRequiredDescription: string;
  passwordInvalid: string;
  unlock: string;
  working: string;
  done: string;
  ready: string;
  transferFailed: string;
  unknownIssue: string;
  actionFailed: string;
  startFailed: string;
  resumeMismatch: string;
  completedItems: (finished: number, total: number) => string;
  batchTitle: (total: number) => string;
  uploadBytes: (received: string, total: string) => string;
  indexedChunks: (count: number) => string;
  stage: Readonly<Record<UploaderStage, string>>;
  itemStatus: Readonly<Record<UploaderItemStatus, string>>;
  batchStatus: Readonly<Record<UploaderBatch["status"], string>>;
  issue: Readonly<Record<UploaderQueueIssue, string>>;
  reason: (code: string) => string;
  formatBytes: (bytes: number) => string;
};
export function formatUploaderBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}
export const defaultUploaderQueueLabels: UploaderQueueLabels = {
  addFiles: "Add files",
  chooseFiles: "Choose files",
  dropFiles: "Drag files here or choose files",
  fileLimits: (count, size) => `Up to ${count} files · ${size} each`,
  selectedFiles: "Selected files",
  removeFile: (name) => `Remove ${name}`,
  start: "Start upload",
  startProcessing: "Start processing",
  continueSummary: "View summary",
  deferSummary: "Continue with unresolved files",
  deferSummaryDescription:
    "Unresolved files remain available in import history. You can resume processing later.",
  deferSummaryNotice: (passwordCount, otherCount) => {
    const password =
      passwordCount === 1 ? "1 file needs a password." : `${passwordCount} files need a password.`;
    const other =
      otherCount === 1 ? "1 file needs attention." : `${otherCount} files need attention.`;
    return [
      passwordCount ? password : "",
      otherCount ? other : "",
      passwordCount ? "Resume later in Import History." : "Review Import History.",
    ]
      .filter(Boolean)
      .join(" ");
  },
  preparing: "Preparing files",
  history: "Imports",
  loading: "Loading imports",
  empty: "No imports yet",
  disconnected: "Connection lost. Retrying…",
  refresh: "Refresh",
  cancel: "Cancel",
  cancelBatch: "Cancel batch",
  retry: "Retry",
  resume: "Choose original file",
  password: "PDF password",
  optionalPassword: (name) => `Optional password for ${name}`,
  passwordProvided: "Password entered",
  inspecting: "Checking file…",
  fileSelected: "File selected and validated",
  fileRegistered: "File registered",
  encryptionCheck: "PDF encryption check",
  encrypted: "Encrypted",
  unencrypted: "Not encrypted",
  encryptionUnknown: "Not confirmed",
  readyToUpload: "Ready to upload",
  processingCompleted: "Processing complete",
  verificationStored: "Verified and stored",
  verificationStoredDescription: "Checksum verified. Ready for processing.",
  selectStep: "Step 1 · Upload",
  cardStep: (step) => `Step ${step}`,
  processStep: "Step 2 · Processing",
  resumeProcessing: "Resume processing",
  uploading: "Uploading",
  pendingProcessing: "Pending processing",
  summary: "Import summary",
  summaryComplete: "This import is complete. Start a new import or view Import History.",
  summaryPending:
    "Some files are still pending processing. You can resume them from Import History or start a new import.",
  summaryIssues:
    "This import has ended with failed or canceled files. Review Import History or start a new import.",
  uploaded: "Uploaded",
  processed: "Processed",
  pendingPassword: "Pending password",
  pendingUpload: "Pending upload",
  canceled: "Canceled",
  failed: "Failed / needs review",
  doneAction: "Done",
  uploadMore: "Upload more",
  viewFiles: "View files",
  viewImportHistory: "View import history",
  lastUpdate: "Last updated",
  lastRefresh: "Last refreshed",
  refreshFailed: "Refresh failed. Try again.",
  skipped: "Skipped",
  attempt: (count) => `Attempt ${count}`,
  formatTime: (time) =>
    new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  formatDuration: (milliseconds) =>
    milliseconds > 0 && milliseconds < 50 ? "<0.1 s" : `${(milliseconds / 1000).toFixed(1)} s`,
  journalStep: (substep, stage) =>
    (
      ({
        registration: "Register upload",
        object_read_checksum: "Read object and verify checksum",
        inspect_document: "Inspect document",
        extract_text: "Extract text",
        embed_chunks: "Embed chunks",
        save_index: "Save index",
      }) as Record<string, string>
    )[substep ?? ""] ??
    {
      upload: "Upload",
      verifying: "Verify file",
      metadata: "Inspect metadata",
      extracting: "Extract content",
      indexing: "Index content",
    }[stage],
  journalStatus: {
    running: "Running",
    completed: "Completed",
    failed: "Failed",
    blocked: "Needs review",
    needs_password: "Password required",
    canceled: "Canceled",
    skipped: "Skipped",
  },
  attentionCount: (count) => `${count} need attention`,
  encryptedCount: (count) => `${count} encrypted`,
  passwordRequired: "Password required",
  passwordRequiredDescription:
    "This PDF is encrypted. Enter its password to continue processing, or leave it pending to resume later.",
  passwordInvalid: "Incorrect password. Try again.",
  unlock: "Unlock",
  working: "Processing files",
  done: "Processing complete",
  ready: "No files selected",
  transferFailed: "Transfer interrupted. Retry or cancel.",
  unknownIssue: "This file needs attention.",
  actionFailed: "Could not complete the action. Try again.",
  startFailed: "Could not start the upload. Try again.",
  resumeMismatch: "Choose the original file with the same name and size.",
  completedItems: (finished, total) => `${finished} of ${total} finished`,
  batchTitle: (total) => (total === 1 ? "1 file import" : `${total} file import`),
  uploadBytes: (received, total) => `${received} / ${total}`,
  indexedChunks: (count) => `${count} indexed chunks`,
  stage: {
    upload: "Upload",
    verifying: "Verify file",
    metadata: "Inspect metadata",
    extracting: "Extract content",
    indexing: "Index content",
  },
  itemStatus: {
    waiting_upload: "Waiting for upload",
    waiting_processing: "Ready to process",
    queued: "Queued",
    running: "Processing",
    completed: "Completed",
    failed: "Failed",
    blocked: "Needs review",
    needs_password: "Password required",
    canceled: "Canceled",
  },
  batchStatus: {
    pending: "Pending",
    waiting_processing: "Ready to process",
    running: "Processing",
    completed: "Completed",
    partial: "Partial",
    failed: "Failed",
    blocked: "Needs review",
    needs_password: "Password required",
    canceled: "Canceled",
  },
  issue: {
    empty_file: "File is empty",
    file_too_large: "File exceeds the size limit",
    file_type: "File type is not supported",
    too_many_files: "File count limit reached",
  },
  reason: (code) =>
    (
      ({
        PASSWORD_REQUIRED: "Password required",
        PASSWORD_INVALID: "Incorrect password. Try again.",
        UNSUPPORTED_FORMAT: "Unsupported file format",
        CHECKSUM_MISMATCH: "File checksum did not match",
        FILE_NOT_FOUND: "File not found",
        METADATA_FAILED: "Metadata inspection failed",
        WORKER_RETRIES_EXHAUSTED: "Processing retries exhausted",
        OCR_REQUIRED: "Scanned file requires OCR",
      }) as Record<string, string>
    )[code] ?? "This file needs attention.",
  formatBytes: formatUploaderBytes,
};
export type UploaderQueueLabelOverrides = Omit<
  Partial<UploaderQueueLabels>,
  "stage" | "itemStatus" | "batchStatus" | "issue"
> & {
  stage?: Partial<UploaderQueueLabels["stage"]>;
  itemStatus?: Partial<UploaderQueueLabels["itemStatus"]>;
  issue?: Partial<UploaderQueueLabels["issue"]>;
  batchStatus?: Partial<UploaderQueueLabels["batchStatus"]>;
};
export function uploaderLabels(overrides?: UploaderQueueLabelOverrides): UploaderQueueLabels {
  const base = defaultUploaderQueueLabels;
  return {
    ...base,
    ...overrides,
    stage: { ...base.stage, ...overrides?.stage },
    itemStatus: { ...base.itemStatus, ...overrides?.itemStatus },
    issue: { ...base.issue, ...overrides?.issue },
    batchStatus: { ...base.batchStatus, ...overrides?.batchStatus },
  };
}
