// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataForm, DataList } from "@/blocks";

const { Button, Switch, Empty } = UI;

const { Plus, Users, FileText, Trash, Upload, AlertCircle, CheckCircle } = Icons;

const ALLOWED = ["pdf", "docx", "doc", "txt", "md"];
const MAX_MB = 25;
const TYPE_LABEL = { pdf: "PDF", docx: "Word", doc: "Word", txt: "Plain text", md: "Markdown" };
const ROLES = [
  { key: "grid_ops", name: "Grid Operations" },
  { key: "field_crew", name: "Field Crew" },
  { key: "compliance", name: "Compliance" },
  { key: "all_staff", name: "All staff" },
];
const DOCS = [
  {
    id: "d-4821",
    title: "Switching Order Procedure SOP-114",
    file_type: "pdf",
    status: "indexed",
    version: 3,
    chunks: 142,
    uploaded_by: "Dana Whitfield",
    updated_at: "8 Dec 2026",
    s3_key: "corpus/sop-114-v3.pdf",
    roles: ["Grid Operations", "Field Crew"],
  },
  {
    id: "d-4817",
    title: "Vegetation Management Plan 2026",
    file_type: "docx",
    status: "indexed",
    version: 2,
    chunks: 318,
    uploaded_by: "Marcus Oyelaran",
    updated_at: "4 Dec 2026",
    s3_key: "corpus/veg-plan-2026-v2.docx",
    roles: ["All staff"],
  },
  {
    id: "d-4830",
    title: "Substation Access Control Standard",
    file_type: "md",
    status: "processing",
    version: 1,
    chunks: 96,
    done: 38,
    uploaded_by: "Dana Whitfield",
    updated_at: "today, 09:12",
    s3_key: "corpus/sub-access-std.md",
    roles: ["Compliance", "Grid Operations"],
  },
  {
    id: "d-4788",
    title: "Storm Restoration Playbook",
    file_type: "pdf",
    status: "indexed",
    version: 5,
    chunks: 204,
    uploaded_by: "Rhea Kaplan",
    updated_at: "29 Nov 2026",
    s3_key: "corpus/storm-playbook-v5.pdf",
    roles: ["Field Crew"],
  },
  {
    id: "d-4772",
    title: "Arc Flash and PPE Guide",
    file_type: "pdf",
    status: "indexed",
    version: 1,
    chunks: 87,
    uploaded_by: "Tomas Beaulieu",
    updated_at: "24 Nov 2026",
    s3_key: "corpus/arc-flash-ppe.pdf",
    roles: ["All staff"],
  },
  {
    id: "d-4829",
    title: "Transmission Asset Register Q4",
    file_type: "docx",
    status: "failed",
    version: 1,
    chunks: 0,
    uploaded_by: "Rhea Kaplan",
    updated_at: "10 Dec 2026",
    s3_key: "corpus/asset-register-q4.docx",
    roles: ["Grid Operations"],
    reason: "The file is password protected, so no text could be extracted.",
  },
  {
    id: "d-4754",
    title: "Line Crew Onboarding Checklist",
    file_type: "txt",
    status: "indexed",
    version: 2,
    chunks: 41,
    uploaded_by: "Priya Raman",
    updated_at: "18 Nov 2026",
    s3_key: "corpus/onboarding-checklist-v2.txt",
    roles: ["Field Crew"],
  },
  {
    id: "d-4831",
    title: "NERC CIP Evidence Index",
    file_type: "md",
    status: "processing",
    version: 4,
    chunks: 58,
    done: 11,
    uploaded_by: "Marcus Oyelaran",
    updated_at: "today, 10:41",
    s3_key: "corpus/cip-evidence-v4.md",
    roles: ["Compliance"],
  },
];
const FILTERS = [
  { key: "all", label: "All documents" },
  { key: "indexed", label: "Indexed" },
  { key: "processing", label: "Indexing" },
  { key: "failed", label: "Failed" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [docs, setDocs] = React.useState(DOCS);
  const [filter, setFilter] = React.useState("all");
  const [selectedId, setSelectedId] = React.useState(DOCS[0].id);
  const [uploadError, setUploadError] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [confirmDoc, setConfirmDoc] = React.useState(null);
  const [toast, setToast] = React.useState("");
  const [reader, setReader] = React.useState(false);
  const fileRef = React.useRef(null);
  const replaceRef = React.useRef(null);
  const replaceId = React.useRef(null);
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  React.useEffect(() => {
    if (!confirmDoc) return;
    const onKey = (e) => {
      if (e.key === "Escape") setConfirmDoc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDoc]);

  const canManage = !reader;
  const ink = "#eaf2ff";
  const muted = brand.neutralColor;
  const line = "rgba(255,255,255,0.13)";
  const glass = {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: "1px solid " + line,
    borderRadius: brand.radius,
    backdropFilter: "blur(14px)",
  };
  const tone = (s) =>
    s === "indexed" ? brand.primaryColor : s === "processing" ? brand.accentColor : "#ff8096";
  const word = (s) => (s === "indexed" ? "Indexed" : s === "processing" ? "Indexing" : "Failed");

  const say = (m) => {
    setToast(m);
    const t = setTimeout(() => setToast(""), 4000);
    timers.current.push(t);
  };
  const finish = (id, chunks) => {
    const t = setTimeout(
      () =>
        setDocs((ds) =>
          ds.map((d) => (d.id === id ? { ...d, status: "indexed", chunks, done: undefined } : d)),
        ),
      2400,
    );
    timers.current.push(t);
  };

  const accept = (file, forId) => {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (ALLOWED.indexOf(ext) === -1) {
      setUploadError(
        "We can't index a ." +
          ext +
          " file. Upload PDF, Word (.doc, .docx), plain text (.txt) or Markdown (.md).",
      );
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setUploadError(
        file.name + " is larger than " + MAX_MB + " MB. Split it, then upload the parts.",
      );
      return;
    }
    setUploadError("");
    const chunks = 40 + (Math.round(file.size / 2600) % 240);
    if (forId) {
      setDocs((ds) =>
        ds.map((d) =>
          d.id === forId
            ? {
                ...d,
                status: "processing",
                version: d.version + 1,
                done: 0,
                chunks,
                updated_at: "today, just now",
                s3_key: "corpus/" + file.name,
                reason: undefined,
              }
            : d,
        ),
      );
      finish(forId, chunks);
      say("New version uploaded. The old text is superseded and re-indexing has started.");
    } else {
      const id = "d-" + Math.floor(Math.random() * 9000 + 1000);
      const doc = {
        id,
        title: file.name.replace(/\.[^.]+$/, ""),
        file_type: ext,
        status: "processing",
        version: 1,
        chunks,
        done: 0,
        uploaded_by: "Dana Whitfield",
        updated_at: "today, just now",
        s3_key: "corpus/" + file.name,
        roles: ["All staff"],
      };
      setDocs((ds) => [doc, ...ds]);
      setSelectedId(id);
      finish(id, chunks);
      say(file.name + " stored in S3 and queued for indexing.");
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!canManage) return;
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) accept(f, null);
  };

  const remove = (doc) => {
    setDocs((ds) => ds.filter((d) => d.id !== doc.id));
    if (selectedId === doc.id) setSelectedId(null);
    setConfirmDoc(null);
    say(doc.title + " deleted. Its passages are out of retrieval from now on.");
  };

  const retry = (doc) => {
    setDocs((ds) =>
      ds.map((d) =>
        d.id === doc.id
          ? { ...d, status: "processing", done: 0, chunks: 64, reason: undefined }
          : d,
      ),
    );
    finish(doc.id, 64);
  };

  const shown = filter === "all" ? docs : docs.filter((d) => d.status === filter);
  const selected = docs.find((d) => d.id === selectedId) || null;
  const counts = {
    indexed: docs.filter((d) => d.status === "indexed").length,
    processing: docs.filter((d) => d.status === "processing").length,
    failed: docs.filter((d) => d.status === "failed").length,
  };
  const items = shown.map((d) => ({
    id: d.id,
    title: d.title,
    subtitle:
      TYPE_LABEL[d.file_type] +
      " · v" +
      d.version +
      " · " +
      (d.status === "indexed"
        ? d.chunks + " chunks indexed"
        : d.status === "processing"
          ? (d.done || 0) + " of " + d.chunks + " chunks"
          : "not indexed"),
    meta: d.uploaded_by + " · " + d.updated_at,
    badge: word(d.status),
  }));
  const listState = docs.length === 0 ? "empty" : shown.length === 0 ? "empty" : "ready";
  const emptyText =
    docs.length === 0
      ? "The corpus is empty. Drop a procedure, plan or standard above and it is indexed within a minute."
      : "No documents with that status. Try another filter or clear the search.";

  const Chip = ({ s, small }) => (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full px-2.5 " +
        (small ? "py-0.5 text-xs" : "py-1 text-sm")
      }
      style={{
        color: tone(s),
        backgroundColor: "rgba(255,255,255,0.07)",
        border: "1px solid " + tone(s) + "55",
      }}
    >
      {s === "indexed" ? (
        <CheckCircle size={13} aria-hidden="true" />
      ) : s === "failed" ? (
        <AlertCircle size={13} aria-hidden="true" />
      ) : (
        <span
          className="np-pulse inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: tone(s) }}
          aria-hidden="true"
        />
      )}
      {word(s)}
    </span>
  );

  const Meter = ({ d }) => {
    const total = 24;
    const pct =
      d.status === "indexed"
        ? 1
        : d.status === "failed"
          ? 0
          : (d.done || 0) / Math.max(d.chunks, 1);
    const filled = Math.round(total * pct);
    return (
      <div>
        <div className="flex gap-[3px]" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className="h-5 flex-1 rounded-[3px]"
              style={{
                backgroundColor:
                  i < filled
                    ? i % 2
                      ? brand.accentColor
                      : brand.primaryColor
                    : "rgba(255,255,255,0.09)",
                opacity: i < filled ? 0.9 : 1,
              }}
            />
          ))}
        </div>
        <p className="mt-2 text-xs" style={{ color: muted, fontVariantNumeric: "tabular-nums" }}>
          {d.status === "indexed"
            ? d.chunks + " chunks in the vector store"
            : d.status === "processing"
              ? "Embedding " + (d.done || 0) + " of " + d.chunks + " chunks"
              : "Nothing indexed from this file"}
        </p>
      </div>
    );
  };

  return (
    <div className="px-5 py-8 sm:px-8" style={{ fontFamily: brand.fontBody, color: ink }}>
      <style>{`
        .np-focus:focus-visible{outline:2px solid ${brand.primaryColor};outline-offset:2px;border-radius:${brand.radius}}
        @keyframes npPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}
        .np-pulse{animation:npPulse 1.6s ease-in-out infinite}
        @keyframes npIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .np-in{animation:npIn .28s ease-out}
        @media (prefers-reduced-motion:reduce){.np-pulse,.np-in{animation:none}}
      `}</style>

      <header className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1
              className="text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ fontFamily: brand.fontHeading }}
            >
              Documents
            </h1>
            <p className="mt-2 max-w-xl text-base" style={{ color: muted }}>
              Everything the assistant is allowed to answer from. Files live in S3 (us-east-1) and
              are embedded on upload.
            </p>
          </div>
          <label
            className="flex items-center gap-3 rounded-full px-4 py-2 text-sm"
            style={{ border: "1px solid " + line, color: muted }}
          >
            <span>Preview as reader</span>
            <Switch
              checked={reader}
              onChange={(v) => setReader(typeof v === "boolean" ? v : !reader)}
            />
          </label>
        </div>
        <p className="mt-4 text-sm" style={{ color: muted, fontVariantNumeric: "tabular-nums" }}>
          {counts.indexed} indexed · {counts.processing} indexing · {counts.failed} failed · vector
          index synced 4 minutes ago
        </p>
      </header>

      <div aria-live="polite" className="mx-auto mt-4 max-w-6xl">
        {toast ? (
          <p
            className="np-in rounded-[16px] px-4 py-3 text-sm"
            style={{
              backgroundColor: "rgba(34,211,238,0.12)",
              border: "1px solid " + brand.primaryColor + "66",
              color: ink,
            }}
          >
            {toast}
          </p>
        ) : null}
      </div>

      <div className="mx-auto mt-6 grid max-w-6xl gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {canManage ? (
            <section aria-labelledby="up-h" className="relative">
              <div
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[32px]"
                style={{
                  background:
                    "radial-gradient(60% 70% at 25% 20%, rgba(34,211,238,0.22), transparent 70%), radial-gradient(55% 70% at 80% 80%, rgba(232,121,249,0.2), transparent 70%)",
                  filter: "blur(40px)",
                }}
                aria-hidden="true"
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className="p-7 text-center transition-all duration-150 sm:p-9"
                style={{
                  ...glass,
                  backgroundColor: dragging ? "rgba(34,211,238,0.12)" : glass.backgroundColor,
                  borderColor: dragging ? brand.primaryColor : line,
                  borderStyle: "dashed",
                }}
              >
                <Upload
                  size={26}
                  aria-hidden="true"
                  style={{ color: brand.primaryColor }}
                  className="mx-auto"
                />
                <h2
                  id="up-h"
                  className="mt-3 text-xl font-bold"
                  style={{ fontFamily: brand.fontHeading }}
                >
                  Add to the corpus
                </h2>
                <p className="mt-1 text-sm" style={{ color: muted }}>
                  Drag files in, or pick them from your machine. Indexing starts on its own.
                </p>
                <label htmlFor="doc-file" className="sr-only">
                  Choose documents to upload
                </label>
                <input
                  id="doc-file"
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.md"
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0];
                    if (f) accept(f, null);
                    e.target.value = "";
                  }}
                />
                <Button
                  className="np-focus mt-5 h-11 px-6 text-base font-semibold"
                  style={{
                    background:
                      "linear-gradient(90deg," + brand.primaryColor + "," + brand.accentColor + ")",
                    color: "#06142b",
                    border: "none",
                    borderRadius: brand.radius,
                  }}
                  onClick={() => fileRef.current && fileRef.current.click()}
                >
                  <Plus size={16} aria-hidden="true" /> Upload documents
                </Button>
                <p className="mt-3 text-xs" style={{ color: muted }}>
                  PDF, Word, plain text and Markdown, up to {MAX_MB} MB each
                </p>
                {uploadError ? (
                  <p
                    role="alert"
                    className="np-in mx-auto mt-4 max-w-md rounded-[16px] px-4 py-3 text-sm"
                    style={{
                      backgroundColor: "rgba(255,128,150,0.12)",
                      border: "1px solid #ff809666",
                      color: "#ffc4ce",
                    }}
                  >
                    {uploadError}
                  </p>
                ) : null}
              </div>
            </section>
          ) : (
            <section className="p-6" style={glass} aria-labelledby="perm-h">
              <h2
                id="perm-h"
                className="text-lg font-bold"
                style={{ fontFamily: brand.fontHeading }}
              >
                Reading only
              </h2>
              <p className="mt-2 text-sm" style={{ color: muted }}>
                Uploading, replacing, deleting and entitlement changes belong to the Content manager
                role. An admin can grant it on the Users and roles screen.
              </p>
              <Button
                variant="secondary"
                className="np-focus mt-4"
                style={{
                  borderRadius: brand.radius,
                  border: "1px solid " + line,
                  backgroundColor: "transparent",
                  color: ink,
                }}
                onClick={() => navigate("admin-users")}
              >
                Open users and roles
              </Button>
            </section>
          )}

          <section aria-labelledby="list-h">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="list-h"
                className="text-lg font-bold"
                style={{ fontFamily: brand.fontHeading }}
              >
                Corpus
              </h2>
              <ul className="flex flex-wrap gap-2">
                {FILTERS.map((f) => {
                  const on = filter === f.key;
                  return (
                    <li key={f.key}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setFilter(f.key)}
                        className="np-focus rounded-full px-4 py-2 text-sm transition-colors duration-150"
                        style={
                          on
                            ? {
                                backgroundColor: brand.primaryColor,
                                color: "#06142b",
                                fontWeight: 600,
                                border: "1px solid " + brand.primaryColor,
                              }
                            : {
                                color: muted,
                                border: "1px solid " + line,
                                backgroundColor: "rgba(255,255,255,0.04)",
                              }
                        }
                      >
                        {f.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-4 p-2 sm:p-3" style={glass}>
              <DataList
                items={items}
                searchable
                state={listState}
                emptyText={emptyText}
                actions={
                  canManage
                    ? [
                        { key: "replace", label: "Replace" },
                        { key: "delete", label: "Delete" },
                      ]
                    : undefined
                }
                onItemClick={(it) => setSelectedId(it.id)}
                onAction={(key, it) => {
                  const d = docs.find((x) => x.id === it.id);
                  if (!d) return;
                  setSelectedId(d.id);
                  if (key === "delete") setConfirmDoc(d);
                  if (key === "replace") {
                    replaceId.current = d.id;
                    if (replaceRef.current) replaceRef.current.click();
                  }
                }}
              />
            </div>
            <label htmlFor="replace-file" className="sr-only">
              Choose a replacement file
            </label>
            <input
              id="replace-file"
              ref={replaceRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) accept(f, replaceId.current);
                e.target.value = "";
              }}
            />
          </section>
        </div>

        <aside aria-label="Document detail" className="lg:sticky lg:top-6 lg:self-start">
          {selected ? (
            <div className="np-in p-6" style={glass} key={selected.id}>
              <div className="flex items-start gap-3">
                <FileText size={20} aria-hidden="true" style={{ color: brand.accentColor }} />
                <div className="min-w-0">
                  <h2
                    className="text-lg font-bold leading-snug"
                    style={{ fontFamily: brand.fontHeading }}
                  >
                    {selected.title}
                  </h2>
                  <p className="mt-1 break-all text-xs" style={{ color: muted }}>
                    {selected.s3_key}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Chip s={selected.status} />
                <span
                  className="text-sm"
                  style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                >
                  Version {selected.version} · {selected.uploaded_by} · {selected.updated_at}
                </span>
              </div>

              <div className="mt-5">
                <Meter d={selected} />
              </div>

              {selected.status === "failed" ? (
                <div
                  className="mt-4 rounded-[16px] px-4 py-3 text-sm"
                  style={{
                    backgroundColor: "rgba(255,128,150,0.12)",
                    border: "1px solid #ff809666",
                    color: "#ffc4ce",
                  }}
                >
                  <p>{selected.reason}</p>
                  {canManage ? (
                    <Button
                      variant="secondary"
                      className="np-focus mt-3"
                      style={{
                        borderRadius: brand.radius,
                        border: "1px solid #ff809666",
                        backgroundColor: "transparent",
                        color: "#ffc4ce",
                      }}
                      onClick={() => retry(selected)}
                    >
                      Index again
                    </Button>
                  ) : null}
                </div>
              ) : null}

              <div className="my-5" style={{ borderTop: "1px solid " + line }} />

              <h3 className="text-sm font-semibold">Who can be answered from this</h3>
              <p className="mt-1 text-xs" style={{ color: muted }}>
                Retrieval only reaches a document when the asker holds one of its roles.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.roles.length ? (
                  selected.roles.map((r) => (
                    <span
                      key={r}
                      className="rounded-full px-3 py-1 text-xs"
                      style={{
                        color: brand.accentColor,
                        border: "1px solid " + brand.accentColor + "55",
                        backgroundColor: "rgba(232,121,249,0.1)",
                      }}
                    >
                      {r}
                    </span>
                  ))
                ) : (
                  <span className="text-xs" style={{ color: muted }}>
                    No role assigned, so nobody can retrieve it yet.
                  </span>
                )}
              </div>

              {canManage ? (
                <div className="mt-4">
                  <DataForm
                    key={selected.id}
                    fields={ROLES.map((r) => ({ key: r.key, label: r.name, type: "switch" }))}
                    defaultValues={ROLES.reduce((a, r) => {
                      a[r.key] = selected.roles.indexOf(r.name) > -1;
                      return a;
                    }, {})}
                    submitLabel="Save entitlements"
                    successMessage="Entitlements saved. Retrieval respects them from the next question."
                    onSubmit={(v) => {
                      const next = ROLES.filter((r) => v[r.key]).map((r) => r.name);
                      setDocs((ds) =>
                        ds.map((d) => (d.id === selected.id ? { ...d, roles: next } : d)),
                      );
                    }}
                  />
                </div>
              ) : null}

              <div className="my-5" style={{ borderTop: "1px solid " + line }} />

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  className="np-focus"
                  style={{
                    borderRadius: brand.radius,
                    border: "1px solid " + line,
                    backgroundColor: "rgba(255,255,255,0.05)",
                    color: ink,
                  }}
                  onClick={() => navigate("document-view")}
                >
                  Open document
                </Button>
                {canManage ? (
                  <React.Fragment>
                    <Button
                      variant="secondary"
                      className="np-focus"
                      style={{
                        borderRadius: brand.radius,
                        border: "1px solid " + line,
                        backgroundColor: "rgba(255,255,255,0.05)",
                        color: ink,
                      }}
                      onClick={() => {
                        replaceId.current = selected.id;
                        if (replaceRef.current) replaceRef.current.click();
                      }}
                    >
                      <Upload size={14} aria-hidden="true" /> Replace file
                    </Button>
                    <Button
                      variant="ghost"
                      className="np-focus"
                      style={{ borderRadius: brand.radius, color: "#ff8096" }}
                      onClick={() => setConfirmDoc(selected)}
                    >
                      <Trash size={14} aria-hidden="true" /> Delete
                    </Button>
                  </React.Fragment>
                ) : null}
              </div>
            </div>
          ) : (
            <div style={glass} className="p-2">
              <Empty
                title="Pick a document"
                description="Choose a file on the left to see its indexing progress, version and the roles entitled to it."
                className="border-0"
              />
            </div>
          )}
        </aside>
      </div>

      {confirmDoc ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ backgroundColor: "rgba(3,10,22,0.76)" }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-h"
            className="np-in w-full max-w-md p-6"
            style={{
              ...glass,
              backgroundColor: "#0b1e3d",
              boxShadow: "0 40px 80px rgba(3,10,22,0.6)",
            }}
          >
            <h2 id="del-h" className="text-lg font-bold" style={{ fontFamily: brand.fontHeading }}>
              Delete {confirmDoc.title}?
            </h2>
            <p className="mt-2 text-sm" style={{ color: muted }}>
              The file leaves S3 and its {confirmDoc.chunks} chunks leave the vector store. Answers
              already given keep their citation, but no future answer can use it.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="secondary"
                autoFocus
                className="np-focus"
                style={{
                  borderRadius: brand.radius,
                  border: "1px solid " + line,
                  backgroundColor: "transparent",
                  color: ink,
                }}
                onClick={() => setConfirmDoc(null)}
              >
                Keep it
              </Button>
              <Button
                className="np-focus"
                style={{
                  borderRadius: brand.radius,
                  backgroundColor: "#ff8096",
                  color: "#06142b",
                  border: "none",
                  fontWeight: 600,
                }}
                onClick={() => remove(confirmDoc)}
              >
                Delete document
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
