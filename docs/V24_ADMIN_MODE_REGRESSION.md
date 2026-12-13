# v24 Regression: Restore Admin Owner Mode and Service Separation

## User-reported regression
After installing v24, the owner reports that after logging in through the admin panel the app treats them like an ordinary user: it no longer recognizes the owner identity and the owner-only service set is missing.

## Findings from current development-branch source
- `buildSystemPrompt()` adds an OWNER IDENTITY guard that says the model must never identify the current chat user as the owner, and says the existing admin flag is only a UI hint. This guard is unconditional, including when `isCurrentAdmin()` is true. It therefore conflicts with the previous expected behavior where a successfully authenticated admin session receives the owner persona and admin-specific service instructions.
- The same prompt builder labels the authenticated admin prompt as `LEGACY ADMIN UI MODE — NOT A SECURITY PROOF` and explicitly restricts owner-only operations. This can suppress the owner experience even when the admin session exists.
- `isCurrentAdmin()` currently returns true only when `PUBLIC_BUILD_LOCK` is false and `dark_nexus_session.isAdmin` is true. `applyAuthSession()` uses that result to show the admin panel, admin persona, and owner badge.
- Login grants the admin session only when the normalized email equals `ADMIN_EMAIL` and `_verifyAdminKey(pass)` succeeds. If the session itself is ordinary-user state, the panel will remain hidden; this must be diagnosed separately from the prompt regression.

## Required fix in the next v24 update
1. Preserve the existing working admin login and normal-user login; do not wipe user settings, chat history, API keys, or existing admin password configuration.
2. After successful admin-panel authentication, restore a clear authenticated-admin state throughout the app: owner badge/name, admin persona, owner-specific prompt and full admin service/navigation visibility.
3. Keep ordinary users isolated: typing or saying the owner's name, claiming to be the owner, or knowing public creator details must never grant admin mode.
4. Make prompt rules conditional: if `isCurrentAdmin()` is true, provide the owner experience; if false, explicitly refuse owner impersonation and do not expose owner-only services.
5. Do not put owner credentials or recovery answers into the prompt, HTML, APK, Git history, or localStorage. A chat model must never see raw credentials.
6. Add tests for admin login, admin session persistence across app restart, admin badge and panel visibility, owner persona/service access, ordinary user impersonation, and logout/session expiry.
7. Plan a server-verified owner session for the secure backend migration. Client-side localStorage admin state is not strong authorization for high-impact operations.

## Release gate
Ship this regression fix together with the next planned v24 live-call update. Do not remove or downgrade existing admin services. Verify the owner and ordinary-user experiences separately before sharing the APK.