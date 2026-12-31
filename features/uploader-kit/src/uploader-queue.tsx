"use client";

import {
  ArrowRight,
  Check,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleX,
  File,
  Lock,
  RefreshCw,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useUploaderKit } from "./uploader.provider";
import { UploaderLayout, type UploaderLayoutProps } from "./uploader-layout";
import {
  canStartProcessing,
  canViewSummary,
  hasBrowserTransfer,
  isProcessingStarted,
} from "./uploader-queue.controller";
import {
  type UploaderQueueLabelOverrides,
  type UploaderQueueLabels,
  uploaderLabels,
} from "./uploader-queue.labels";
import { useUploaderQueue } from "./uploader-queue.provider";
import { uploaderQueueStatus } from "./uploader-queue.status";
import type {
  UploaderBatch,
  UploaderFileInspection,
  UploaderItem,
  UploaderStage,
  UploaderTransfer,
} from "./uploader-queue.types";

export type UploaderFileIconRenderer = (file: { name: string; mimeType?: string }) => ReactNode;
function FileVisual({
  name,
  mimeType,
  renderFileIcon,
}: {
  name: string;
  mimeType?: string | undefined;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
}) {
  return (
    <span
      aria-hidden="true"
      data-uploader-file-icon
      className="flex size-10 shrink-0 items-center justify-center [&_svg]:size-9! [&_img]:size-9!"
    >
      {renderFileIcon?.({ name, ...(mimeType ? { mimeType } : {}) }) ?? (
        <File className="size-9 text-muted-foreground" />
      )}
    </span>
  );
}

const stages: readonly UploaderStage[] = [
  "upload",
  "verifying",
  "metadata",
  "extracting",
  "indexing",
];
type TraceState = "running" | "error" | "pending" | undefined;
function itemTraceState(item: UploaderItem, transfer?: UploaderTransfer): TraceState {
  if (
    transfer?.status === "failed" ||
    item.status === "failed" ||
    item.status === "blocked" ||
    item.status === "canceled"
  )
    return "error";
  if (transfer?.status === "sending" || item.status === "running") return "running";
  if (["waiting_upload", "queued", "needs_password"].includes(item.status)) return "pending";
  return undefined;
}
function stageTraceState(
  stage: UploaderStage,
  item: UploaderItem,
  transfer?: UploaderTransfer,
): TraceState {
  const index = stages.indexOf(stage);
  const current = stages.indexOf(item.stage);
  if (stage === "upload" && item.uploadStatus === "completed") return undefined;
  if (item.status === "completed" || index < current) return undefined;
  if (index > current) return "pending";
  return itemTraceState(item, transfer);
}
function StateIcon({ state, item }: { state: TraceState; item?: UploaderItem }) {
  if (item?.status === "needs_password") return <Lock className="text-amber-600" />;
  if (item?.status === "canceled") return <CircleX className="text-destructive" />;
  if (state === "running") return <Spinner aria-hidden="true" className="size-3.5" />;
  if (state === "error") return <CircleAlert className="text-destructive" />;
  if (state === "pending") return <Circle />;
  return <CircleCheck className="text-emerald-600" />;
}
function DraftPassword({
  id,
  name,
  labels,
}: {
  id: string;
  name: string;
  labels: UploaderQueueLabels;
}) {
  const { starting, setDraftPassword, hasDraftPassword } = useUploaderQueue();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (starting && input.current) input.current.value = "";
  }, [starting]);
  return (
    <Input
      ref={input}
      type="password"
      autoComplete="new-password"
      maxLength={256}
      aria-label={labels.optionalPassword(name)}
      placeholder={hasDraftPassword(id) ? labels.passwordProvided : labels.optionalPassword(name)}
      disabled={starting}
      onChange={(event) => setDraftPassword(id, event.currentTarget.value)}
      className="mt-1 h-7"
    />
  );
}
function fileTypeLabel(name: string, mimeType?: string) {
  const ext = name.match(/\.([a-z0-9]{1,10})$/i)?.[1];
  if (ext) return ext.toUpperCase();
  if (mimeType === "application/pdf") return "PDF";
  return mimeType || "File";
}
function FileSummary({
  name,
  mimeType,
  size,
  inspection,
  labels,
}: {
  name: string;
  mimeType?: string | undefined;
  size: number;
  inspection?: UploaderFileInspection | "checking" | undefined;
  labels: UploaderQueueLabels;
}) {
  const encryption = isPdf(name, mimeType)
    ? inspection === "checking"
      ? labels.inspecting
      : inspection === "encrypted"
        ? labels.encrypted
        : inspection === "unencrypted"
          ? labels.unencrypted
          : labels.encryptionUnknown
    : null;
  return (
    <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-start">
      <TraceTitle title={name} className="w-full text-[0.8125rem] font-medium text-foreground">
        {name}
      </TraceTitle>
      <span className="flex max-w-full flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
        <span>{labels.formatBytes(size)}</span>
        <span aria-hidden="true">·</span>
        <span className="break-all">{fileTypeLabel(name, mimeType)}</span>
        {encryption && (
          <>
            <span aria-hidden="true">·</span>
            <span>{encryption}</span>
          </>
        )}
      </span>
    </span>
  );
}
function StepLine({
  title,
  state,
  detail,
}: {
  title: string;
  state: TraceState;
  detail?: string | undefined;
}) {
  return (
    <TraceLine {...(state ? { status: state } : {})} className="w-full">
      <TraceIcon>
        <StateIcon state={state} />
      </TraceIcon>
      <TraceTitle>{title}</TraceTitle>
      {detail && (
        <TraceDescription className="ms-auto min-w-24 text-end text-muted-foreground! tabular-nums">
          {detail}
        </TraceDescription>
      )}
    </TraceLine>
  );
}
function isPdf(name: string, mimeType?: string) {
  return mimeType === "application/pdf" || name.toLowerCase().endsWith(".pdf");
}
function FileSelection({
  labels,
  renderFileIcon,
}: {
  labels: UploaderQueueLabels;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
}) {
  const { draft, issues, limits, starting, addFiles, removeFile } = useUploaderQueue();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <div className="grid min-w-0 gap-3">
      <Card
        className="grid min-w-0 gap-3 rounded-md border p-3 ring-0 shadow-none!"
        role="region"
        aria-label={labels.addFiles}
      >
        <input
          ref={input}
          type="file"
          multiple
          accept={limits.accept}
          aria-label={labels.chooseFiles}
          className="sr-only"
          tabIndex={-1}
          disabled={starting}
          onChange={(event) => {
            if (event.currentTarget.files) addFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={starting}
          className={`flex h-auto min-h-36 w-full flex-col items-center justify-center gap-2 whitespace-normal rounded-md border-dashed p-3 text-center ${dragging ? "border-primary bg-accent" : ""}`}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            if (!starting) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!starting) addFiles(event.dataTransfer.files);
          }}
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-muted">
            <Upload aria-hidden="true" className="size-5" />
          </span>
          <span className="text-[0.8125rem] font-medium">{labels.dropFiles}</span>
          <span className="text-xs text-muted-foreground">
            {labels.fileLimits(limits.maxFiles, labels.formatBytes(limits.maxBytesPerFile))}
          </span>
        </Button>
      </Card>
      {draft.length > 0 && (
        <div className="grid gap-1">
          <h3 className="text-xs font-medium">
            {labels.selectedFiles} ({draft.length})
          </h3>
          <ul className="grid min-w-0 gap-2">
            {draft.map((entry) => (
              <li key={entry.id} className="min-w-0">
                <Card className="grid min-w-0 gap-2 rounded-md border p-2 ring-0 shadow-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileVisual
                      name={entry.file.name}
                      mimeType={entry.file.type}
                      renderFileIcon={renderFileIcon}
                    />
                    <div className="min-w-0 flex-1">
                      <FileSummary
                        name={entry.file.name}
                        mimeType={entry.file.type}
                        size={entry.file.size}
                        inspection={entry.inspection}
                        labels={labels}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-6 p-0 text-destructive hover:text-destructive [&_svg]:size-3.5"
                      aria-label={labels.removeFile(entry.file.name)}
                      title={labels.removeFile(entry.file.name)}
                      disabled={starting}
                      onClick={() => removeFile(entry.id)}
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </Button>
                  </div>
                  {entry.inspection === "encrypted" && (
                    <div className="ps-1">
                      <DraftPassword id={entry.id} name={entry.file.name} labels={labels} />
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}
      {issues.length > 0 && (
        <ul role="alert" className="grid gap-1 text-xs text-destructive">
          {issues.map((issue) => (
            <li key={issue.id}>
              {issue.name}: {labels.issue[issue.code]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function PasswordPrompt({
  batchId,
  item,
  labels,
  onCancel,
}: {
  batchId: string;
  item: UploaderItem;
  labels: UploaderQueueLabels;
  onCancel: () => void;
}) {
  const { submitPassword, pending } = useUploaderQueue();
  const { visibility } = useUploaderKit();
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    if (visibility !== "open" && input.current) input.current.value = "";
    return () => {
      if (input.current) input.current.value = "";
    };
  }, [visibility]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = input.current?.value;
    if (!password || pending[item.id]) return;
    if (input.current) input.current.value = "";
    void submitPassword(batchId, item.id, password);
  };
  return (
    <form autoComplete="off" onSubmit={submit} className="grid gap-1.5 py-1">
      <label htmlFor={id} className="text-xs font-medium">
        {labels.password}
      </label>
      <Input
        id={id}
        ref={input}
        type="password"
        autoComplete="new-password"
        maxLength={256}
        required
        disabled={pending[item.id] || pending[batchId]}
        className="h-7 min-w-0 w-full"
      />
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <Button type="submit" className="h-7" disabled={pending[item.id] || pending[batchId]}>
          {pending[item.id] && <Spinner aria-hidden="true" className="size-3.5" />}
          {labels.unlock}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          disabled={pending[item.id] || pending[batchId]}
          onClick={onCancel}
        >
          {labels.cancel}
        </Button>
      </div>
      {item.reasonCode === "PASSWORD_INVALID" && (
        <p role="alert" className="text-xs text-destructive">
          {labels.passwordInvalid}
        </p>
      )}
    </form>
  );
}
function FileActions({
  batchId,
  item,
  transfer,
  labels,
}: {
  batchId: string;
  item: UploaderItem;
  transfer?: UploaderTransfer | undefined;
  labels: UploaderQueueLabels;
}) {
  const { cancelItem, retryItem, resumeItem, pending } = useUploaderQueue();
  const input = useRef<HTMLInputElement>(null);
  const busy = Boolean(pending[item.id] || pending[batchId]);
  const unfinished = item.status !== "completed" && item.status !== "canceled";
  const retry =
    (transfer?.status === "failed" &&
      item.status === "waiting_upload" &&
      ["initiated", "uploading"].includes(item.uploadStatus)) ||
    (item.uploadStatus === "completed" && ["failed", "blocked"].includes(item.status));
  const resume =
    item.status === "waiting_upload" &&
    !transfer &&
    ["initiated", "uploading"].includes(item.uploadStatus);
  if (!retry && !resume && !unfinished) return null;
  return (
    <Card className="flex min-w-0 flex-row flex-wrap items-center gap-1.5 rounded-md border p-2 ring-0 shadow-none!">
      {retry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => void retryItem(batchId, item.id)}
        >
          {labels.retry}
        </Button>
      )}
      {resume && (
        <>
          <input
            ref={input}
            type="file"
            aria-label={labels.resume}
            tabIndex={-1}
            className="sr-only"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void resumeItem(batchId, item.id, file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            {labels.resume}
          </Button>
        </>
      )}
      {unfinished && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          disabled={busy}
          onClick={() => void cancelItem(batchId, item.id)}
        >
          {labels.cancel}
        </Button>
      )}
    </Card>
  );
}
function DeferredPassword({
  batchId,
  item,
  labels,
}: {
  batchId: string;
  item: UploaderItem;
  labels: UploaderQueueLabels;
}) {
  const [open, setOpen] = useState(false);
  const { cancelItem, pending } = useUploaderQueue();
  const busy = Boolean(pending[item.id] || pending[batchId]);
  const cancel = () => void cancelItem(batchId, item.id);
  return (
    <Card
      data-uploader-password-attention
      className="grid min-w-0 gap-2 rounded-md border border-amber-600/40 p-2 ring-0 shadow-none!"
    >
      <div className="grid min-w-0 gap-1">
        <p className="flex items-center gap-1.5 text-xs font-medium">
          <Lock aria-hidden="true" className="size-3.5 shrink-0 text-amber-600" />
          {labels.passwordRequired}
        </p>
        <p className="text-xs text-muted-foreground">{labels.passwordRequiredDescription}</p>
      </div>
      {open ? (
        <PasswordPrompt batchId={batchId} item={item} labels={labels} onCancel={cancel} />
      ) : (
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => setOpen(true)}
          >
            {labels.resumeProcessing}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            disabled={busy}
            onClick={cancel}
          >
            {labels.cancel}
          </Button>
        </div>
      )}
    </Card>
  );
}
function VerifiedUploadDetail({
  batchId,
  item,
  labels,
}: {
  batchId: string;
  item: UploaderItem;
  labels: UploaderQueueLabels;
}) {
  const { cancelItem, pending } = useUploaderQueue();
  const ready = item.status === "waiting_processing";
  return (
    <Card
      data-uploader-verified-upload
      className="grid min-w-0 gap-1.5 rounded-md border p-2 ring-0 shadow-none!"
    >
      <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium">
        <CircleCheck aria-hidden="true" className="size-3.5 shrink-0 text-emerald-600" />
        {labels.verificationStored}
      </p>
      <p className="text-xs text-muted-foreground">{labels.verificationStoredDescription}</p>
      <p className="text-xs text-muted-foreground tabular-nums">
        {labels.uploadBytes(
          labels.formatBytes(item.receivedBytes),
          labels.formatBytes(item.totalBytes),
        )}
      </p>
      {ready && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="justify-self-start text-destructive hover:text-destructive"
          disabled={pending[item.id] || pending[batchId]}
          onClick={() => void cancelItem(batchId, item.id)}
        >
          {labels.cancel}
        </Button>
      )}
    </Card>
  );
}
function ItemTrace({
  batchId,
  item,
  transfer,
  labels,
  renderFileIcon,
  phase,
}: {
  batchId: string;
  item: UploaderItem;
  transfer?: UploaderTransfer | undefined;
  labels: UploaderQueueLabels;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
  phase: "upload" | "processing";
}) {
  const { preflight } = useUploaderQueue();
  const inspection =
    item.encryption ?? (item.status === "needs_password" ? "encrypted" : preflight[item.id]);
  const state =
    phase === "upload" && item.uploadStatus === "completed"
      ? undefined
      : itemTraceState(item, transfer);
  const received = Math.max(item.receivedBytes, transfer?.receivedBytes ?? 0);
  const bytes = Math.min(item.totalBytes, received);
  return (
    <Card className="min-w-0 gap-0 rounded-md border p-0 ring-0 shadow-xs">
      <TraceCollapsible defaultOpen={item.status !== "completed" && item.status !== "canceled"}>
        <TraceCollapsibleTrigger className="w-full! min-w-0 p-2">
          <TraceLine
            {...(state ? { status: state } : {})}
            className="w-full! min-w-0 flex-1 data-[status=pending]:opacity-100!"
            style={{ display: "grid", gridTemplateColumns: "40px minmax(0,1fr) minmax(0,35%)" }}
          >
            <FileVisual
              name={item.fileName}
              mimeType={item.mimeType}
              renderFileIcon={renderFileIcon}
            />
            <FileSummary
              name={item.fileName}
              mimeType={item.mimeType}
              size={item.totalBytes}
              inspection={inspection}
              labels={labels}
            />
            <TraceDescription
              className={`w-full min-w-0 whitespace-normal break-words text-end tabular-nums ${state === "error" ? "text-destructive!" : "text-muted-foreground!"}`}
            >
              {phase === "upload" && item.uploadStatus === "completed"
                ? labels.uploaded
                : transfer?.status === "failed"
                  ? labels.itemStatus.failed
                  : item.status === "needs_password"
                    ? labels.pendingProcessing
                    : transfer?.status === "sending"
                      ? labels.uploading
                      : labels.itemStatus[item.status]}
              {item.stage === "upload" && item.totalBytes > 0 && transfer?.status === "sending" && (
                <span className="block tabular-nums">
                  {Math.round((bytes / item.totalBytes) * 100)}%
                </span>
              )}
            </TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="m-0 border-0 px-2 pb-2">
          <div data-uploader-trace className="min-w-0 border-t pt-1">
            <Trace className="relative grid! min-w-0 gap-0!">
              {stages
                .filter((stage) =>
                  phase === "upload"
                    ? stage === "upload" ||
                      (stage === "verifying" &&
                        (item.uploadStatus === "completed" || item.stage === "verifying"))
                    : stage !== "upload" &&
                      (stage === item.stage || item.journal?.some((j) => j.stage === stage)),
                )
                .map((stage) => {
                  const isCurrent =
                    stage === item.stage &&
                    (phase === "processing" ||
                      (item.status !== "queued" && item.status !== "running") ||
                      item.uploadStatus !== "completed");
                  const verifiedUpload =
                    phase === "upload" &&
                    stage === "verifying" &&
                    item.uploadStatus === "completed";
                  // The worker's distinct permanent-object verification belongs only to processing.
                  const events = (
                    phase === "upload" && stage === "verifying" ? [] : (item.journal ?? [])
                  )
                    .filter((j) => j.stage === stage)
                    .slice()
                    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
                  const latest = events.at(-1);
                  const past = stages.indexOf(stage) < stages.indexOf(item.stage);
                  const step = verifiedUpload
                    ? undefined
                    : past && latest
                      ? latest.status === "skipped"
                        ? "pending"
                        : undefined
                      : stageTraceState(stage, item, transfer);
                  const detail = verifiedUpload
                    ? labels.journalStatus.completed
                    : isCurrent && item.status === "canceled"
                      ? labels.itemStatus.canceled
                      : stage === "upload"
                        ? labels.uploadBytes(
                            labels.formatBytes(bytes),
                            labels.formatBytes(item.totalBytes),
                          )
                        : stage === "indexing" && item.chunkCount !== null
                          ? labels.indexedChunks(item.chunkCount)
                          : isCurrent && item.status === "needs_password"
                            ? labels.passwordRequired
                            : past && latest
                              ? latest.status === "skipped"
                                ? labels.skipped
                                : labels.journalStatus.completed
                              : latest
                                ? labels.journalStatus[latest.status]
                                : step === "running"
                                  ? labels.journalStatus.running
                                  : step === "error"
                                    ? labels.journalStatus.failed
                                    : step === "pending"
                                      ? labels.itemStatus[item.status]
                                      : labels.journalStatus.completed;
                  const stageLabel = labels.stage[stage];
                  return (
                    <TraceCollapsible
                      key={stage}
                      defaultOpen={isCurrent}
                      data-uploader-stage-segment
                      className="relative w-full! min-w-0 p-2 before:pointer-events-none before:absolute before:top-0 before:start-[14px] before:h-1.5 before:w-px before:bg-border first:before:hidden after:pointer-events-none after:absolute after:top-[24px] after:bottom-0 after:start-[14px] after:w-px after:bg-border last:after:hidden"
                    >
                      <TraceCollapsibleTrigger className="w-full! min-w-0">
                        <TraceLine
                          {...(step ? { status: step } : {})}
                          className="w-full! min-w-0 flex-1 data-[status=pending]:opacity-100!"
                          style={{
                            display: "grid",
                            gridTemplateColumns: "minmax(0,1fr) minmax(0,40%)",
                            alignItems: "start",
                          }}
                        >
                          <span className="flex min-w-0 items-start gap-1.5">
                            <TraceIcon
                              data-uploader-stage-icon
                              className="relative z-10 rounded-full bg-card"
                            >
                              <StateIcon state={step} {...(isCurrent ? { item } : {})} />
                            </TraceIcon>
                            <TraceTitle
                              className="min-w-0 wrap-break-word whitespace-normal text-foreground"
                              style={{
                                whiteSpace: "normal",
                                overflow: "visible",
                                textOverflow: "clip",
                              }}
                            >
                              {stageLabel}
                            </TraceTitle>
                          </span>
                          <TraceDescription
                            className={`min-w-0 whitespace-normal break-words text-end tabular-nums ${step === "error" ? "text-destructive!" : "text-muted-foreground!"}`}
                          >
                            {detail}
                          </TraceDescription>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent className="ms-2 min-w-0 ps-2">
                        <div className="grid min-w-0 grid-cols-1 gap-2">
                          {stage === "upload" &&
                            item.stage === "upload" &&
                            item.uploadStatus !== "completed" && (
                              <progress
                                max={item.totalBytes}
                                value={bytes}
                                aria-label={labels.stage.upload}
                                className="ms-5 h-1 w-[calc(100%_-_20px)] accent-primary"
                              />
                            )}
                          {verifiedUpload && (
                            <VerifiedUploadDetail batchId={batchId} item={item} labels={labels} />
                          )}
                          {events.length > 0 && (
                            <div
                              data-uploader-journal-details
                              className="grid min-w-0 grid-cols-1 gap-1.5 ps-2"
                            >
                              {events.map((j) => (
                                <div
                                  key={j.id}
                                  data-uploader-journal-event
                                  className="grid min-w-0 grid-cols-1 gap-0.5 text-xs"
                                >
                                  <span className="min-w-0 wrap-break-word font-medium">
                                    {labels.journalStep(j.substep, stage)}
                                  </span>
                                  <span className="flex flex-wrap gap-x-1 text-muted-foreground tabular-nums">
                                    {labels.journalStatus[j.status]} ·{" "}
                                    {labels.formatTime(j.timestamp)}
                                    {j.attempt !== undefined
                                      ? ` · ${labels.attempt(j.attempt)}`
                                      : ""}
                                    {j.durationMs != null
                                      ? ` · ${labels.formatDuration(j.durationMs)}`
                                      : ""}
                                  </span>
                                  {(j.detail || j.reasonCode) && (
                                    <span className="wrap-break-word text-muted-foreground">
                                      {j.detail ?? labels.reason(j.reasonCode ?? "")}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                          {isCurrent && item.status === "needs_password" && (
                            <div className="min-w-0">
                              <DeferredPassword batchId={batchId} item={item} labels={labels} />
                            </div>
                          )}
                          {isCurrent && !verifiedUpload && item.status !== "needs_password" && (
                            <div className="min-w-0 space-y-2">
                              {item.reasonCode &&
                                ![
                                  "PASSWORD_INVALID",
                                  "PASSWORD_REQUIRED",
                                  "PASSWORD_RESUME",
                                ].includes(item.reasonCode) && (
                                  <p className="mt-1 text-xs text-muted-foreground" role="status">
                                    {labels.reason(item.reasonCode)}
                                  </p>
                                )}
                              {transfer?.status === "failed" && (
                                <p className="mt-1 text-xs text-destructive" role="alert">
                                  {labels.transferFailed}
                                </p>
                              )}
                              <FileActions
                                batchId={batchId}
                                item={item}
                                transfer={transfer}
                                labels={labels}
                              />
                            </div>
                          )}
                        </div>
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  );
                })}
              {phase === "processing" && item.status === "completed" && (
                <div
                  data-uploader-stage-segment
                  className="relative min-w-0 p-2 before:absolute before:top-0 before:start-[14px] before:h-1.5 before:w-px before:bg-border"
                >
                  <StepLine title={labels.processingCompleted} state={undefined} />
                </div>
              )}
            </Trace>
          </div>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Card>
  );
}
function batchActive(
  batch: UploaderBatch,
  transfers: Readonly<Record<string, UploaderTransfer>>,
  pending?: Readonly<Record<string, boolean>>,
) {
  return (
    Boolean(pending?.[batch.id]) ||
    batch.items.some(
      (i) =>
        pending?.[i.id] ||
        i.status === "queued" ||
        i.status === "running" ||
        transfers[i.id]?.status === "pending" ||
        transfers[i.id]?.status === "sending",
    )
  );
}
function BatchSummary({
  batch,
  transfers,
  labels,
  onViewFiles,
  onViewImportHistory,
}: {
  batch: UploaderBatch;
  transfers: Readonly<Record<string, UploaderTransfer>>;
  labels: UploaderQueueLabels;
} & UploaderNavigation) {
  const { newConversation } = useUploaderQueue();
  const { dismiss } = useUploaderKit();
  const count = (predicate: (i: UploaderItem) => boolean) => batch.items.filter(predicate).length;
  const values = [
    [labels.uploaded, count((i) => i.uploadStatus === "completed")],
    [labels.processed, count((i) => i.status === "completed")],
    [labels.pendingPassword, count((i) => i.status === "needs_password")],
    [
      labels.pendingUpload,
      count((i) => i.status === "waiting_upload" && transfers[i.id]?.status !== "failed"),
    ],
    [labels.canceled, count((i) => i.status === "canceled")],
    [
      labels.failed,
      count(
        (i) =>
          i.status === "failed" || i.status === "blocked" || transfers[i.id]?.status === "failed",
      ),
    ],
  ] as const;
  return (
    <Card
      className="grid min-w-0 gap-3 rounded-md border p-3 ring-0 shadow-none!"
      aria-label={labels.summary}
    >
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
        {values.map(([label, value]) => (
          <div className="flex justify-between gap-2 text-xs" key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd
              className={`font-medium tabular-nums ${value > 0 && label === labels.canceled ? "text-destructive" : ""}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        {batch.items.every((i) => i.status === "completed")
          ? labels.summaryComplete
          : batch.items.some(
                (i) =>
                  i.status === "needs_password" ||
                  i.status === "waiting_upload" ||
                  i.status === "waiting_processing",
              )
            ? labels.summaryPending
            : labels.summaryIssues}
      </p>
      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        {onViewFiles && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              dismiss(false);
              onViewFiles(batch.id);
            }}
          >
            {labels.viewFiles}
          </Button>
        )}
        {onViewImportHistory && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              dismiss(false);
              onViewImportHistory(batch.id);
            }}
          >
            {labels.viewImportHistory}
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={newConversation}>
          {labels.uploadMore}
        </Button>
        <Button
          size="sm"
          className="ms-auto"
          onClick={() => {
            dismiss(false);
            newConversation();
          }}
        >
          {labels.doneAction}
        </Button>
      </div>
    </Card>
  );
}
function ConversationStep({
  number,
  title,
  stepName,
  next,
  state,
  statusLabel,
  current,
  children,
}: {
  number: number;
  title: string;
  stepName: string;
  next?: boolean;
  state: "completed" | "current" | "attention" | "error";
  statusLabel: string;
  current?: boolean;
  children: ReactNode;
}) {
  const cleanTitle = title.trim().startsWith(stepName.trim())
    ? title
        .trim()
        .slice(stepName.trim().length)
        .replace(/^[ .·:—–-]+/, "")
    : title.includes(" · ")
      ? title.split(" · ").slice(1).join(" · ")
      : title;
  const heading = cleanTitle || title;
  return (
    <section
      data-uploader-step={number}
      data-step-state={state}
      aria-label={`${stepName} · ${heading}: ${statusLabel}`}
      {...((current ?? state === "current") ? { "aria-current": "step" as const } : {})}
      className="grid min-w-0 grid-cols-[clamp(40px,11%,54px)_18px_minmax(0,1fr)] gap-1.5"
    >
      <span
        data-uploader-step-number
        className="min-w-0 truncate self-start text-xs font-medium leading-5 text-foreground"
        title={stepName}
      >
        {stepName}
      </span>
      <div className="relative flex justify-center">
        <span
          aria-hidden="true"
          data-uploader-step-icon
          className={`relative z-10 mt-px flex size-[18px] items-center justify-center bg-background ${
            state === "completed"
              ? "text-emerald-600"
              : state === "attention"
                ? "text-amber-600"
                : state === "error"
                  ? "text-destructive"
                  : "text-primary"
          }`}
        >
          {state === "completed" ? (
            <Check className="size-4" />
          ) : state === "attention" ? (
            <TriangleAlert className="size-4" />
          ) : state === "error" ? (
            <X className="size-4" />
          ) : (
            <ArrowRight className="size-4" />
          )}
        </span>
        {(next || (current ?? state === "current")) && (
          <span
            aria-hidden="true"
            data-uploader-connector={state === "completed" ? "solid" : "dashed"}
            className={`pointer-events-none absolute top-[22px] start-1/2 w-0 border-s border-border ${next ? "bottom-[-14px]" : "bottom-0"} ${state === "completed" ? "border-solid" : "border-dashed"}`}
          />
        )}
      </div>
      <div className="grid min-w-0 content-start gap-2">
        <h3 className="flex min-h-5 min-w-0 flex-wrap items-center justify-between gap-x-2 text-sm font-semibold">
          <span className="min-w-0">{heading}</span>
          <span
            className={`text-xs font-normal ${state === "completed" ? "text-emerald-600" : state === "attention" ? "text-amber-600" : state === "error" ? "text-destructive" : "text-muted-foreground"}`}
          >
            {statusLabel}
          </span>
        </h3>
        {children}
      </div>
    </section>
  );
}
function ConversationBatch({
  batch,
  labels,
  renderFileIcon,
  onViewFiles,
  onViewImportHistory,
}: {
  batch: UploaderBatch;
  labels: UploaderQueueLabels;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
} & UploaderNavigation) {
  const queue = useUploaderQueue();
  const { transfers, cancelBatch, pending, connected, summaryBatchId } = queue;
  const active = batchActive(batch, transfers, pending);
  const processingStarted = isProcessingStarted(batch);
  const summary = summaryBatchId === batch.id && canViewSummary(batch, queue);
  const uploaded = batch.items.filter((i) => i.uploadStatus === "completed").length;
  const uploadPending =
    batch.items.some((i) => i.status === "waiting_upload") || hasBrowserTransfer(queue);
  const uploadState =
    processingStarted || summary
      ? uploaded === batch.total
        ? "completed"
        : batch.items.every((i) => i.status === "canceled")
          ? "error"
          : "attention"
      : uploadPending
        ? "current"
        : uploaded < batch.total
          ? batch.items.every((i) => i.status === "canceled")
            ? "error"
            : "attention"
          : "current";
  const canceled = batch.items.filter((i) => i.status === "canceled").length;
  const failed = batch.items.filter(
    (i) => i.status === "failed" || i.status === "blocked" || transfers[i.id]?.status === "failed",
  ).length;
  const processed = batch.items.filter((i) => i.status === "completed").length;
  const outstanding = batch.total - processed;
  const canceledOnly = outstanding > 0 && canceled === outstanding;
  const finalState = failed || canceledOnly ? "error" : outstanding ? "attention" : "completed";
  const finalLabel = canceledOnly
    ? `${labels.itemStatus.canceled} (${canceled})`
    : outstanding
      ? labels.attentionCount(outstanding)
      : labels.journalStatus.completed;
  return (
    <div className="grid min-w-0 gap-4">
      <ConversationStep
        number={1}
        stepName={labels.cardStep(1)}
        title={labels.selectStep}
        next={processingStarted || summary}
        current={!processingStarted && !summary}
        state={uploadState}
        statusLabel={
          uploaded === 0 && canceled === batch.total
            ? `${labels.itemStatus.canceled} (${canceled})`
            : `${labels.uploaded} (${uploaded}/${batch.total})`
        }
      >
        <section aria-label={labels.selectedFiles} className="grid min-w-0 gap-1">
          <h3 className="text-xs font-medium">
            {labels.selectedFiles} ({batch.total})
          </h3>
          <ul className="grid min-w-0 gap-2">
            {batch.items.map((item) => (
              <li key={item.id} className="min-w-0">
                <ItemTrace
                  key={item.id}
                  batchId={batch.id}
                  item={item}
                  transfer={transfers[item.id]}
                  labels={labels}
                  renderFileIcon={renderFileIcon}
                  phase="upload"
                />
              </li>
            ))}
          </ul>
        </section>
      </ConversationStep>
      {processingStarted && (
        <ConversationStep
          number={2}
          stepName={labels.cardStep(2)}
          title={labels.processStep}
          next={summary}
          current={!summary}
          state={active ? "current" : summary ? finalState : outstanding ? finalState : "current"}
          statusLabel={active ? labels.journalStatus.running : finalLabel}
        >
          <div className="grid min-w-0 gap-2">
            {(
              [
                {
                  key: "processing",
                  statuses: ["queued", "running"],
                  title: labels.itemStatus.running,
                },
                {
                  key: "attention",
                  statuses: ["needs_password", "blocked", "waiting_processing", "waiting_upload"],
                  title: labels.pendingProcessing,
                },
                { key: "completed", statuses: ["completed"], title: labels.itemStatus.completed },
                { key: "failed", statuses: ["failed"], title: labels.itemStatus.failed },
                { key: "canceled", statuses: ["canceled"], title: labels.itemStatus.canceled },
              ] as const
            ).flatMap((group) => {
              const items = batch.items.filter(
                (item) =>
                  item.uploadStatus === "completed" &&
                  (group.statuses as readonly string[]).includes(item.status),
              );
              return items.length
                ? [
                    <h4
                      key={`heading-${group.key}`}
                      data-uploader-status-group={group.key}
                      className={`text-[11px] font-medium ${group.key === "canceled" || group.key === "failed" ? "text-destructive" : "text-muted-foreground"}`}
                    >
                      {group.title} ({items.length})
                    </h4>,
                    ...items.map((item) => (
                      <ItemTrace
                        phase="processing"
                        key={item.id}
                        batchId={batch.id}
                        item={item}
                        transfer={transfers[item.id]}
                        labels={labels}
                        renderFileIcon={renderFileIcon}
                      />
                    )),
                  ]
                : [];
            })}
          </div>
        </ConversationStep>
      )}
      {!connected && (
        <p role="status" className="text-xs text-muted-foreground">
          {labels.disconnected}
        </p>
      )}
      {active && (
        <Button
          variant="ghost"
          size="sm"
          className="justify-self-start text-destructive"
          type="button"
          disabled={pending[batch.id]}
          onClick={() => void cancelBatch(batch.id)}
        >
          {labels.cancelBatch}
        </Button>
      )}
      {summary && (
        <ConversationStep
          number={3}
          stepName={labels.cardStep(3)}
          title={labels.summary}
          state={finalState}
          statusLabel={finalLabel}
        >
          <BatchSummary
            batch={batch}
            transfers={transfers}
            labels={labels}
            onViewFiles={onViewFiles}
            onViewImportHistory={onViewImportHistory}
          />
        </ConversationStep>
      )}
    </div>
  );
}
export function UploaderQueueBody({
  labels: overrides,
  renderFileIcon,
  onViewFiles,
  onViewImportHistory,
}: {
  labels?: UploaderQueueLabelOverrides | undefined;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
} & UploaderNavigation = {}) {
  const labels = uploaderLabels(overrides);
  const { conversationBatchId, batches, problem, draft, starting } = useUploaderQueue();
  const batch = batches.find((b) => b.id === conversationBatchId);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = content.current;
    const scroll = node?.parentElement;
    if (!node || !scroll) return;
    let follow = true;
    const previousMask = scroll.style.maskImage;
    const previousLeadingSpace = node.style.getPropertyValue("--uploader-leading-space");
    const syncSpace = () =>
      node.style.setProperty(
        "--uploader-leading-space",
        `${Math.round(scroll.clientHeight / 2)}px`,
      );
    syncSpace();
    const updateFade = () => {
      const top = scroll.scrollTop > 1;
      const bottom = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop > 1;
      scroll.style.maskImage =
        top || bottom
          ? `linear-gradient(to bottom, ${top ? "transparent 0px, black 10px" : "black 0px"}, ${bottom ? "black calc(100% - 10px), transparent 100%" : "black 100%"})`
          : previousMask;
    };
    const onScroll = () => {
      follow = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 48;
      updateFade();
    };
    const observer = new ResizeObserver(() => {
      syncSpace();
      if (follow) scroll.scrollTop = scroll.scrollHeight;
      updateFade();
    });
    scroll.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(node);
    observer.observe(scroll);
    updateFade();
    return () => {
      scroll.removeEventListener("scroll", onScroll);
      observer.disconnect();
      scroll.style.maskImage = previousMask;
      if (previousLeadingSpace)
        node.style.setProperty("--uploader-leading-space", previousLeadingSpace);
      else node.style.removeProperty("--uploader-leading-space");
    };
  }, []);
  const message =
    problem === "start_failed"
      ? labels.startFailed
      : problem === "action_failed"
        ? labels.actionFailed
        : problem === "resume_mismatch"
          ? labels.resumeMismatch
          : null;
  return (
    <div
      ref={content}
      className="flex min-h-full min-w-0 flex-col justify-end gap-3 [&_[data-slot=trace]]:gap-1.5 [&_[data-slot=trace-line]]:gap-2 [&_[data-slot=trace-line]]:text-xs [&_[data-slot=trace-icon]]:size-3.5"
    >
      <div
        aria-hidden="true"
        data-uploader-leading-space
        className="shrink-0"
        style={{ height: "var(--uploader-leading-space, 0px)" }}
      />
      {batch ? (
        <ConversationBatch
          batch={batch}
          labels={labels}
          renderFileIcon={renderFileIcon}
          onViewFiles={onViewFiles}
          onViewImportHistory={onViewImportHistory}
        />
      ) : (
        <ConversationStep
          number={1}
          stepName={labels.cardStep(1)}
          title={labels.selectStep}
          state="current"
          statusLabel={
            starting
              ? labels.preparing
              : draft.length
                ? `${labels.selectedFiles} (${draft.length})`
                : labels.ready
          }
        >
          <FileSelection labels={labels} renderFileIcon={renderFileIcon} />
        </ConversationStep>
      )}
      {message && (
        <p role="alert" className="text-xs text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
export type UploaderNavigation = {
  onViewFiles?: ((batchId: string) => void) | undefined;
  onViewImportHistory?: ((batchId: string) => void) | undefined;
};
export function UploaderQueueFooter({
  labels: overrides,
}: { labels?: UploaderQueueLabelOverrides | undefined } & UploaderNavigation = {}) {
  const labels = uploaderLabels(overrides),
    queue = useUploaderQueue();
  const batch = queue.batches.find((b) => b.id === queue.conversationBatchId);
  const busy = hasBrowserTransfer(queue);
  if (batch && queue.summaryBatchId === batch.id && canViewSummary(batch, queue)) return null;
  if (batch) {
    const ready = canStartProcessing(batch, queue);
    const review = canViewSummary(batch, queue);
    const unresolved = batch.items.some((i) => i.status !== "completed");
    const passwordCount = batch.items.filter((i) => i.status === "needs_password").length;
    const otherCount = batch.items.filter(
      (i) => i.status !== "completed" && i.status !== "needs_password",
    ).length;
    if (!ready && !review) {
      if (queue.pending[batch.id] && !isProcessingStarted(batch))
        return (
          <div className="flex justify-end border-t p-3 sm:px-4">
            <Button type="button" disabled>
              <Spinner aria-hidden="true" className="size-3.5" />
              {labels.startProcessing}
            </Button>
          </div>
        );
      return null;
    }
    return (
      <div className="grid gap-2 border-t p-3 sm:px-4">
        {review && unresolved && (
          <p className="text-xs text-muted-foreground">
            {labels.deferSummaryNotice(passwordCount, otherCount)}
          </p>
        )}
        <Button
          type="button"
          className="justify-self-end"
          onClick={() =>
            ready ? void queue.startProcessing(batch.id) : queue.viewSummary(batch.id)
          }
        >
          {ready ? labels.startProcessing : labels.continueSummary}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    );
  }
  return (
    <div className="mt-auto flex items-center justify-between gap-2 border-t p-3 sm:px-4">
      <span className="text-xs text-muted-foreground" aria-live="polite">
        {queue.starting
          ? labels.preparing
          : queue.draft.length > 0
            ? `${labels.selectedFiles} (${queue.draft.length})`
            : ""}
      </span>
      <Button
        type="button"
        disabled={
          busy ||
          !queue.draft.length ||
          queue.draft.some((entry) => entry.inspection === "checking")
        }
        onClick={() => void queue.start()}
      >
        {queue.starting && <Spinner aria-hidden="true" className="size-3.5" />}
        {labels.start}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}
export function useUploaderQueueStatus(overrides?: UploaderQueueLabelOverrides) {
  const queue = useUploaderQueue();
  return uploaderQueueStatus(queue, uploaderLabels(overrides));
}
function UploaderRefreshAction({
  labels: overrides,
}: {
  labels?: UploaderQueueLabelOverrides | undefined;
}) {
  const labels = uploaderLabels(overrides);
  const queue = useUploaderQueue();
  const batch = queue.batches.find((b) => b.id === queue.conversationBatchId);
  const description = useId();
  const lastUpdate = batch?.items.reduce(
    (latest, item) => (item.updatedAt.localeCompare(latest) > 0 ? item.updatedAt : latest),
    batch.createdAt,
  );
  const failed = queue.problem === "refresh_failed";
  const status = queue.refreshing
    ? labels.loading
    : failed
      ? labels.refreshFailed
      : queue.lastRefreshedAt
        ? `${labels.lastRefresh}: ${new Date(queue.lastRefreshedAt).toLocaleTimeString()}`
        : "";
  const title = [
    labels.refresh,
    lastUpdate ? `${labels.lastUpdate}: ${labels.formatTime(lastUpdate)}` : "",
    status,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <span className="inline-flex">
      <Button
        data-uploader-refresh
        type="button"
        variant="ghost"
        size="icon-sm"
        className={`size-6 p-0 [&_svg]:size-3.5 ${failed ? "text-destructive" : ""}`}
        aria-label={labels.refresh}
        aria-describedby={description}
        title={title}
        disabled={queue.refreshing}
        aria-busy={queue.refreshing}
        onClick={() => void queue.refreshNow()}
      >
        {queue.refreshing ? (
          <Spinner aria-hidden="true" className="size-3.5" />
        ) : failed ? (
          <CircleAlert aria-hidden="true" className="size-3.5" />
        ) : (
          <RefreshCw aria-hidden="true" className="size-3.5" />
        )}
      </Button>
      <span id={description} className="sr-only" aria-live="polite">
        {status}
      </span>
    </span>
  );
}
export function UploaderQueueLayout({
  labels,
  renderFileIcon,
  onViewFiles,
  onViewImportHistory,
  ...props
}: Omit<UploaderLayoutProps, "status" | "children" | "footer"> & {
  labels?: UploaderQueueLabelOverrides | undefined;
  renderFileIcon?: UploaderFileIconRenderer | undefined;
} & UploaderNavigation) {
  const status = useUploaderQueueStatus(labels);
  return (
    <UploaderLayout
      {...props}
      status={status}
      headerAction={<UploaderRefreshAction labels={labels} />}
      stepLabel={props.stepLabel ?? uploaderLabels(labels).completedItems}
      bodyClassName={props.bodyClassName ?? "px-3 pb-3 sm:px-4"}
      footer={
        <UploaderQueueFooter
          labels={labels}
          onViewFiles={onViewFiles}
          onViewImportHistory={onViewImportHistory}
        />
      }
    >
      <UploaderQueueBody
        labels={labels}
        renderFileIcon={renderFileIcon}
        onViewFiles={onViewFiles}
        onViewImportHistory={onViewImportHistory}
      />
    </UploaderLayout>
  );
}
