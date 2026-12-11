// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataTable } from "@/blocks";

const { Button, Label, Select, Switch, Badge, Table, Avatar, Separator, Stat, Empty } = UI;

const { Check, X, ChevronRight, User, FileText, AlertCircle } = Icons;

// Audit Log - read-only compliance review of questions, answers and document access.
const GLASS = "rounded-[16px] border border-white/10 bg-white/[0.05] backdrop-blur-sm";

const RECORDS = [
  {
    id: "AL-7741",
    created_at: "11 Dec 2026, 09:42 EST",
    hoursAgo: 1,
    user_name: "Dana Whitfield",
    user_role: "Field Operations",
    event: "Question answered",
    query_text: "What's the approved switching order for the Riverbend 25 kV recloser R-402?",
    answer_text:
      "Open R-402 only after the Riverbend tie switch S-118 is confirmed open and tagged. The standard sequence is: verify SCADA indication, apply the hold-off tag, then operate locally with a second qualified worker present. Page 34 of the standard lists the full nine-step order.",
    docs: [
      { id: "doc-114", title: "Switching and Tagging Standard v7", page: "p. 34" },
      { id: "doc-209", title: "Riverbend Feeder One-Line Notes", page: "p. 2" },
    ],
  },
  {
    id: "AL-7740",
    created_at: "11 Dec 2026, 09:18 EST",
    hoursAgo: 1,
    user_name: "Marcus Okonkwo",
    user_role: "Transmission Line Crew",
    event: "Question answered",
    query_text: "Minimum approach distance for energised work at 230 kV",
    answer_text:
      "For 230 kV phase-to-ground, the minimum approach distance for a qualified worker is 3 ft 6 in (1.07 m), and 5 ft 0 in (1.52 m) phase-to-phase. Distances assume a maximum transient overvoltage of 3.0 per unit.",
    docs: [{ id: "doc-061", title: "Electrical Safe Work Practices 2026", page: "Table 4" }],
  },
  {
    id: "AL-7738",
    created_at: "11 Dec 2026, 08:55 EST",
    hoursAgo: 2,
    user_name: "Priya Raghunathan",
    user_role: "Compliance",
    event: "Document opened",
    query_text: "",
    answer_text:
      'Opened the source document from a citation in conversation "CIP-008 reporting windows".',
    docs: [{ id: "doc-077", title: "CIP-008 Incident Reporting Procedure", page: "p. 1" }],
  },
  {
    id: "AL-7735",
    created_at: "10 Dec 2026, 17:31 EST",
    hoursAgo: 17,
    user_name: "Jesse Cardinal",
    user_role: "Storm Response",
    event: "No match returned",
    query_text: "Who's on call for the Fort Erie gas depot tonight?",
    answer_text:
      "I couldn't find anything about Fort Erie on-call rosters in the documents you can see. Nothing was invented and no sources were used.",
    docs: [],
  },
  {
    id: "AL-7731",
    created_at: "10 Dec 2026, 15:04 EST",
    hoursAgo: 19,
    user_name: "Hannah Sorensen",
    user_role: "Substation Maintenance",
    event: "Question answered",
    query_text: "How often do we sample transformer oil on units above 100 MVA?",
    answer_text:
      "Units rated above 100 MVA are sampled for dissolved gas every six months, and a full oil quality screen is run annually. A unit flagged after a through-fault moves to a 30-day sampling interval until two clean results.",
    docs: [{ id: "doc-142", title: "Transformer Oil Sampling SOP rev 4", page: "p. 11" }],
  },
  {
    id: "AL-7726",
    created_at: "10 Dec 2026, 11:47 EST",
    hoursAgo: 22,
    user_name: "Ray Delacroix",
    user_role: "Vegetation Management",
    event: "Question answered",
    query_text: "Clearance distance for trimming under 44 kV distribution",
    answer_text:
      "Maintain 10 ft of radial clearance at the time of trim for 44 kV distribution in the rural zone, and 8 ft in urban rights-of-way where regrowth is cut on an 18-month cycle.",
    docs: [{ id: "doc-095", title: "Vegetation Management Plan 2026", page: "s. 3.2" }],
  },
  {
    id: "AL-7719",
    created_at: "9 Dec 2026, 16:22 EST",
    hoursAgo: 42,
    user_name: "Alisha Grant",
    user_role: "Control Room Training",
    event: "No match returned",
    query_text: "Show me live load on the Westbrook interface right now",
    answer_text:
      "I answer from indexed documents only. I have no connection to SCADA or operational systems, so I can't report live load.",
    docs: [],
  },
  {
    id: "AL-7712",
    created_at: "9 Dec 2026, 08:09 EST",
    hoursAgo: 50,
    user_name: "Tom Beaulieu",
    user_role: "Field Operations",
    event: "Document opened",
    query_text: "",
    answer_text:
      'Opened the source document from a citation in conversation "Ice storm callout steps".',
    docs: [{ id: "doc-038", title: "Storm Restoration Field Guide", page: "p. 7" }],
  },
];

const LIVE_RECORD = {
  id: "AL-7742",
  created_at: "11 Dec 2026, 09:58 EST",
  hoursAgo: 0,
  user_name: "Grace Lemieux",
  user_role: "Metering Standards",
  event: "Question answered",
  query_text: "Which seal colour do we use on a revenue meter after a field verification?",
  answer_text:
    "A field-verified revenue meter gets a blue numbered seal, recorded against the meter ID in the verification log. Red seals are reserved for removals pending investigation.",
  docs: [{ id: "doc-183", title: "Revenue Metering Seal Procedure", page: "p. 4" }],
};

const RANGES = [
  { value: "24h", label: "Last 24 hours", hours: 24 },
  { value: "7d", label: "Last 7 days", hours: 168 },
  { value: "30d", label: "Last 30 days", hours: 720 },
  { value: "90d", label: "Last 90 days (cold archive)", hours: 2160 },
];

const COLUMNS = [
  { key: "created_at", label: "When" },
  { key: "user_name", label: "User" },
  { key: "event", label: "Event" },
  { key: "summary", label: "Query" },
  { key: "docs_label", label: "Documents accessed" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [range, setRange] = React.useState("7d");
  const [phase, setPhase] = React.useState("ready"); // ready | loading | error
  const [retried, setRetried] = React.useState(false);
  const [live, setLive] = React.useState(false);
  const [records, setRecords] = React.useState(RECORDS);
  const [selectedId, setSelectedId] = React.useState(null);

  React.useEffect(() => {
    if (phase !== "loading") return undefined;
    const t = setTimeout(() => setPhase(range === "90d" && !retried ? "error" : "ready"), 650);
    return () => clearTimeout(t);
  }, [phase, range, retried]);

  const hours = (RANGES.find((r) => r.value === range) || RANGES[1]).hours;
  const visible = records.filter((r) => r.hoursAgo <= hours);
  const selected = records.find((r) => r.id === selectedId) || null;

  const rows = visible.map((r) => ({
    id: r.id,
    created_at: r.created_at,
    user_name: r.user_name,
    event: r.event,
    summary: r.query_text
      ? r.query_text.length > 54
        ? r.query_text.slice(0, 54) + "..."
        : r.query_text
      : "Citation follow-through",
    docs_label:
      r.docs.length === 0
        ? "None"
        : r.docs.length === 1
          ? "1 document"
          : r.docs.length + " documents",
  }));

  const changeRange = (value) => {
    setRange(value);
    setRetried(false);
    setSelectedId(null);
    setPhase("loading");
  };

  const toggleLive = (on) => {
    setLive(on);
    if (on && !records.some((r) => r.id === LIVE_RECORD.id)) setRecords([LIVE_RECORD, ...records]);
  };

  const ring = {
    "--tw-ring-color": brand.primaryColor,
    "--tw-ring-offset-color": brand.backgroundColor,
  };
  const label = { color: brand.neutralColor };

  return (
    <div
      className="min-h-full px-4 py-8 sm:px-8"
      style={{
        backgroundColor: brand.backgroundColor,
        fontFamily: brand.fontBody,
        color: "#eaf2ff",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selectedId) setSelectedId(null);
      }}
    >
      <style>{`
        @keyframes auditPanelIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .audit-panel { animation: auditPanelIn .22s ease-out; }
        @keyframes auditPulse { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
        .audit-live-dot { animation: auditPulse 2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .audit-panel, .audit-live-dot { animation: none; } }
      `}</style>

      <header className="mb-8 max-w-[70ch]">
        <h1
          className="text-[34px] font-bold leading-tight tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          Audit log
        </h1>
        <div
          className="mt-3 h-px w-28"
          style={{
            background:
              "linear-gradient(90deg," + brand.primaryColor + "," + brand.accentColor + ")",
          }}
        />
        <p className="mt-4 text-[15px] leading-relaxed" style={label}>
          Every question asked, the answer returned, the documents it touched and the moment it
          happened. Written once, kept for seven years, visible to compliance reviewers only.
        </p>
      </header>

      <div
        className="mb-8 grid gap-4 sm:grid-cols-3"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <Stat
          className={GLASS + " px-5 py-4"}
          label="Events, last 7 days"
          value="1,284"
          hint="Across 96 staff accounts"
        />
        <Stat
          className={GLASS + " px-5 py-4"}
          label="Questions answered"
          value="912"
          hint="Each one cites its sources"
        />
        <Stat
          className={GLASS + " px-5 py-4"}
          label="No-match replies"
          value="58"
          hint="Bot declined rather than guessed"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="records-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="records-heading"
                className="text-xl font-semibold"
                style={{ fontFamily: brand.fontHeading }}
              >
                Recorded events
              </h2>
              <p className="mt-1 text-sm" style={label}>
                {visible.length} of {records.length} records in this window
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="audit-range" className="text-xs font-medium" style={label}>
                  Time window
                </Label>
                <Select
                  id="audit-range"
                  value={range}
                  onChange={(e) => changeRange(e.target.value)}
                  options={RANGES.map((r) => ({ value: r.value, label: r.label }))}
                  className="min-h-[44px] w-[220px] rounded-[16px] border border-white/15 bg-white/[0.06] px-3 text-sm text-white focus-visible:ring-2"
                  style={ring}
                />
              </div>
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-4 text-sm">
                <span className="font-medium">Live tail</span>
                <Switch
                  checked={live}
                  onChange={(e) => toggleLive(e.target ? e.target.checked : e)}
                />
              </label>
            </div>
          </div>

          <p className="mb-4 flex items-center gap-2 text-sm" style={label} role="status">
            <span
              className={
                live
                  ? "audit-live-dot inline-block h-2 w-2 rounded-full"
                  : "inline-block h-2 w-2 rounded-full"
              }
              style={{ backgroundColor: live ? brand.primaryColor : brand.neutralColor }}
              aria-hidden="true"
            />
            {live
              ? "Live: new records appear as they are written."
              : "Paused. Newest record shown is " + records[0].created_at + "."}
          </p>

          {phase === "error" ? (
            <div className={GLASS + " p-6"} role="alert">
              <h3
                className="flex items-center gap-2 text-base font-semibold"
                style={{ fontFamily: brand.fontHeading }}
              >
                <AlertCircle size={18} aria-hidden="true" style={{ color: brand.accentColor }} />
                The cold archive didn't answer
              </h3>
              <p className="mt-2 max-w-[60ch] text-sm leading-relaxed" style={label}>
                Records older than 30 days live in the us-east-1 archive tier and it timed out after
                20 seconds. Your time window and filters are kept. Try again, or narrow the window
                to the last 30 days.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  onClick={() => {
                    setRetried(true);
                    setPhase("loading");
                  }}
                  className="min-h-[44px] rounded-[16px] px-5 font-semibold focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{ ...ring, backgroundColor: brand.primaryColor, color: "#06142b" }}
                >
                  Try the archive again
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => changeRange("30d")}
                  className="min-h-[44px] rounded-[16px] border border-white/15 bg-white/[0.06] px-5 text-white focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={ring}
                >
                  Show last 30 days
                </Button>
              </div>
            </div>
          ) : (
            <div
              className={GLASS + " overflow-hidden"}
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <DataTable
                columns={COLUMNS}
                rows={rows}
                searchKeys={["user_name", "summary", "event"]}
                filterKey="event"
                pageSize={6}
                state={phase === "loading" ? "loading" : rows.length ? "ready" : "empty"}
                emptyText={
                  "No events were written in this window. Widen the time window or clear the search to see earlier activity."
                }
                onRowClick={(r) => setSelectedId(r.id)}
              />
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed" style={label}>
            <Check
              size={16}
              aria-hidden="true"
              style={{ color: brand.primaryColor, marginTop: "2px" }}
            />
            Audit records are append-only. Nobody, including admins, can edit or delete an entry. A
            signed export for an external audit is issued by a security administrator.
          </p>
        </section>

        <aside className="space-y-6">
          {selected ? (
            <div className={GLASS + " audit-panel relative overflow-hidden p-5"} aria-live="polite">
              <span
                className="absolute left-0 top-0 h-full w-[3px]"
                style={{
                  background:
                    "linear-gradient(180deg," + brand.primaryColor + "," + brand.accentColor + ")",
                }}
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold" style={{ fontFamily: brand.fontHeading }}>
                    Record {selected.id}
                  </h2>
                  <p
                    className="mt-1 text-sm"
                    style={{ ...label, fontVariantNumeric: "tabular-nums" }}
                  >
                    {selected.created_at}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  aria-label="Close record details"
                  onClick={() => setSelectedId(null)}
                  className="min-h-[44px] min-w-[44px] rounded-[16px] text-white focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={ring}
                >
                  <X size={18} aria-hidden="true" />
                </Button>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Avatar name={selected.user_name} />
                <div>
                  <p className="text-sm font-medium">{selected.user_name}</p>
                  <p className="text-xs" style={label}>
                    {selected.user_role}
                  </p>
                </div>
              </div>

              <Badge
                className="mt-4 inline-flex rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  borderColor: brand.accentColor + "66",
                  color: brand.accentColor,
                  backgroundColor: brand.accentColor + "1A",
                }}
              >
                {selected.event}
              </Badge>

              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide" style={label}>
                Query
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">
                {selected.query_text ||
                  "No query. The user followed a citation from an earlier answer."}
              </p>

              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide" style={label}>
                Answer returned
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">{selected.answer_text}</p>

              <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide" style={label}>
                Documents accessed
              </h3>
              {selected.docs.length === 0 ? (
                <p className="mt-1.5 text-sm leading-relaxed" style={label}>
                  None. Nothing was retrieved, so no document content left the corpus for this
                  request.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {selected.docs.map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => navigate("document-view")}
                        className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-3 text-left text-sm hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                        style={ring}
                      >
                        <span className="flex items-center gap-2">
                          <FileText
                            size={16}
                            aria-hidden="true"
                            style={{ color: brand.primaryColor }}
                          />
                          <span>
                            {d.title}
                            <span className="block text-xs" style={label}>
                              {d.id} · {d.page}
                            </span>
                          </span>
                        </span>
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          style={{ color: brand.neutralColor }}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className={GLASS + " p-5"}>
              <Empty
                title="Pick a record to read it in full"
                description="Select any row to see the exact question, the answer the bot gave and every document it opened, as written at the time."
              />
            </div>
          )}

          <div className={GLASS + " p-5"}>
            <h2 className="text-base font-semibold" style={{ fontFamily: brand.fontHeading }}>
              Where this data lives
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Documents and files", "Amazon S3, us-east-1 (N. Virginia)"],
                ["Embeddings and chat history", "Postgres with pgvector, us-east-1"],
                ["Audit records", "us-east-1, archived after 30 days, kept 7 years"],
                ["Answer generation", "Azure OpenAI, East US"],
                ["Embedding model", "OpenAI embeddings, US endpoint"],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <dt style={label}>{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="my-4">
              <Separator className="opacity-20" />
            </div>
            <p className="text-sm leading-relaxed" style={label}>
              Both providers are contracted for US data residency with no training and no retention
              on our content. Open assumption for review: question text and matched document
              passages are sent to Azure OpenAI at query time, and document text is sent to the
              embedding endpoint at index time. No on-prem model is in use.
            </p>
            <Button
              variant="secondary"
              onClick={() => navigate("documents")}
              className="mt-4 min-h-[44px] w-full rounded-[16px] border border-white/15 bg-white/[0.06] text-white focus-visible:ring-2 focus-visible:ring-offset-2"
              style={ring}
            >
              Review the document corpus
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
