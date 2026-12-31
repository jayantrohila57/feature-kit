"use client";

import { UploaderProvider } from "./uploader.provider";
import { UploaderLayout } from "./uploader-layout";
import { UploaderQueueLayout } from "./uploader-queue";
import { UploaderQueueProvider } from "./uploader-queue.provider";

export { UploaderProvider, useUploaderKit } from "./uploader.provider";
export {
  createUploaderStore,
  type UploaderStore,
  type UploaderVisibility,
  type UploaderWorkStatus,
} from "./uploader.store";
export { UploaderLayout, type UploaderLayoutProps } from "./uploader-layout";
export {
  type UploaderFileIconRenderer,
  type UploaderNavigation,
  UploaderQueueBody,
  UploaderQueueFooter,
  UploaderQueueLayout,
  useUploaderQueueStatus,
} from "./uploader-queue";
export {
  createUploaderQueue,
  defaultUploaderLimits,
  hasBrowserTransfer,
} from "./uploader-queue.controller";
export type { UploaderQueueLabelOverrides, UploaderQueueLabels } from "./uploader-queue.labels";
export { UploaderQueueProvider, useUploaderQueue } from "./uploader-queue.provider";
export type * from "./uploader-queue.types";
export const UploaderKit = {
  Provider: UploaderProvider,
  Layout: UploaderLayout,
  QueueProvider: UploaderQueueProvider,
  QueueLayout: UploaderQueueLayout,
};
