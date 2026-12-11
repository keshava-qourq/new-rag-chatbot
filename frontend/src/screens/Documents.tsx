import * as React from "react";

import { api } from "@/api/client";
import { DataList } from "@/blocks";
import type { ListItem } from "@/blocks/data-list";
import { Button } from "@/lib/ui";

type UploadedDocument = {
  id: string;
  fileName: string;
  format: string;
  status: string;
  uploadedAt: string;
};

type ListState = "loading" | "error" | "ready";

const FORMAT_LABEL: Record<string, string> = {
  pdf: "PDF",
  doc: "Word",
  docx: "Word",
  txt: "Plain text",
  md: "Markdown",
};

const STATUS_LABEL: Record<string, string> = {
  processing: "Queued for indexing",
  indexed: "Indexed",
  failed: "Failed",
};

// Documents (US-006): a content manager uploads a PDF, Word, plain text or Markdown
// file. It is stored and queued for background indexing (NFR-001) and appears in the
// list below with its status (AC-009). A file in an unsupported format is rejected and
// the error names the formats that are supported (AC-010).
export default function Screen() {
  const [documents, setDocuments] = React.useState<UploadedDocument[]>([]);
  const [listState, setListState] = React.useState<ListState>("loading");
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState("");

  const load = React.useCallback(() => {
    setListState("loading");
    void (async () => {
      const { data, error } = await api.GET("/documents");
      if (error || !data) {
        setListState("error");
        return;
      }
      setDocuments(data.documents);
      setListState("ready");
    })();
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const onFileChosen = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError("");
    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    const { data, error } = await api.POST("/documents", { body: body as never });
    setUploading(false);
    if (error || !data) {
      const rawDetail = (error as { detail?: unknown } | undefined)?.detail;
      const detail = typeof rawDetail === "string" ? rawDetail : undefined;
      setUploadError(detail || "We could not upload that file.");
      return;
    }
    setDocuments((docs) => [data, ...docs]);
  };

  const items: ListItem[] = documents.map((doc) => ({
    id: doc.id,
    title: doc.fileName,
    subtitle: FORMAT_LABEL[doc.format] ?? doc.format,
    meta: doc.uploadedAt,
    // AC-011 / AC-012: the document's current indexing status (processing, indexed or
    // failed) is always shown alongside it in the list.
    badge: STATUS_LABEL[doc.status] ?? doc.status,
  }));

  const effectiveState: "loading" | "empty" | "ready" =
    listState === "ready" && items.length === 0 ? "empty" : (listState as "loading" | "ready");

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
      <p className="mt-1 text-sm text-slate-500">
        Upload a PDF, Word, plain text or Markdown file. It is stored and queued for indexing in the
        background.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <label htmlFor="document-file" className="text-sm font-medium text-slate-900">
          Upload a document
        </label>
        <input
          id="document-file"
          type="file"
          onChange={(event) => {
            void onFileChosen(event);
          }}
          disabled={uploading}
        />
        {uploading ? (
          <span role="status" className="text-sm text-slate-500">
            Uploading…
          </span>
        ) : null}
      </div>

      {uploadError ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {uploadError}
        </p>
      ) : null}

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Corpus</h2>
        <div className="mt-3">
          {listState === "error" ? (
            <div role="alert" className="space-y-3 text-sm text-slate-700">
              <p>The document list did not load.</p>
              <Button type="button" variant="secondary" onClick={load}>
                Try again
              </Button>
            </div>
          ) : (
            <DataList
              items={items}
              state={effectiveState}
              emptyText="No documents yet. Upload one above to get started."
            />
          )}
        </div>
      </div>
    </div>
  );
}
