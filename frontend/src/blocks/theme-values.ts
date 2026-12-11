import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-sm font-medium text-red-600",
    field: "flex flex-col gap-2",
    form: "flex flex-col gap-6",
    input:
      "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    label: "text-sm font-medium text-[var(--brand-fg-muted)]",
    link: "text-sm font-semibold text-[var(--brand-primary)] underline-offset-4 transition hover:text-[var(--brand-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    notice:
      "mt-4 rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[var(--brand-fg-muted)]",
    root: "mx-auto w-full max-w-md rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.07] p-8 backdrop-blur-xl shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)]",
    sso: "mt-6 flex flex-col gap-3 border-t border-white/10 pt-6",
    ssoButton:
      "flex w-full items-center justify-center gap-2 rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-[var(--brand-fg)] transition hover:bg-[var(--brand-hover)] hover:border-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    submit:
      "w-full rounded-[var(--brand-radius)] bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] px-6 py-3 text-base font-bold text-[var(--brand-bg)] shadow-[0_20px_50px_-12px_var(--brand-primary)] transition hover:brightness-110 hover:shadow-[0_24px_60px_-10px_var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    title:
      "mb-8 text-3xl font-extrabold tracking-tight text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
  },
  DataForm: {
    actions: "flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-6",
    checkbox:
      "h-5 w-5 rounded-md border border-white/20 bg-white/[0.06] accent-[var(--brand-primary)] transition hover:border-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    error: "text-sm font-medium text-red-600",
    field: "flex flex-col gap-2",
    input:
      "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    label: "text-sm font-medium text-[var(--brand-fg-muted)]",
    notice:
      "rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[var(--brand-fg-muted)]",
    root: "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.07] p-8 backdrop-blur-xl shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)] flex flex-col gap-6",
    select:
      "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--brand-fg)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    submit:
      "rounded-[var(--brand-radius)] bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] px-8 py-3 text-base font-bold text-[var(--brand-bg)] shadow-[0_20px_50px_-12px_var(--brand-primary)] transition hover:brightness-110 hover:shadow-[0_24px_60px_-10px_var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    textarea:
      "min-h-32 w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
  },
  DataList: {
    action:
      "rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-[var(--brand-fg)] transition hover:bg-[var(--brand-hover)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    badge:
      "inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--brand-accent)]",
    empty: "py-16 text-center text-base text-[var(--brand-fg-muted)]",
    error: "py-4 text-sm font-medium text-red-600",
    image: "h-16 w-16 shrink-0 rounded-[var(--brand-radius)] border border-white/15 object-cover",
    item: "flex items-center gap-4 rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] p-4 transition cursor-pointer hover:bg-[var(--brand-hover)] hover:border-[var(--brand-accent)] hover:shadow-[0_24px_60px_-20px_var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    itemMeta:
      "ml-auto text-2xl font-extrabold tabular-nums text-[var(--brand-primary)] font-[family-name:var(--brand-font-heading)]",
    itemSubtitle: "text-sm text-[var(--brand-fg-muted)]",
    itemTitle:
      "text-lg font-bold tracking-tight text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "flex flex-col gap-4",
    root: "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.07] p-6 backdrop-blur-xl shadow-[0_40px_80px_-24px_rgba(0,0,0,0.7)] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)]",
    search:
      "mb-6 w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    skeleton: "h-20 w-full animate-pulse rounded-[var(--brand-radius)] bg-white/10",
  },
  DataTable: {
    cell: "px-6 py-4 align-middle text-[var(--brand-fg)]",
    empty: "px-6 py-16 text-center text-base text-[var(--brand-fg-muted)]",
    error: "px-6 py-5 text-sm font-medium text-red-600",
    filter:
      "rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-accent)] hover:text-[var(--brand-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    head: "bg-white/[0.04]",
    headCell:
      "px-6 py-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "min-w-10 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm text-[var(--brand-fg)] transition hover:bg-[var(--brand-hover)] hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    pagination: "flex items-center justify-end gap-2 px-6 py-5 border-t border-white/10",
    root: "w-full rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.07] backdrop-blur-xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] text-[var(--brand-fg)] font-[family-name:var(--brand-font-body)] overflow-hidden",
    row: "border-b border-white/10 transition cursor-pointer hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-inset",
    search:
      "w-full max-w-xs rounded-[var(--brand-radius)] border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] transition hover:border-[var(--brand-primary)] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-bg)]",
    skeleton: "h-5 w-full animate-pulse rounded-[var(--brand-radius)] bg-white/10",
    table: "w-full border-collapse text-left text-sm",
    toolbar: "flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-white/10",
  },
};
