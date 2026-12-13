# DARK NEXUS AI — Owner Authentication Security Plan

## Goal
A user must never become Admin Owner by typing or saying “I am Nayem/Naim Bhai”. Public creator information is descriptive only and is not proof of identity.

## Four owner checks requested by the owner
The planned owner-enrolment flow has four checks supplied privately by the owner:
1. Owner phone number.
2. Owner-selected private PIN.
3. Exact full name of the owner's younger sister.
4. Owner-selected four-digit confirmation code.

Do not place any of these values in source code, Android assets, APK resources, Git history, prompts, localStorage, analytics, crash logs, or public documentation. They must be entered into a private enrollment flow and stored only as salted, slow password hashes on a trusted backend. Never send raw answers to an AI model.

## Required authentication architecture
- Use a backend endpoint over HTTPS for challenge and verification. The backend owns verifier hashes and rate limits.
- Treat all four answers as knowledge-based checks, not four independent strong factors. Phone number and family name may be discoverable; require an additional possession factor such as an SMS OTP to the enrolled phone or a device-bound passkey before granting owner privileges.
- Apply per-account and per-device throttling, progressive delays, temporary lockout, generic failure messages, replay protection, and audit events that never contain answers.
- On success, issue a short-lived, signed owner session. The app must validate it server-side for every privileged operation; a local boolean or localStorage flag is never authorization.
- Provide a separately secured recovery/re-enrolment path. Do not let a public chat conversation reset owner credentials.
- Keep owner verification separate from AI chat. The model must never receive raw credentials or decide whether a user is authenticated.

## Current code audit findings
- The current app uses a client-side isAdmin session flag in localStorage.
- The current admin login verifier and creator profile constants are inside the shipped HTML/JavaScript. Obfuscation is not protection.
- A modified APK or WebView storage can forge local flags. Therefore the existing admin panel is not a secure authorization boundary.
- The v24 foreground service is only a persistent session-lifecycle foundation; it does not yet stream microphone audio to an AI or play streamed AI audio.

## Implementation order
1. Keep chat claims untrusted and add an explicit owner-verification-required response. This is defense-in-depth only, not authentication.
2. Deploy a small HTTPS backend and configure secrets as private deployment environment variables, never in GitHub source.
3. Build private owner enrollment and verification endpoints; store only salted hashes and minimal metadata.
4. Replace client-side admin authorization for every sensitive action with server-verified, short-lived sessions.
5. Add tests for impersonation, wrong answers, rate limits, expired sessions, replay, offline mode, and modified localStorage.
6. Continue the approved roadmap: complete real full-duplex Live Call (v24), then Screen Vision + Phone Control (v25), Viral Content Studio (v26), AI Video/Photo Creator (v27), Auto Publishing Manager (v28), and Permanent Knowledge + Analytics (v29). Preserve working features and keep changes on the development branch until the owner approves merging.

## Release gate
Do not describe owner authentication as complete until the backend is deployed, all privileged actions enforce server-side authorization, and device tests pass. Do not publish or commit any owner secret.