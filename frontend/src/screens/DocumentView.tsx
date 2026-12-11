// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label, Separator, Empty } = UI;

const { Check, X, ChevronRight, Clock, Download, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const MY_ROLES = ["Field Operations", "Storm Response"];

const CONVO = {
  title: "Reclosing after a 230 kV lockout",
  asked: "Today at 09:41",
};

const ANSWER = [
  {
    text: "A 230 kV breaker left in lockout stays open until the line patrol reports the right-of-way clear and the control centre logs a clearance number.",
    cite: "doc-4821",
    n: 1,
  },
  {
    text: "During a declared winter storm event the storm desk holds reclose authority, so the field crew waits for its call before switching.",
    cite: "doc-7730",
    n: 2,
  },
  {
    text: "Anyone racking the breaker at the terminal needs arc flash PPE at category 3 or above.",
    cite: "doc-5102",
    n: 3,
  },
];

const DOCS = [
  {
    id: "doc-4821",
    n: 1,
    title: "Switchyard Isolation Procedure, Rev 7",
    file_type: "PDF",
    file: "switchyard-isolation-rev7.pdf",
    version: 7,
    status: "Indexed",
    indexed_note: "Indexed 9 Dec 2026",
    uploaded_by: "Dana Whitfield",
    updated_at: "9 Dec 2026",
    page: 14,
    entitlements: ["Field Operations", "Substation Maintenance", "Storm Response"],
    access: "granted",
    passages: [
      {
        chunk: 36,
        page: 13,
        cited: false,
        content:
          "Before any manual reclose the switchyard section is isolated at both line terminals. The operator confirms each disconnect position visually, or by telemetry verified against the local indication.",
      },
      {
        chunk: 37,
        page: 14,
        cited: true,
        content:
          "A 230 kV breaker that has gone to lockout shall not be reclosed manually until the line patrol has reported the right-of-way clear and the control centre has logged the clearance number against the switching order.",
      },
      {
        chunk: 38,
        page: 14,
        cited: false,
        content:
          "Where a patrol cannot reach the span within four hours, the line stays open until daylight. Night reclosing on a faulted 230 kV span is not permitted under this procedure.",
      },
      {
        chunk: 39,
        page: 15,
        cited: false,
        content:
          "Record the clearance number, the patrol crew identifier and the time of the reclose in the switching log before the line is returned to service.",
      },
    ],
  },
  {
    id: "doc-7730",
    n: 2,
    title: "Winter Storm Response Playbook 2026",
    file_type: "Word",
    file: "winter-storm-playbook-2026.docx",
    version: 3,
    status: "Reindexing",
    indexed_note: "Version 4 is indexing",
    uploaded_by: "Ray Okonkwo",
    updated_at: "2 Dec 2026",
    page: 22,
    entitlements: ["Field Operations", "Storm Response", "Control Centre"],
    access: "granted",
    passages: [
      {
        chunk: 18,
        page: 22,
        cited: true,
        content:
          "Once a winter storm event is declared, reclose authority moves to the storm desk. Field crews report the terminal state and wait for the desk to call the reclose, even where the local procedure would allow it.",
      },
      {
        chunk: 19,
        page: 22,
        cited: false,
        content:
          "The storm desk runs from the Albany control centre on a twelve hour rotation and keeps a single log of every authority it grants.",
      },
      {
        chunk: 20,
        page: 23,
        cited: false,
        content:
          "Crews stand down from pole work when sustained wind passes 45 mph at the nearest met station. Report the reading, not the estimate.",
      },
    ],
  },
  {
    id: "doc-5102",
    n: 3,
    title: "Field Safety Bulletin FS-114, Arc Flash PPE",
    file_type: "Markdown",
    file: "fs-114-arc-flash-ppe.md",
    version: 2,
    status: "Indexed",
    indexed_note: "Indexed 27 Nov 2026",
    uploaded_by: "Priya Raghavan",
    updated_at: "27 Nov 2026",
    page: 2,
    entitlements: ["Field Operations", "Substation Maintenance"],
    access: "granted",
    passages: [
      {
        chunk: 4,
        page: 2,
        cited: true,
        content:
          "Racking a 230 kV breaker requires arc flash PPE at category 3 or above, including the hood, and a second qualified worker outside the arc flash boundary.",
      },
      {
        chunk: 5,
        page: 2,
        cited: false,
        content:
          "Category 2 clothing is withdrawn for all transmission switching from 1 January 2027. Depot stock is being exchanged on the regular truck run.",
      },
    ],
  },
  {
    id: "doc-2190",
    n: null,
    title: "Northeast Transmission Asset Register",
    file_type: "PDF",
    file: "ne-transmission-asset-register.pdf",
    version: 12,
    status: "Indexed",
    indexed_note: "Indexed 5 Dec 2026",
    uploaded_by: "Dana Whitfield",
    updated_at: "5 Dec 2026",
    page: null,
    entitlements: ["Transmission Engineering", "Security Administration"],
    access: "denied",
    passages: [],
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = React.useState("doc-4821");
  const [phase, setPhase] = React.useState("loading");
  const [retried, setRetried] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [requested, setRequested] = React.useState(false);
  const [dl, setDl] = React.useState("idle");

  const doc = DOCS.find((d) => d.id === activeId) || DOCS[0];

  React.useEffect(() => {
    setQuery("");
    setDl("idle");
    setPhase("loading");
    const t = setTimeout(() => {
      if (doc.access === "denied") setPhase("denied");
      else if (doc.id === "doc-5102" && !retried) setPhase("error");
      else setPhase("ready");
    }, 650);
    return () => clearTimeout(t);
  }, [activeId, retried, doc.access, doc.id]);

  React.useEffect(() => {
    if (dl !== "working") return;
    const t = setTimeout(() => setDl("ready"), 900);
    return () => clearTimeout(t);
  }, [dl]);

  const q = query.trim().toLowerCase();
  const passages = doc.passages.filter(
    (p) => !q || p.content.toLowerCase().includes(q) || String(p.page).includes(q),
  );

  const text = "#e9f1fc";
  const muted = brand.neutralColor;
  const glass = {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.13)",
    borderRadius: brand.radius,
    backdropFilter: "blur(14px)",
  };
  const pill = {
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.13)",
    color: text,
  };

  const cited = DOCS.filter((d) => d.access === "granted");
  const restricted = DOCS.filter((d) => d.access === "denied");

  return (
    <div
      className="min-h-full"
      style={{ backgroundColor: brand.backgroundColor, color: text, fontFamily: brand.fontBody }}
    >
      <style>{`
        .np:focus-visible{outline:2px solid ${brand.accentColor};outline-offset:3px;border-radius:12px}
        .np-in{animation:npUp .32s cubic-bezier(.2,.7,.3,1) both}
        @keyframes npUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        @keyframes npPulse{0%,100%{opacity:.45}50%{opacity:.9}}
        .np-sk{animation:npPulse 1.4s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.np-in,.np-sk{animation:none}}
      `}</style>

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Button
          type="button"
          onClick={() => navigate("chat")}
          className="np mb-6 inline-flex items-center gap-2 px-3 py-2 text-sm"
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.13)",
            color: text,
            borderRadius: 999,
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the answer
        </Button>

        <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1
              className="text-3xl font-bold leading-tight sm:text-4xl"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.02em" }}
            >
              {doc.title}
            </h1>
            <ul
              className="mt-4 flex flex-wrap items-center gap-2"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <li className="px-3 py-1 text-xs font-semibold" style={pill}>
                {doc.file_type}
              </li>
              <li className="px-3 py-1 text-xs font-semibold" style={pill}>
                Version {doc.version}
              </li>
              <li
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold"
                style={{
                  ...pill,
                  color: doc.status === "Indexed" ? brand.primaryColor : brand.accentColor,
                }}
              >
                {doc.status === "Indexed" ? (
                  <Check size={13} aria-hidden="true" />
                ) : (
                  <Clock size={13} aria-hidden="true" />
                )}
                {doc.status}
              </li>
              <li className="px-3 py-1 text-xs" style={{ ...pill, color: muted }}>
                {doc.indexed_note}
              </li>
            </ul>
          </div>

          {phase === "ready" ? (
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => navigate("chat")}
                  className="np px-5 py-3 text-sm font-bold"
                  style={{
                    borderRadius: brand.radius,
                    border: "none",
                    color: "#05101f",
                    background: `linear-gradient(100deg, ${brand.primaryColor}, ${brand.accentColor})`,
                    boxShadow: `0 18px 48px -18px ${brand.accentColor}`,
                  }}
                >
                  Ask a follow-up
                </Button>
                <Button
                  type="button"
                  onClick={() => setDl("working")}
                  disabled={dl !== "idle"}
                  className="np inline-flex items-center gap-2 px-4 py-3 text-sm"
                  style={{
                    borderRadius: brand.radius,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.13)",
                    color: text,
                    opacity: dl !== "idle" ? 0.6 : 1,
                  }}
                >
                  <Download size={15} aria-hidden="true" />
                  Download original
                </Button>
              </div>
              <p className="text-xs" style={{ color: muted }} aria-live="polite">
                {dl === "working"
                  ? "Fetching the original from secure storage."
                  : dl === "ready"
                    ? doc.file + " is in your downloads."
                    : "Stored as " + doc.file}
              </p>
            </div>
          ) : null}
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <main className="space-y-6">
            <section aria-labelledby="answer-h" className="p-5 sm:p-6" style={glass}>
              <h2 id="answer-h" className="text-sm font-semibold" style={{ color: muted }}>
                The answer this passage supports
              </h2>
              <p className="mt-3 text-base leading-7" style={{ maxWidth: "68ch" }}>
                {ANSWER.map((part) => (
                  <React.Fragment key={part.n}>
                    {part.text}{" "}
                    <button
                      type="button"
                      onClick={() => setActiveId(part.cite)}
                      aria-label={
                        "Open source " +
                        part.n +
                        ", " +
                        (DOCS.find((d) => d.id === part.cite) || {}).title
                      }
                      className="np mr-1.5 inline-flex h-5 min-w-[20px] items-center justify-center px-1 align-super text-[11px] font-bold"
                      style={{
                        borderRadius: 999,
                        fontVariantNumeric: "tabular-nums",
                        color: activeId === part.cite ? "#05101f" : brand.primaryColor,
                        background:
                          activeId === part.cite ? brand.primaryColor : "rgba(34,211,238,0.14)",
                        border: "1px solid rgba(34,211,238,0.35)",
                      }}
                    >
                      {part.n}
                    </button>
                  </React.Fragment>
                ))}
              </p>
              <p className="mt-4 text-xs" style={{ color: muted }}>
                From "{CONVO.title}", asked {CONVO.asked}
              </p>
            </section>

            {phase === "loading" ? (
              <section
                aria-busy="true"
                aria-label="Loading document passages"
                className="space-y-4 p-5 sm:p-6"
                style={glass}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="np-sk space-y-3"
                    style={{ animationDelay: i * 0.12 + "s" }}
                  >
                    <div
                      className="h-3 w-28 rounded-full"
                      style={{ background: "rgba(255,255,255,0.14)" }}
                    />
                    <div
                      className="h-4 w-full rounded-full"
                      style={{ background: "rgba(255,255,255,0.09)" }}
                    />
                    <div
                      className="h-4 w-[82%] rounded-full"
                      style={{ background: "rgba(255,255,255,0.09)" }}
                    />
                  </div>
                ))}
                <p className="text-sm" style={{ color: muted }}>
                  Opening the cited passage.
                </p>
              </section>
            ) : null}

            {phase === "error" ? (
              <section
                className="np-in p-6"
                style={{ ...glass, border: "1px solid rgba(232,121,249,0.4)" }}
                role="alert"
              >
                <h2
                  className="flex items-center gap-2 text-lg font-bold"
                  style={{ fontFamily: brand.fontHeading }}
                >
                  <AlertCircle size={18} aria-hidden="true" style={{ color: brand.accentColor }} />
                  The file did not come back from storage
                </h2>
                <p className="mt-2 text-sm leading-6" style={{ color: muted, maxWidth: "60ch" }}>
                  Secure storage timed out while reading {doc.file}. The passage text is cached, so
                  the answer and its citation are unaffected. Try again, or open it from Documents.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    onClick={() => setRetried(true)}
                    className="np px-4 py-2.5 text-sm font-bold"
                    style={{
                      borderRadius: brand.radius,
                      border: "none",
                      color: "#05101f",
                      background: brand.primaryColor,
                    }}
                  >
                    Try again
                  </Button>
                  <Button
                    type="button"
                    onClick={() => navigate("documents")}
                    className="np px-4 py-2.5 text-sm"
                    style={{
                      borderRadius: brand.radius,
                      background: "transparent",
                      border: "1px solid rgba(255,255,255,0.13)",
                      color: text,
                    }}
                  >
                    Open Documents
                  </Button>
                </div>
              </section>
            ) : null}

            {phase === "denied" ? (
              <section
                className="np-in p-6"
                style={{ ...glass, border: "1px solid rgba(232,121,249,0.4)" }}
              >
                <h2 className="text-lg font-bold" style={{ fontFamily: brand.fontHeading }}>
                  This document is outside your entitlements
                </h2>
                <p className="mt-2 text-sm leading-6" style={{ color: muted, maxWidth: "62ch" }}>
                  "{doc.title}" is restricted to {doc.entitlements.join(" and ")}. You hold{" "}
                  {MY_ROLES.join(" and ")}, so its passages were left out of retrieval and were
                  never used in your answer.
                </p>
                {requested ? (
                  <p
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm"
                    style={{ ...pill, color: brand.primaryColor }}
                  >
                    <CheckCircle size={15} aria-hidden="true" />
                    Request sent to Dana Whitfield, grid records.
                  </p>
                ) : (
                  <Button
                    type="button"
                    onClick={() => setRequested(true)}
                    className="np mt-5 px-4 py-2.5 text-sm font-bold"
                    style={{
                      borderRadius: brand.radius,
                      border: "none",
                      color: "#05101f",
                      background: brand.primaryColor,
                    }}
                  >
                    Request access from Dana Whitfield
                  </Button>
                )}
              </section>
            ) : null}

            {phase === "ready" ? (
              <section aria-labelledby="passages-h" className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <h2
                    id="passages-h"
                    className="text-lg font-bold"
                    style={{ fontFamily: brand.fontHeading }}
                  >
                    Retrieved passages
                  </h2>
                  <div className="w-full sm:w-72">
                    <Label htmlFor="find" className="mb-1.5 block text-xs" style={{ color: muted }}>
                      Find in this document
                    </Label>
                    <Input
                      id="find"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="clearance, page 14"
                      className="np w-full px-4 py-2.5 text-sm"
                      style={{
                        borderRadius: brand.radius,
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.13)",
                        color: text,
                      }}
                    />
                  </div>
                </div>

                {doc.status === "Reindexing" ? (
                  <p
                    className="flex items-start gap-2 px-4 py-3 text-xs leading-5"
                    style={{ ...pill, color: muted, borderRadius: brand.radius }}
                  >
                    <Clock
                      size={14}
                      aria-hidden="true"
                      style={{ color: brand.accentColor, marginTop: 2 }}
                    />
                    Version 4 is still indexing. You are reading version 3, the version the answer
                    was drawn from.
                  </p>
                ) : null}

                {passages.length === 0 ? (
                  <Empty
                    title={'Nothing in this document matches "' + query + '"'}
                    description="Only the passages retrieved for your question are held here. Clear the search to see all of them, or ask the question a different way in chat."
                    action={
                      <Button
                        type="button"
                        onClick={() => setQuery("")}
                        className="np px-4 py-2.5 text-sm font-bold"
                        style={{
                          borderRadius: brand.radius,
                          border: "none",
                          color: "#05101f",
                          background: brand.primaryColor,
                        }}
                      >
                        Clear the search
                      </Button>
                    }
                    className="np-in"
                  />
                ) : (
                  <ol className="space-y-4">
                    {passages.map((p, i) => (
                      <li
                        key={p.chunk}
                        className="np-in relative overflow-hidden p-5 sm:p-6"
                        style={{
                          ...glass,
                          animationDelay: i * 0.05 + "s",
                          border: p.cited ? "1px solid rgba(232,121,249,0.35)" : glass.border,
                          boxShadow: p.cited ? `0 30px 70px -40px ${brand.accentColor}` : "none",
                        }}
                      >
                        {p.cited ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-[3px]"
                            style={{
                              background: `linear-gradient(180deg, ${brand.primaryColor}, ${brand.accentColor})`,
                            }}
                          />
                        ) : null}
                        <div
                          className="flex flex-wrap items-center gap-3"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          <span className="text-xs font-semibold" style={{ color: muted }}>
                            Passage {p.chunk}
                          </span>
                          <span className="px-2.5 py-0.5 text-xs" style={pill}>
                            Page {p.page}
                          </span>
                          {p.cited ? (
                            <span
                              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                borderRadius: 999,
                                color: "#05101f",
                                background: brand.accentColor,
                              }}
                            >
                              <Check size={12} aria-hidden="true" />
                              Cited as source {doc.n}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 text-base leading-7" style={{ maxWidth: "68ch" }}>
                          {p.content}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ) : null}
          </main>

          <aside className="space-y-6">
            <section aria-labelledby="sources-h" className="p-5" style={glass}>
              <h2 id="sources-h" className="text-sm font-semibold" style={{ color: muted }}>
                Sources in this answer
              </h2>
              <ol className="mt-4 space-y-1">
                {cited.map((d) => {
                  const on = d.id === activeId;
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => setActiveId(d.id)}
                        aria-current={on ? "true" : undefined}
                        className="np flex w-full items-start gap-3 px-3 py-3 text-left"
                        style={{
                          borderRadius: brand.radius,
                          background: on ? "rgba(34,211,238,0.12)" : "transparent",
                          border: on ? "1px solid rgba(34,211,238,0.35)" : "1px solid transparent",
                        }}
                      >
                        <span
                          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center text-[11px] font-bold"
                          style={{
                            borderRadius: 999,
                            fontVariantNumeric: "tabular-nums",
                            color: on ? "#05101f" : brand.primaryColor,
                            background: on ? brand.primaryColor : "rgba(34,211,238,0.14)",
                          }}
                        >
                          {d.n}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-5">{d.title}</span>
                          <span
                            className="mt-1 block text-xs"
                            style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                          >
                            {d.file_type}, version {d.version}, page {d.page}
                          </span>
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="ml-auto mt-1 shrink-0"
                          style={{ color: muted }}
                        />
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="my-4" style={{ opacity: 0.18 }}>
                <Separator />
              </div>

              <h3 className="text-xs font-semibold" style={{ color: muted }}>
                Left out of this answer
              </h3>
              {restricted.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveId(d.id)}
                  className="np mt-2 flex w-full items-start gap-2 px-3 py-3 text-left"
                  style={{
                    borderRadius: brand.radius,
                    border: "1px dashed rgba(255,255,255,0.18)",
                  }}
                >
                  <AlertCircle
                    size={15}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                    style={{ color: brand.accentColor }}
                  />
                  <span>
                    <span className="block text-sm font-semibold leading-5">{d.title}</span>
                    <span className="mt-1 block text-xs" style={{ color: muted }}>
                      Restricted, not used in retrieval for you
                    </span>
                  </span>
                </button>
              ))}
            </section>

            <section aria-labelledby="who-h" className="p-5" style={glass}>
              <h2 id="who-h" className="text-sm font-semibold" style={{ color: muted }}>
                Who can read this document
              </h2>
              <ul className="mt-3 space-y-2">
                {doc.entitlements.map((r) => {
                  const mine = MY_ROLES.includes(r);
                  return (
                    <li key={r} className="flex items-center gap-2 text-sm">
                      {mine ? (
                        <Check size={14} aria-hidden="true" style={{ color: brand.primaryColor }} />
                      ) : (
                        <X size={14} aria-hidden="true" style={{ color: muted }} />
                      )}
                      <span style={{ color: mine ? text : muted }}>{r}</span>
                      {mine ? (
                        <span className="text-xs" style={{ color: brand.primaryColor }}>
                          your role
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <dl className="mt-5 space-y-3 text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: muted }}>Uploaded by</dt>
                  <dd>{doc.uploaded_by}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: muted }}>Last updated</dt>
                  <dd>{doc.updated_at}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt style={{ color: muted }}>Stored as</dt>
                  <dd className="truncate" title={doc.file}>
                    {doc.file}
                  </dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
