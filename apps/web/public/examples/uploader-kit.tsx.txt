"use client";

import { UploaderKit, useUploaderKit, useUploaderQueue } from "@features/uploader-kit";
import { Button } from "@packages/ui/components/button";
import { FileSpreadsheet, FileText } from "lucide-react";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";
import { createDemoUploaderAdapter } from "./preview.uploader-adapter";

const example = `import { UploaderKit, useUploaderKit } from "@/src/features/uploader-kit";

function OpenUpload() {
  const { open } = useUploaderKit();
  return <button type="button" onClick={open}>Open upload</button>;
}

<UploaderKit.Provider>
  <UploaderKit.QueueProvider adapter={yourAuthenticatedAdapter}
    limits={{ maxFiles: 20, maxBytesPerFile: 10 * 1024 * 1024 }}>
    <OpenUpload />
    {routeContent}
    <UploaderKit.QueueLayout title="Uploads" description="Choose files and review import progress." />
  </UploaderKit.QueueProvider>
</UploaderKit.Provider>`;

function PreviewContent() {
  const { open, visibility } = useUploaderKit();
  const { addFiles } = useUploaderQueue();
  const [page, setPage] = useState("Overview");
  const sample = (name: string) => {
    addFiles([
      new File(["Synthetic demo content"], name, {
        type: name.endsWith(".pdf") ? "application/pdf" : "text/plain",
      }),
    ]);
    open();
  };
  return (
    <div className="grid gap-3 p-4">
      <p className="text-xs text-muted-foreground">
        Synthetic demo · {page} · {visibility}. No file bytes are read or sent. Demo PDF password:
        demo.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={open}>Open uploader layout</Button>
        <Button variant="outline" onClick={() => sample("sample.txt")}>
          Add sample file
        </Button>
        <Button variant="outline" onClick={() => sample("locked-sample.pdf")}>
          Add locked PDF sample
        </Button>
        <Button variant="outline" onClick={() => sample("retry-sample.txt")}>
          Add interrupted sample
        </Button>
        <Button variant="outline" onClick={() => sample("unsupported-sample.txt")}>
          Add unsupported sample
        </Button>
        <Button
          variant="outline"
          onClick={() => setPage(page === "Overview" ? "Settings" : "Overview")}
        >
          Simulate navigation
        </Button>
      </div>
      <UploaderKit.QueueLayout
        title="Uploads"
        onViewFiles={() => setPage("Files")}
        onViewImportHistory={() => setPage("Import history")}
        description="Choose files and review synthetic import progress."
        renderFileIcon={({ name }) =>
          name.endsWith(".pdf") ? (
            <FileText data-demo-file-icon="pdf" />
          ) : (
            <FileSpreadsheet data-demo-file-icon="other" />
          )
        }
        sheetClassName="overflow-hidden rounded-xl border"
        sheetStyle={{
          position: "fixed",
          top: 16,
          right: 16,
          bottom: 16,
          left: "auto",
          height: "auto",
          width: "min(512px, calc(100vw - 32px))",
          maxWidth: "none",
        }}
      />
    </div>
  );
}
export function UploaderKitPreview() {
  const [adapter] = useState(createDemoUploaderAdapter);
  return (
    <DocsPreview
      title="Persistent uploader workflow"
      code={example}
      filename="uploader.tsx"
      registryItems={["uploader-kit"]}
      consumerAliases
    >
      <UploaderKit.Provider>
        <UploaderKit.QueueProvider adapter={adapter}>
          <PreviewContent />
        </UploaderKit.QueueProvider>
      </UploaderKit.Provider>
    </DocsPreview>
  );
}
