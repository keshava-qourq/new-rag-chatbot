// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";

const { Button, Textarea, Label, Empty } = UI;

const { Plus, ChevronRight, Menu, FileText, ArrowRight, AlertCircle, CheckCircle } = Icons;

// Chat: grounded Q&A over the indexed document library, with citations and saved conversations.
const ROLES = ["Field Operations", "Substation Maintenance"];

const CITE_OP114 = { doc: "Switching and Tagging Standard OP-114", ref: "v4, page 12" };
const CITE_FOH = { doc: "Field Operations Handbook 2026", ref: "v2, page 63" };
const CITE_ER07 = { doc: "Emergency Restoration Procedure ER-07", ref: "v1, page 4" };
const CITE_SWP = { doc: "Safe Work Practices SWP-22", ref: "v6, page 31" };
const CITE_AF03 = { doc: "Arc Flash Program AF-03", ref: "v3, page 9" };
const CITE_VM11 = { doc: "Vegetation Management Spec VM-11", ref: "v5, page 18" };

const MAIN_THREAD = [
  {
    role: "user",
    at: "09:14",
    text: "Who has to sign off a switching order before a crew starts work on a 44 kV feeder?",
  },
  {
    role: "assistant",
    at: "09:14",
    kind: "grounded",
    used: "4 passages in 2 documents",
    text: "Two signatures are required before the crew is released. The System Operator on shift issues and signs the switching order, and the crew's Person in Charge signs to accept it after reading the order back over the radio. The order is only live once both names and the time are entered in the log.",
    cites: [CITE_OP114, CITE_FOH],
  },
  { role: "user", at: "09:16", text: "Does the same apply to an emergency restoration at night?" },
  {
    role: "assistant",
    at: "09:16",
    kind: "grounded",
    used: "2 passages in 1 document",
    text: "During a declared emergency restoration the System Operator may issue a verbal order without the written sheet, but the read-back and both names still have to be logged, and the written order must be completed within 24 hours of the restoration.",
    cites: [CITE_ER07],
  },
  {
    role: "user",
    at: "09:21",
    text: "What does the union agreement say about standby pay on a storm callout?",
  },
  {
    role: "assistant",
    at: "09:21",
    kind: "none",
    text: "I could not find anything on standby pay in the documents your roles can open. The library holds operating and safety material for Field Operations and Substation Maintenance. Ask a content manager to add the collective agreement, or try the document title if you know it.",
  },
];

const CONVERSATIONS = [
  {
    id: "c-1812",
    title: "Switching order sign-off steps",
    meta: "Today 09:14",
    count: 6,
    thread: MAIN_THREAD,
  },
  {
    id: "c-1809",
    title: "Minimum approach distance, 25 kV",
    meta: "Today 08:02",
    count: 4,
    q: "What is the minimum approach distance on a 25 kV line for a qualified worker?",
    a: "For a qualified worker on an energised 25 kV conductor the minimum approach distance is 0.7 m phase to ground and 0.8 m phase to phase. Anything closer is live-line work and needs rubber gloving or a hot stick with the barrier set in place.",
    cites: [CITE_SWP],
  },
  {
    id: "c-1805",
    title: "Arc flash PPE for padmount gear",
    meta: "Yesterday 16:48",
    count: 2,
    q: "Which PPE category do I need to switch a 13.8 kV padmount transformer?",
    a: "Switching a 13.8 kV padmount with the doors closed is Category 2: arc rated shirt and trousers at 8 cal/cm2 or more, hood, Class 2 gloves with leather protectors and the face shield. Opening the compartment under load moves the task to Category 4 and needs a second worker standing clear.",
    cites: [CITE_AF03],
  },
  {
    id: "c-1798",
    title: "Vegetation clearance on 69 kV spans",
    meta: "Yesterday 11:20",
    count: 5,
    q: "How much clearance do we trim to on a 69 kV span?",
    a: "Transmission spans at 69 kV are trimmed to 3.0 m of radial clearance at maximum sag, measured at the hottest expected conductor temperature. Any limb inside 1.5 m is a same-day report to the Vegetation Supervisor.",
    cites: [CITE_VM11],
  },
  {
    id: "c-1790",
    title: "Storm standby pay, night callout",
    meta: "Mon 19:05",
    count: 3,
    q: "Is there a meal allowance after six hours of storm standby?",
    a: null,
  },
  {
    id: "c-1783",
    title: "Pole top rescue refresher interval",
    meta: "Mon 10:41",
    count: 2,
    q: "How often is pole top rescue refresher training required?",
    a: "Every climber repeats the pole top rescue drill once a year, and the crew runs it together before the first storm season assignment. The instructor records the date on the crew training sheet.",
    cites: [CITE_FOH],
  },
  {
    id: "c-1776",
    title: "Grounding sets in underground vaults",
    meta: "Fri 14:27",
    count: 4,
    q: "Where do grounding sets go when we work in an underground vault?",
    a: "Personal protective grounds go on both sides of the work point inside the vault, on the cable side of the elbows, after the circuit is tested dead. The set stays in place until the Person in Charge releases the order.",
    cites: [CITE_OP114, CITE_SWP],
  },
  {
    id: "c-1769",
    title: "Form 7 outage request lead time",
    meta: "Thu 08:55",
    count: 2,
    q: "How many days ahead does a Form 7 planned outage request go in?",
    a: "A planned outage request on Form 7 reaches the control centre ten working days before the outage date. Requests inside that window need the Operations Manager to approve the short notice in writing.",
    cites: [CITE_FOH],
  },
];

const KB = [
  {
    k: ["approach distance", "approach", "25 kv", "how close", "clearance to the conductor"],
    a: CONVERSATIONS[1].a,
    cites: [CITE_SWP],
  },
  {
    k: ["ppe", "arc flash", "glove", "padmount", "face shield"],
    a: CONVERSATIONS[2].a,
    cites: [CITE_AF03],
  },
  { k: ["vegetation", "trim", "tree", "69 kv"], a: CONVERSATIONS[3].a, cites: [CITE_VM11] },
  {
    k: ["switching order", "sign off", "tagging", "person in charge", "ground"],
    a: MAIN_THREAD[1].text,
    cites: [CITE_OP114, CITE_FOH],
  },
];

const OPS_WORDS = [
  "open breaker",
  "close breaker",
  "trip ",
  "switch out",
  "dispatch",
  "scada",
  "restore power",
  "bill",
  "meter read",
];

const SUGGESTIONS = [
  "What is the minimum approach distance on a 25 kV line?",
  "Which PPE category applies to padmount switching?",
  "How far ahead does a Form 7 outage request go in?",
];

const CSS = `
.np-focus:focus-visible{outline:2px solid ${brand.accentColor};outline-offset:2px;border-radius:${brand.radius}}
@keyframes npRise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.np-msg{animation:npRise .22s ease-out both}
@keyframes npPulse{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
.np-dot{animation:npPulse 1.1s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.np-msg,.np-dot{animation:none}}
`;

function threadFor(c) {
  if (c.thread) return c.thread;
  const ask = { role: "user", at: c.meta.split(" ")[1] || "08:00", text: c.q };
  const ans = c.a
    ? {
        role: "assistant",
        at: c.meta.split(" ")[1] || "08:01",
        kind: "grounded",
        used: "3 passages in " + c.cites.length + " document" + (c.cites.length > 1 ? "s" : ""),
        text: c.a,
        cites: c.cites,
      }
    : {
        role: "assistant",
        at: "19:05",
        kind: "none",
        text: "Nothing in the documents your roles can open covers meal allowance on storm standby. That material sits with People Services and is not in this library.",
      };
  return [ask, ans];
}

function clock() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function buildReply(q) {
  const t = q.toLowerCase();
  if (OPS_WORDS.some((w) => t.includes(w)))
    return {
      role: "assistant",
      at: clock(),
      kind: "scope",
      cites: [CITE_OP114],
      text: "I read documents, nothing else. I cannot operate switchgear, dispatch a crew, reach SCADA or open customer and billing records. What I can do is show you the procedure that says who is allowed to authorise it.",
    };
  const hit = KB.find((k) => k.k.some((w) => t.includes(w)));
  if (hit)
    return {
      role: "assistant",
      at: clock(),
      kind: "grounded",
      used: "3 passages in " + hit.cites.length + " document" + (hit.cites.length > 1 ? "s" : ""),
      text: hit.a,
      cites: hit.cites,
    };
  return {
    role: "assistant",
    at: clock(),
    kind: "none",
    text: "I could not find that in the documents your roles can open, so I am not going to guess. Try a document title or a form number, or ask a content manager to add the source to the library.",
  };
}

export default function Screen() {
  const navigate = useNavigate();
  const [convId, setConvId] = React.useState("c-1812");
  const [messages, setMessages] = React.useState(MAIN_THREAD);
  const [draft, setDraft] = React.useState("");
  const [state, setState] = React.useState("ready");
  const [pending, setPending] = React.useState(false);
  const [showHistory, setShowHistory] = React.useState(false);
  const lastQ = React.useRef("");
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const glass = {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: brand.radius,
    backdropFilter: "blur(14px)",
  };
  const active = CONVERSATIONS.find((c) => c.id === convId);

  function openConversation(item) {
    const c = CONVERSATIONS.find((x) => x.id === item.id);
    if (!c) return;
    setConvId(c.id);
    setPending(false);
    setState("loading");
    setShowHistory(false);
    later(() => {
      setMessages(threadFor(c));
      setState("ready");
    }, 420);
  }

  function startNew() {
    setConvId(null);
    setMessages([]);
    setPending(false);
    setState("empty");
    setShowHistory(false);
  }

  function send(e) {
    if (e) e.preventDefault();
    const q = draft.trim();
    if (!q || pending) return;
    lastQ.current = q;
    setMessages((m) => [...m, { role: "user", at: clock(), text: q }]);
    setDraft("");
    setState("ready");
    setPending(true);
    later(() => {
      setPending(false);
      setMessages((m) => [...m, buildReply(q)]);
    }, 1300);
  }

  const items = CONVERSATIONS.map((c) => ({
    id: c.id,
    title: c.title,
    subtitle: c.count + " messages",
    meta: c.meta,
    badge: c.id === convId ? "Open" : undefined,
  }));

  return (
    <div
      className="min-h-full p-4 sm:p-6"
      style={{
        fontFamily: brand.fontBody,
        color: "#ffffff",
        backgroundColor: brand.backgroundColor,
        backgroundImage: `radial-gradient(900px 420px at 85% -10%, color-mix(in srgb, ${brand.accentColor} 20%, transparent), transparent)`,
      }}
    >
      <style>{CSS}</style>

      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-[32px] font-bold leading-tight sm:text-[38px]"
            style={{ fontFamily: brand.fontHeading }}
          >
            Ask the library
          </h1>
          <p className="mt-2 max-w-xl text-base" style={{ color: brand.neutralColor }}>
            Answers come only from indexed documents your roles can open, and every line shows where
            it came from.
          </p>
          <p
            className="mt-3 flex flex-wrap items-center gap-2 text-sm"
            style={{ color: brand.neutralColor }}
          >
            <span>Your access:</span>
            {ROLES.map((r) => (
              <span
                key={r}
                className="rounded-full px-3 py-1 text-[13px]"
                style={{
                  border: `1px solid color-mix(in srgb, ${brand.primaryColor} 45%, transparent)`,
                  color: brand.primaryColor,
                }}
              >
                {r}
              </span>
            ))}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={startNew} className="np-focus min-h-11">
          <Plus size={16} aria-hidden="true" /> New conversation
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <section aria-label="Conversation history">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold" style={{ fontFamily: brand.fontHeading }}>
              Your conversations
            </h2>
            <Button
              type="button"
              variant="ghost"
              className="np-focus min-h-11 lg:hidden"
              aria-expanded={showHistory}
              onClick={() => setShowHistory((v) => !v)}
            >
              <Menu size={16} aria-hidden="true" /> {showHistory ? "Hide" : "Show"} (
              {CONVERSATIONS.length})
            </Button>
          </div>
          <div className={(showHistory ? "block " : "hidden ") + "lg:block p-3"} style={glass}>
            <DataList
              items={items}
              searchable
              emptyText="No saved conversation matches that word. Try part of a document title."
              onItemClick={openConversation}
            />
            <p className="px-2 pt-3 text-[13px]" style={{ color: brand.neutralColor }}>
              Only your own conversations are saved here.
            </p>
          </div>
        </section>

        <section
          aria-label="Conversation"
          className="flex min-h-[560px] flex-col overflow-hidden"
          style={glass}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.12)" }}
          >
            <div>
              <h2 className="text-lg font-semibold" style={{ fontFamily: brand.fontHeading }}>
                {active ? active.title : "New conversation"}
              </h2>
              <p
                className="text-[13px]"
                style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
              >
                {state === "empty"
                  ? "Nothing asked yet"
                  : messages.length + " messages, saved automatically"}
              </p>
            </div>
            <span
              className="flex items-center gap-2 rounded-full px-3 py-1 text-[13px]"
              style={{
                color: brand.primaryColor,
                border: `1px solid color-mix(in srgb, ${brand.primaryColor} 35%, transparent)`,
              }}
            >
              <CheckCircle size={14} aria-hidden="true" /> Connected
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            {state === "loading" ? (
              <div aria-busy="true" aria-label="Opening conversation" className="space-y-4">
                {[72, 120, 96].map((h, i) => (
                  <div
                    key={i}
                    className="animate-pulse"
                    style={{
                      height: h,
                      width: i === 0 ? "60%" : "100%",
                      marginLeft: i === 0 ? "auto" : 0,
                      borderRadius: brand.radius,
                      backgroundColor: "rgba(255,255,255,0.08)",
                    }}
                  />
                ))}
              </div>
            ) : state === "empty" ? (
              <div className="space-y-5">
                <Empty
                  title="Ask your first question"
                  description="Type a question the way you would ask a colleague. I answer from the standards, procedures and handbooks your roles can open, and I show the page each answer came from."
                  action={
                    <Button
                      type="button"
                      className="np-focus min-h-11"
                      style={{
                        background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.accentColor})`,
                        color: brand.backgroundColor,
                        border: "none",
                      }}
                      onClick={() => setDraft(SUGGESTIONS[0])}
                    >
                      Use an example question
                    </Button>
                  }
                />
                <ul className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => setDraft(s)}
                        className="np-focus min-h-11 rounded-full px-4 py-2 text-left text-[13px] transition-colors hover:bg-white/10"
                        style={{
                          border: "1px solid rgba(255,255,255,0.14)",
                          color: brand.neutralColor,
                        }}
                      >
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <ol className="space-y-6" role="log" aria-live="polite" aria-busy={pending}>
                {messages.map((m, i) => (
                  <li key={i} className="np-msg">
                    {m.role === "user" ? (
                      <div className="flex justify-end">
                        <div className="max-w-[88%] sm:max-w-[72%]">
                          <p
                            className="mb-1 text-right text-[13px]"
                            style={{
                              color: brand.neutralColor,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            You, {m.at}
                          </p>
                          <p
                            className="px-4 py-3 text-base leading-relaxed"
                            style={{
                              borderRadius: brand.radius,
                              backgroundColor: `color-mix(in srgb, ${brand.primaryColor} 16%, transparent)`,
                              border: `1px solid color-mix(in srgb, ${brand.primaryColor} 38%, transparent)`,
                            }}
                          >
                            {m.text}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex max-w-[94%] gap-3 sm:max-w-[84%]">
                        <span
                          aria-hidden="true"
                          className="w-[3px] shrink-0 self-stretch rounded-full"
                          style={{
                            background: `linear-gradient(${brand.primaryColor}, ${brand.accentColor})`,
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className="mb-2 flex flex-wrap items-center gap-2 text-[13px]"
                            style={{
                              color: brand.neutralColor,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {m.kind === "grounded" ? (
                              <CheckCircle
                                size={14}
                                aria-hidden="true"
                                style={{ color: brand.primaryColor }}
                              />
                            ) : (
                              <AlertCircle
                                size={14}
                                aria-hidden="true"
                                style={{ color: brand.accentColor }}
                              />
                            )}
                            <span
                              style={{
                                color:
                                  m.kind === "grounded" ? brand.primaryColor : brand.accentColor,
                              }}
                            >
                              {m.kind === "grounded"
                                ? "Grounded answer"
                                : m.kind === "scope"
                                  ? "Outside what I do"
                                  : "No source found"}
                            </span>
                            <span>{m.at}</span>
                          </p>
                          <p className="text-base leading-relaxed">{m.text}</p>
                          {m.cites && m.cites.length > 0 && (
                            <div className="mt-4">
                              <h3
                                className="mb-2 text-[13px] font-semibold"
                                style={{ color: brand.neutralColor }}
                              >
                                Sources
                              </h3>
                              <ul className="flex flex-wrap gap-2">
                                {m.cites.map((c) => (
                                  <li key={c.doc + c.ref}>
                                    <button
                                      type="button"
                                      onClick={() => navigate("document-view")}
                                      className="np-focus flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-left text-[13px] transition-colors hover:bg-white/10"
                                      style={{
                                        border: `1px solid color-mix(in srgb, ${brand.accentColor} 48%, transparent)`,
                                        color: "#ffffff",
                                      }}
                                    >
                                      <FileText
                                        size={14}
                                        aria-hidden="true"
                                        style={{ color: brand.accentColor }}
                                      />
                                      <span className="font-medium">{c.doc}</span>
                                      <span
                                        style={{
                                          color: brand.neutralColor,
                                          fontVariantNumeric: "tabular-nums",
                                        }}
                                      >
                                        {c.ref}
                                      </span>
                                      <ChevronRight
                                        size={14}
                                        aria-hidden="true"
                                        style={{ color: brand.neutralColor }}
                                      />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {m.kind === "grounded" && m.used && (
                            <p
                              className="mt-3 text-[13px]"
                              style={{
                                color: brand.neutralColor,
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              Read {m.used}.
                            </p>
                          )}
                          {m.kind === "none" && (
                            <Button
                              type="button"
                              variant="ghost"
                              className="np-focus mt-3 min-h-11"
                              onClick={() => navigate("documents")}
                            >
                              Browse the document library
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))}

                {pending && (
                  <li
                    className="np-msg flex items-center gap-3 text-[15px]"
                    style={{ color: brand.neutralColor }}
                  >
                    <span aria-hidden="true" className="flex gap-1.5">
                      {[0, 1, 2].map((d) => (
                        <span
                          key={d}
                          className="np-dot inline-block h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: d === 2 ? brand.accentColor : brand.primaryColor,
                            animationDelay: d * 0.15 + "s",
                          }}
                        />
                      ))}
                    </span>
                    <span>Searching your documents and drafting the answer</span>
                  </li>
                )}

                {state === "error" && (
                  <li
                    className="np-msg px-4 py-4"
                    style={{
                      borderRadius: brand.radius,
                      border: `1px solid color-mix(in srgb, ${brand.accentColor} 55%, transparent)`,
                      backgroundColor: `color-mix(in srgb, ${brand.accentColor} 10%, transparent)`,
                    }}
                  >
                    <p className="flex items-center gap-2 text-base font-semibold">
                      <AlertCircle
                        size={16}
                        aria-hidden="true"
                        style={{ color: brand.accentColor }}
                      />{" "}
                      The answer stopped partway
                    </p>
                    <p className="mt-2 text-[15px]" style={{ color: brand.neutralColor }}>
                      The model request timed out after 30 seconds. Your question is still in the
                      box below, so nothing is lost.
                    </p>
                    <Button
                      type="button"
                      className="np-focus mt-4 min-h-11"
                      style={{
                        background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.accentColor})`,
                        color: brand.backgroundColor,
                        border: "none",
                      }}
                      onClick={() => {
                        setDraft("");
                        setState("ready");
                        setPending(true);
                        later(() => {
                          setPending(false);
                          setMessages((m) => [...m, buildReply(lastQ.current || draft)]);
                        }, 1100);
                      }}
                    >
                      Ask it again
                    </Button>
                  </li>
                )}
              </ol>
            )}
          </div>

          <form
            onSubmit={send}
            className="px-5 py-5"
            style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
          >
            <Label
              htmlFor="question"
              className="mb-2 block text-[13px] font-semibold"
              style={{ color: brand.neutralColor }}
            >
              Your question
            </Label>
            <Textarea
              id="question"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) send(e);
              }}
              placeholder="For example: which form records a dead line test on a 44 kV feeder?"
              className="np-focus w-full"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: brand.radius,
                color: "#ffffff",
              }}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px]" style={{ color: brand.neutralColor }}>
                Enter sends. Shift and Enter start a new line.
              </p>
              <Button
                type="submit"
                disabled={pending || !draft.trim()}
                className="np-focus min-h-11 px-6 text-base font-semibold disabled:opacity-45"
                style={{
                  background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.accentColor})`,
                  color: brand.backgroundColor,
                  border: "none",
                  borderRadius: brand.radius,
                }}
              >
                {pending ? "Answering" : "Ask"} <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </form>
        </section>
      </div>

      <div
        className="mt-6 flex flex-wrap items-center gap-2 text-[13px]"
        style={{ color: brand.neutralColor }}
      >
        <span>Preview a state:</span>
        {[
          ["ready", "Answered"],
          ["loading", "Opening"],
          ["empty", "New chat"],
          ["error", "Timed out"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              if (k === "error") {
                setDraft(lastQ.current || "Who has to sign off a switching order?");
                setPending(false);
              }
              if (k === "ready") setMessages(MAIN_THREAD);
              setState(k);
            }}
            className="np-focus min-h-11 rounded-full px-4 py-2 transition-colors hover:bg-white/10"
            style={{
              border: "1px solid rgba(255,255,255,0.14)",
              color: state === k ? brand.primaryColor : brand.neutralColor,
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
