// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataTable, DataForm } from "@/blocks";

const { Button, Label, Select, Badge, Avatar, Separator, Tabs, Stat, Empty } = UI;

const { X, Users, Clock, Download, AlertCircle, CheckCircle } = Icons;

// Users & Roles — admin screen for the RAG chatbot (US-011 role mapping/assignment, US-010 sessions)
const tint = (hex, a) => {
  const n = parseInt(String(hex).replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const ROLES = [
  { value: "Admin", label: "Admin" },
  { value: "Content manager", label: "Content manager" },
  { value: "Control room", label: "Control room" },
  { value: "Field crew", label: "Field crew" },
  { value: "Compliance reviewer", label: "Compliance reviewer" },
];

const SEED = [
  {
    id: "u-104",
    display_name: "Mira Castellanos",
    email: "mira.castellanos@northbendpower.com",
    role: "Admin",
    source: "Entra ID claim",
    is_active: true,
    sessions: 1,
    session_ends: "17:40 today",
    last_seen: "Today 09:12",
    created_at: "11 Mar 2024",
    oidc_subject: "a41f…9c02",
  },
  {
    id: "u-118",
    display_name: "Dwayne Okafor",
    email: "dwayne.okafor@northbendpower.com",
    role: "Content manager",
    source: "Entra ID claim",
    is_active: true,
    sessions: 2,
    session_ends: "16:05 today",
    last_seen: "Today 08:40",
    created_at: "02 Sep 2024",
    oidc_subject: "77bd…14e8",
  },
  {
    id: "u-131",
    display_name: "Hélène Thibault",
    email: "helene.thibault@northbendpower.com",
    role: null,
    source: null,
    is_active: true,
    sessions: 1,
    session_ends: "18:20 today",
    last_seen: "Today 10:26",
    created_at: "09 Dec 2026",
    oidc_subject: "c902…b7a1",
  },
  {
    id: "u-096",
    display_name: "Ray Bergstrom",
    email: "ray.bergstrom@northbendpower.com",
    role: "Field crew",
    source: "Assigned by Mira Castellanos",
    is_active: true,
    sessions: 2,
    session_ends: "15:55 today",
    last_seen: "Today 07:18",
    created_at: "27 Jan 2025",
    oidc_subject: "1d7e…6630",
  },
  {
    id: "u-142",
    display_name: "Jonah Weatherell",
    email: "jonah.weatherell@northbendpower.com",
    role: "Control room",
    source: "Entra ID claim",
    is_active: true,
    sessions: 0,
    session_ends: null,
    last_seen: "Yesterday 18:47",
    created_at: "14 Jun 2025",
    oidc_subject: "f3aa…0d55",
  },
  {
    id: "u-087",
    display_name: "Tessa Lindqvist",
    email: "tessa.lindqvist@northbendpower.com",
    role: "Compliance reviewer",
    source: "Entra ID claim",
    is_active: false,
    sessions: 0,
    session_ends: null,
    last_seen: "04 Dec 2026",
    created_at: "19 Aug 2023",
    oidc_subject: "5b10…ae42",
    deactivated_on: "4 Dec 2026",
  },
  {
    id: "u-150",
    display_name: "Caleb Nunez",
    email: "caleb.nunez@northbendpower.com",
    role: null,
    source: null,
    is_active: true,
    sessions: 1,
    session_ends: "19:10 today",
    last_seen: "Today 11:02",
    created_at: "10 Dec 2026",
    oidc_subject: "ee31…77fd",
  },
  {
    id: "u-073",
    display_name: "Amrita Deshmukh",
    email: "amrita.deshmukh@northbendpower.com",
    role: "Field crew",
    source: "Entra ID claim",
    is_active: true,
    sessions: 3,
    session_ends: "20:00 today",
    last_seen: "Today 06:55",
    created_at: "05 May 2023",
    oidc_subject: "92cc…3418",
  },
];

const COLUMNS = [
  { key: "display_name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "source", label: "Role source" },
  { key: "sessions", label: "Sessions" },
  { key: "status", label: "Status" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [users, setUsers] = React.useState(SEED);
  const [tab, setTab] = React.useState("all");
  const [selectedId, setSelectedId] = React.useState(null);
  const [draftRole, setDraftRole] = React.useState("");
  const [queueDraft, setQueueDraft] = React.useState({});
  const [note, setNote] = React.useState("");
  const [panelNote, setPanelNote] = React.useState("");
  const [error, setError] = React.useState("");
  const [confirming, setConfirming] = React.useState(false);
  const [syncing, setSyncing] = React.useState(false);
  const [syncedAt, setSyncedAt] = React.useState("11:48");
  const [policy, setPolicy] = React.useState("8h");
  const cancelRef = React.useRef(null);

  React.useEffect(() => {
    if (!syncing) return;
    const t = setTimeout(() => {
      setSyncing(false);
      setSyncedAt("12:06");
    }, 1100);
    return () => clearTimeout(t);
  }, [syncing]);

  React.useEffect(() => {
    if (confirming && cancelRef.current) cancelRef.current.focus();
  }, [confirming]);

  const selected = users.find((u) => u.id === selectedId) || null;
  const waiting = users.filter((u) => u.is_active && !u.role);
  const activeCount = users.filter((u) => u.is_active).length;
  const openSessions = users.reduce((n, u) => n + (u.is_active ? u.sessions : 0), 0);
  const adminCount = users.filter((u) => u.is_active && u.role === "Admin").length;

  const select = (id) => {
    const u = users.find((x) => x.id === id);
    setSelectedId(id);
    setDraftRole(u && u.role ? u.role : "");
    setConfirming(false);
    setError("");
    setPanelNote("");
  };

  const assignFromQueue = (u) => {
    const role = queueDraft[u.id];
    if (!role) return;
    setUsers(users.map((x) => (x.id === u.id ? { ...x, role, source: "Assigned by you" } : x)));
    setNote(`${role} assigned to ${u.display_name}. It applies to her next question.`);
    setQueueDraft({ ...queueDraft, [u.id]: "" });
  };

  const saveRole = () => {
    if (!selected || !draftRole || draftRole === selected.role) return;
    setUsers(
      users.map((x) =>
        x.id === selected.id ? { ...x, role: draftRole, source: "Assigned by you" } : x,
      ),
    );
    setPanelNote(`Role saved. ${selected.display_name} now holds ${draftRole}.`);
    setError("");
  };

  const deactivate = () => {
    if (!selected) return;
    if (selected.role === "Admin" && adminCount <= 1) {
      setConfirming(false);
      setError(
        `${selected.display_name} is the only active admin. Give someone else the Admin role first, then deactivate this account.`,
      );
      return;
    }
    const ended = selected.sessions;
    setUsers(
      users.map((x) =>
        x.id === selected.id
          ? {
              ...x,
              is_active: false,
              sessions: 0,
              session_ends: null,
              deactivated_on: "11 Dec 2026",
            }
          : x,
      ),
    );
    setConfirming(false);
    setPanelNote(
      `Account deactivated. ${ended} ${ended === 1 ? "session was" : "sessions were"} ended and sign-in is blocked.`,
    );
  };

  const restore = () => {
    setUsers(
      users.map((x) =>
        x.id === selected.id ? { ...x, is_active: true, deactivated_on: null } : x,
      ),
    );
    setPanelNote(`Access restored. ${selected.display_name} must sign in through SSO again.`);
  };

  const visible = users.filter((u) =>
    tab === "waiting" ? u.is_active && !u.role : tab === "inactive" ? !u.is_active : true,
  );
  const rows = visible.map((u) => ({
    id: u.id,
    display_name: u.display_name,
    email: u.email,
    role: u.role || "Not assigned",
    source: u.source || "No claim sent",
    sessions: u.sessions ? `${u.sessions} open` : "None",
    status: u.is_active ? "Active" : "Deactivated",
  }));

  const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]";
  const GLASS = "rounded-[var(--r)] border border-[var(--hair)] bg-[var(--glass)] backdrop-blur-xl";
  const muted = { color: brand.neutralColor };

  const Pill = ({ left, right, strong }) => (
    <span
      className="inline-flex items-center overflow-hidden rounded-full border text-xs"
      style={{
        borderColor: strong ? tint(brand.accentColor, 0.5) : "rgba(255,255,255,0.18)",
        backgroundColor: strong ? tint(brand.accentColor, 0.14) : "rgba(255,255,255,0.05)",
      }}
    >
      <span
        className="px-3 py-1 font-semibold"
        style={{ color: strong ? brand.accentColor : "rgba(255,255,255,0.92)" }}
      >
        {left}
      </span>
      <span
        className="h-5 w-px"
        style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
        aria-hidden="true"
      />
      <span className="px-3 py-1" style={muted}>
        {right}
      </span>
    </span>
  );

  return (
    <div
      className="min-h-full space-y-8 p-4 sm:p-6 lg:p-8"
      style={{
        "--r": brand.radius,
        "--ring": brand.primaryColor,
        "--bg": brand.backgroundColor,
        "--hair": "rgba(255,255,255,0.13)",
        "--glass": "rgba(255,255,255,0.06)",
        backgroundColor: brand.backgroundColor,
        color: "rgba(255,255,255,0.92)",
        fontFamily: brand.fontBody,
      }}
    >
      <style>{`
        @keyframes npIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .np-in { animation: npIn 220ms ease-out both; }
        @media (prefers-reduced-motion: reduce) { .np-in { animation: none; } }
      `}</style>

      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1
            className="text-3xl font-bold leading-tight sm:text-4xl"
            style={{ fontFamily: brand.fontHeading }}
          >
            Users and roles
          </h1>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed" style={muted}>
            Roles arrive with each Entra ID sign-in. Where no group claim is sent, assign one here.
            Deactivating an account ends its open sessions straight away.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 text-sm" style={muted}>
            <Clock size={14} aria-hidden="true" />
            {syncing ? "Reading group claims…" : `Directory synced ${syncedAt}`}
          </span>
          <Button
            variant="secondary"
            onClick={() => setSyncing(true)}
            disabled={syncing}
            className={`${FOCUS} disabled:opacity-60`}
          >
            <Download size={14} aria-hidden="true" /> Sync from Entra ID
          </Button>
          <Button variant="ghost" onClick={() => navigate("audit-log")} className={FOCUS}>
            Open audit log
          </Button>
        </div>
      </header>

      <div
        className={`${GLASS} grid grid-cols-1 sm:grid-cols-3`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <Stat
          label="Active accounts"
          value={String(activeCount)}
          hint="Signed in through staff SSO"
          className="p-6"
        />
        <Stat
          label="Waiting on a role"
          value={String(waiting.length)}
          hint="No group claim from Entra ID"
          className="p-6 sm:border-l sm:border-[var(--hair)]"
        />
        <Stat
          label="Open sessions"
          value={String(openSessions)}
          hint={`Each ends after ${policy === "4h" ? "4" : policy === "12h" ? "12" : "8"} hours idle`}
          className="p-6 sm:border-l sm:border-[var(--hair)]"
        />
      </div>

      <section aria-labelledby="queue-h" className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 -top-4 h-24 rounded-full blur-3xl"
          style={{ backgroundColor: tint(brand.accentColor, 0.28) }}
        />
        <div
          className="relative rounded-[var(--r)] border bg-[var(--glass)] p-6 backdrop-blur-xl sm:p-8"
          style={{
            borderColor: tint(brand.accentColor, 0.38),
            boxShadow: `0 0 60px -18px ${tint(brand.accentColor, 0.5)}`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="queue-h"
              className="text-xl font-bold"
              style={{ fontFamily: brand.fontHeading }}
            >
              Waiting on a role
            </h2>
            <Badge variant="accent" style={{ fontVariantNumeric: "tabular-nums" }}>
              {waiting.length} people
            </Badge>
          </div>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed" style={muted}>
            Entra ID sent no group claim for these accounts. They can sign in, but every answer
            comes back empty until a role gives them document entitlements.
          </p>

          {note ? (
            <p
              role="status"
              className="np-in mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
              style={{
                backgroundColor: tint(brand.primaryColor, 0.16),
                color: "rgba(255,255,255,0.95)",
              }}
            >
              <CheckCircle size={15} aria-hidden="true" /> {note}
            </p>
          ) : null}

          {waiting.length === 0 ? (
            <div className="mt-6 rounded-[var(--r)] border border-dashed border-[var(--hair)] p-6">
              <p className="font-semibold">Every active account has a role</p>
              <p className="mt-1 max-w-[56ch] text-sm" style={muted}>
                Entra ID covered the rest this week. Anyone who signs in without a group claim lands
                here within a minute.
              </p>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {waiting.map((u) => (
                <li
                  key={u.id}
                  className="np-in flex flex-wrap items-center gap-4 rounded-[var(--r)] border border-[var(--hair)] p-4"
                  style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
                >
                  <Avatar name={u.display_name} />
                  <div className="min-w-[180px] flex-1">
                    <p className="font-semibold">{u.display_name}</p>
                    <p className="text-sm" style={muted}>
                      {u.email}
                    </p>
                  </div>
                  <Pill left="No role" right="No claim" strong />
                  <div className="flex flex-wrap items-end gap-3">
                    <div>
                      <Label htmlFor={`role-${u.id}`} className="sr-only">
                        Role for {u.display_name}
                      </Label>
                      <Select
                        id={`role-${u.id}`}
                        className={`w-52 ${FOCUS}`}
                        value={queueDraft[u.id] || ""}
                        onChange={(e) => setQueueDraft({ ...queueDraft, [u.id]: e.target.value })}
                        options={[{ value: "", label: "Choose a role" }, ...ROLES]}
                      />
                    </div>
                    <Button
                      onClick={() => assignFromQueue(u)}
                      disabled={!queueDraft[u.id]}
                      className={`${FOCUS} font-semibold disabled:opacity-40`}
                      style={
                        queueDraft[u.id]
                          ? {
                              backgroundImage: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                              color: brand.backgroundColor,
                            }
                          : {
                              backgroundColor: "rgba(255,255,255,0.1)",
                              color: "rgba(255,255,255,0.75)",
                            }
                      }
                    >
                      Assign role
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="dir-h" className="order-last space-y-4 lg:order-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="dir-h" className="text-xl font-bold" style={{ fontFamily: brand.fontHeading }}>
              Directory
            </h2>
            <p className="text-sm" style={muted}>
              Select a row to manage roles and sessions.
            </p>
          </div>
          <Tabs
            tabs={[
              { key: "all", label: `Everyone (${users.length})` },
              { key: "waiting", label: `Waiting on a role (${waiting.length})` },
              { key: "inactive", label: `Deactivated (${users.length - activeCount})` },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div
            className={`${GLASS} overflow-hidden`}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            <DataTable
              columns={COLUMNS}
              rows={rows}
              searchKeys={["display_name", "email", "role"]}
              pageSize={8}
              state={syncing ? "loading" : rows.length ? "ready" : "empty"}
              emptyText={
                tab === "inactive"
                  ? "No accounts have been deactivated. Deactivating one ends its sessions and lists it here."
                  : "Nobody matches that. Try a surname or the part of the address before the @."
              }
              onRowClick={(r) => select(r.id)}
            />
          </div>
        </section>

        <aside className="space-y-6">
          <h2 className="sr-only">Account details</h2>
          {selected ? (
            <div
              className={`${GLASS} np-in p-6`}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  if (confirming) setConfirming(false);
                  else setSelectedId(null);
                }
              }}
            >
              <div className="flex items-start gap-3">
                <Avatar name={selected.display_name} />
                <div className="min-w-0 flex-1">
                  <h3
                    className="truncate text-lg font-bold"
                    style={{ fontFamily: brand.fontHeading }}
                  >
                    {selected.display_name}
                  </h3>
                  <p className="truncate text-sm" style={muted}>
                    {selected.email}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Close account details"
                  onClick={() => setSelectedId(null)}
                  className={FOCUS}
                >
                  <X size={16} aria-hidden="true" />
                </Button>
              </div>

              <div className="mt-4">
                <Pill
                  left={selected.role || "No role"}
                  right={selected.source || "No claim sent"}
                  strong={!selected.role}
                />
              </div>

              <dl
                className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                <div>
                  <dt style={muted}>Directory ID</dt>
                  <dd className="font-medium">{selected.oidc_subject}</dd>
                </div>
                <div>
                  <dt style={muted}>Added</dt>
                  <dd className="font-medium">{selected.created_at}</dd>
                </div>
                <div>
                  <dt style={muted}>Last seen</dt>
                  <dd className="font-medium">{selected.last_seen}</dd>
                </div>
                <div>
                  <dt style={muted}>Status</dt>
                  <dd className="font-medium">
                    {selected.is_active ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle size={14} aria-hidden="true" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <X size={14} aria-hidden="true" /> Deactivated
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="my-5">
                <Separator className="opacity-20" />
              </div>

              <Label htmlFor="panel-role">Role</Label>
              <p className="mb-2 mt-1 text-xs leading-relaxed" style={muted}>
                A role you set by hand holds until Entra ID sends a group claim for this person.
              </p>
              <Select
                id="panel-role"
                className={`w-full ${FOCUS}`}
                value={draftRole}
                onChange={(e) => {
                  setDraftRole(e.target.value);
                  setPanelNote("");
                }}
                options={[{ value: "", label: "Choose a role" }, ...ROLES]}
              />
              <Button
                onClick={saveRole}
                disabled={!draftRole || draftRole === selected.role}
                className={`${FOCUS} mt-3 w-full font-semibold disabled:opacity-40`}
                style={{ backgroundColor: brand.primaryColor, color: brand.backgroundColor }}
              >
                Save role
              </Button>

              <div className="my-5">
                <Separator className="opacity-20" />
              </div>

              <h4 className="text-sm font-semibold">Sessions</h4>
              {selected.is_active ? (
                <p className="mt-1 text-sm leading-relaxed" style={muted}>
                  {selected.sessions === 0
                    ? "No open sessions. The last one expired after the idle limit."
                    : `${selected.sessions} open ${selected.sessions === 1 ? "session" : "sessions"}. The newest ends ${selected.session_ends}.`}
                </p>
              ) : (
                <p className="mt-1 text-sm leading-relaxed" style={muted}>
                  Deactivated {selected.deactivated_on}. All sessions were ended and sign-in is
                  refused.
                </p>
              )}

              {error ? (
                <p
                  role="alert"
                  className="np-in mt-4 flex items-start gap-2 rounded-[var(--r)] p-3 text-sm leading-relaxed"
                  style={{
                    backgroundColor: tint(brand.accentColor, 0.16),
                    border: `1px solid ${tint(brand.accentColor, 0.45)}`,
                  }}
                >
                  <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {error}
                </p>
              ) : null}

              {panelNote ? (
                <p
                  role="status"
                  className="np-in mt-4 flex items-start gap-2 text-sm leading-relaxed"
                >
                  <CheckCircle
                    size={16}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                    style={{ color: brand.primaryColor }}
                  />
                  {panelNote}
                </p>
              ) : null}

              {selected.is_active ? (
                confirming ? (
                  <div
                    role="alertdialog"
                    aria-label={`Confirm deactivating ${selected.display_name}`}
                    className="np-in mt-4 rounded-[var(--r)] border border-[var(--hair)] p-4"
                    style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                  >
                    <p className="text-sm leading-relaxed">
                      Deactivate {selected.display_name}? {selected.sessions} open{" "}
                      {selected.sessions === 1 ? "session ends" : "sessions end"} at once and the
                      account cannot sign in again until an admin restores it.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        ref={cancelRef}
                        variant="secondary"
                        size="sm"
                        onClick={() => setConfirming(false)}
                        className={FOCUS}
                      >
                        Keep access
                      </Button>
                      <Button
                        size="sm"
                        onClick={deactivate}
                        className={`${FOCUS} font-semibold`}
                        style={{
                          backgroundColor: "transparent",
                          border: "1px solid rgba(255,255,255,0.5)",
                          color: "rgba(255,255,255,0.95)",
                        }}
                      >
                        Deactivate and end sessions
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setConfirming(true);
                      setError("");
                    }}
                    className={`${FOCUS} mt-4 w-full`}
                  >
                    Deactivate account
                  </Button>
                )
              ) : (
                <Button variant="secondary" onClick={restore} className={`${FOCUS} mt-4 w-full`}>
                  Restore access
                </Button>
              )}
            </div>
          ) : (
            <div className={`${GLASS} p-6`}>
              <Empty
                title="Nobody selected yet"
                description="Pick a person in the directory to see where their role came from, how many sessions are open, and to deactivate the account."
                action={
                  <Button variant="secondary" onClick={() => setTab("waiting")} className={FOCUS}>
                    Show who needs a role
                  </Button>
                }
              />
            </div>
          )}

          <section aria-labelledby="policy-h" className={`${GLASS} p-6`}>
            <h3 id="policy-h" className="text-sm font-semibold">
              Session policy
            </h3>
            <p className="mb-4 mt-1 text-xs leading-relaxed" style={muted}>
              Sessions also end the moment someone signs out, and the moment an account is
              deactivated.
            </p>
            <DataForm
              fields={[
                {
                  key: "session_ttl",
                  label: "Sessions end after",
                  type: "select",
                  required: true,
                  options: [
                    { value: "4h", label: "4 hours of inactivity" },
                    { value: "8h", label: "8 hours of inactivity" },
                    { value: "12h", label: "12 hours of inactivity" },
                  ],
                },
              ]}
              defaultValues={{ session_ttl: policy }}
              submitLabel="Save session policy"
              successMessage="Saved. The new limit takes effect at the next sign-in."
              onSubmit={(values) => setPolicy(values.session_ttl)}
            />
          </section>
        </aside>
      </div>
    </div>
  );
}
