export type UploaderFileInspection = "encrypted" | "unencrypted" | "unknown";
export type UploaderDraftFile = {
  id: string;
  file: File;
  inspection?: UploaderFileInspection | "checking";
};
export type UploaderItemStatus =
  | "waiting_upload"
  | "waiting_processing"
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "blocked"
  | "needs_password"
  | "canceled";
export type UploaderStage = "upload" | "verifying" | "metadata" | "extracting" | "indexing";
export type UploaderUploadStatus = "initiated" | "uploading" | "completed" | "canceled" | "failed";
export type UploaderJournalEntry = {
  id: string;
  stage: UploaderStage;
  status:
    | "running"
    | "completed"
    | "failed"
    | "blocked"
    | "needs_password"
    | "canceled"
    | "skipped";
  timestamp: string;
  attempt?: number;
  detail?: string;
  startedAt?: string | null;
  endedAt?: string | null;
  durationMs?: number | null;
  substep?: string | null;
  attemptId?: string | null;
  reasonCode?: string | null;
};
export type UploaderItem = {
  journal?: readonly UploaderJournalEntry[] | undefined;
  id: string;
  uploadId: string;
  fileId: string | null;
  fileName: string;
  mimeType?: string | undefined;
  encryption?: UploaderFileInspection | undefined;
  folderId?: string | null | undefined;
  pageCount?: number | undefined;
  status: UploaderItemStatus;
  stage: UploaderStage;
  attempts: number;
  reasonCode: string | null;
  chunkCount: number | null;
  uploadStatus: UploaderUploadStatus;
  totalBytes: number;
  receivedBytes: number;
  createdAt: string;
  updatedAt: string;
};
export type UploaderBatch = {
  id: string;
  status:
    | "pending"
    | "waiting_processing"
    | "running"
    | "completed"
    | "partial"
    | "failed"
    | "blocked"
    | "needs_password"
    | "canceled";
  /** Authoritative start marker, if supplied by the host. */
  processingStartedAt?: string | null | undefined;
  processingStarted?: boolean | undefined;
  total: number;
  finished: number;
  items: readonly UploaderItem[];
  createdAt: string;
};
export type UploaderAdapter = {
  inspectFile?: (file: File, signal: AbortSignal) => Promise<UploaderFileInspection>;
  createBatch(input: {
    files: readonly UploaderDraftFile[];
    idempotencyKey: string;
    signal: AbortSignal;
  }): Promise<{ batch: UploaderBatch; assignments: Readonly<Record<string, string>> }>;
  transfer(input: {
    batchId: string;
    item: UploaderItem;
    file: File;
    signal: AbortSignal;
    onProgress: (receivedBytes: number) => void;
  }): Promise<UploaderBatch>;
  listBatches(signal: AbortSignal): Promise<readonly UploaderBatch[]>;
  getBatch(batchId: string, signal: AbortSignal): Promise<UploaderBatch>;
  startProcessing(batchId: string, signal: AbortSignal): Promise<UploaderBatch>;
  retryItem(batchId: string, itemId: string, signal: AbortSignal): Promise<UploaderBatch>;
  cancelItem(batchId: string, itemId: string, signal: AbortSignal): Promise<UploaderBatch>;
  cancelBatch(batchId: string, signal: AbortSignal): Promise<UploaderBatch>;
  submitPassword(
    batchId: string,
    itemId: string,
    password: string,
    signal: AbortSignal,
  ): Promise<UploaderBatch>;
  subscribe?: (onChange: () => void) => () => void;
};
export type UploaderLimits = {
  maxFiles: number;
  maxBytesPerFile: number;
  /** HTML file-input accept syntax (extensions, MIME types, MIME wildcards). */
  accept?: string;
};
export type UploaderQueueIssue = "empty_file" | "file_too_large" | "file_type" | "too_many_files";
export type UploaderTransfer = {
  status: "pending" | "sending" | "failed";
  receivedBytes: number;
};
export type UploaderQueueState = {
  conversationBatchId: string | null;
  summaryBatchId: string | null;
  refreshing: boolean;
  lastRefreshedAt: string | null;
  draft: readonly UploaderDraftFile[];
  preflight: Readonly<Record<string, UploaderFileInspection | "checking">>;
  batches: readonly UploaderBatch[];
  transfers: Readonly<Record<string, UploaderTransfer>>;
  issues: readonly { id: string; name: string; code: UploaderQueueIssue }[];
  starting: boolean;
  connected: boolean;
  loaded: boolean;
  problem: "start_failed" | "refresh_failed" | "action_failed" | "resume_mismatch" | null;
  pending: Readonly<Record<string, boolean>>;
};
