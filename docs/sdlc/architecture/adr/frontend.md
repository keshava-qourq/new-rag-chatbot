<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Angular

## Decision Outcome

Chosen option: React 19, because Delivered as a responsive SPA that streams answers token-by-token, keeps scrollback of saved conversations, and renders clickable citations across phone, tablet and desktop browsers (NFR-009). Reads the API base URL from VITE_API_BASE_URL and sends Authorization: Bearer on every call.

## Consequences

A SPA on its own origin means auth cannot use cookies across to the API origin, so the app relies on an opaque bearer token stored client-side and revoked server-side on sign-out/expiry.
<!-- sdlc:auto:end adr -->