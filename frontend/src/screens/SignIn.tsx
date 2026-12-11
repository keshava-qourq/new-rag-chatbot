// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const PRODUCT = "NEW RAG CHATBOT";
const SCREEN = "Sign in with SSO";
const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [domain, setDomain] = React.useState("");
  const [status, setStatus] = React.useState("");
  const glass = { backgroundColor: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: brand.radius };
  const glow = `0 20px 60px -10px ${mix(brand.primaryColor, 70)}`;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden text-white" style={{ fontFamily: brand.fontBody }}>
      <div aria-hidden className="absolute -left-32 top-[-120px] h-[520px] w-[520px] rounded-full blur-[120px]" style={{ backgroundColor: mix(brand.primaryColor, 70) }} />
      <div aria-hidden className="absolute bottom-[-160px] right-[-80px] h-[560px] w-[560px] rounded-full blur-[130px]" style={{ backgroundColor: mix(brand.accentColor, 60) }} />
      <p className="absolute left-10 top-8 text-lg font-bold" style={{ fontFamily: brand.fontHeading }}>{PRODUCT}</p>

      <main className="relative w-full max-w-[420px] p-10 backdrop-blur-2xl" style={{ ...glass, boxShadow: "0 40px 120px -20px rgba(0,0,0,0.6)" }}>
        <p className="inline-flex rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: mix(brand.accentColor, 25), color: "#fff" }}>● Identity provider online</p>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight" style={{ fontFamily: brand.fontHeading }}>{SCREEN}</h1>
        <p className="mt-2 text-sm text-white/65">You were signed out, your session expired, or your access was withdrawn. Sign in with your corporate account to reach your saved conversations.</p>
        {status ? (
          <p role="status" className="mt-8 p-4 text-sm font-semibold" style={{ ...glass, boxShadow: glow }}>{status}</p>
        ) : (
          <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); setStatus(`Opening single sign-on${email ? ` for ${email}` : ""}. Approve the prompt at your identity provider and your conversations open next.`); }}>
            <label htmlFor="tech-email" className="sr-only">Work email</label>
            <input id="tech-email" type="email" required placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full px-4 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2" style={glass} />
            <label htmlFor="tech-domain" className="sr-only">Organisation sign-in domain</label>
            <input id="tech-domain" type="text" required placeholder="Organisation sign-in domain" value={domain} onChange={(e) => setDomain(e.target.value)} className="h-12 w-full px-4 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2" style={glass} />
            <button type="submit" className="h-12 w-full text-sm font-bold text-white transition-transform hover:scale-[1.02]" style={{ background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`, borderRadius: brand.radius, boxShadow: glow }}>
              Continue with single sign-on
            </button>
          </form>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          {["Microsoft Entra ID", "Okta"].map((p) => (
            <button key={p} type="button" onClick={() => setStatus(`Opening ${p}. Finish signing in there and you come straight back to your conversations.`)} className="h-11 text-sm font-semibold hover:bg-white/10" style={glass}>{p}</button>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-white/60">Session still valid on this device? <button type="button" onClick={() => navigate("chat")} className="font-bold" style={{ color: brand.accentColor }}>Open the chat</button></p>
      </main>
    </div>
  );
}
