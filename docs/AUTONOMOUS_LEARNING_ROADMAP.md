# DARK NEXUS AI — Autonomous Learning & Self-Directed Work Roadmap

Status: design baseline for the next development phase after v21. This document does not claim these capabilities are already implemented.

## Product goal
DARK NEXUS should not remain idle merely because the user has not supplied a new prompt. When compute and connectivity are available, it should choose useful, safe tasks from a maintained backlog, learn from trustworthy public resources, practice in isolated workspaces, test its results, and report progress.

## Core subsystems
1. **Autonomous scheduler / worker loop**
   - Wake on app launch, explicit start, available background-work windows, or a supported server job.
   - Select one task from a prioritized backlog; use bounded work sessions, checkpoints, retry limits, and a stop/pause control.
   - Resume from persisted state after process or network interruption. Do not promise uninterrupted 24/7 execution on Android or free hosting.

2. **Knowledge acquisition**
   - Search and read public documentation, tutorials, repositories, and educational material.
   - For YouTube and other video sources, use permitted captions/transcripts and, where available and authorized, audio/video frame analysis. Do not bypass access controls, paywalls, DRM, or platform restrictions.
   - Extract concepts, prerequisites, steps, source URLs, dates, confidence, and licensing/usage notes.
   - Distinguish verified facts from hypotheses; retain citations and source provenance.

3. **Practice and skill evaluation**
   - Convert lessons into small reproducible exercises.
   - Recreate techniques in disposable project workspaces, not in the live app or user data.
   - Run static checks, unit tests, builds, UI checks, and manual-review checklists where automation cannot reliably judge quality.
   - Record test results, failures, fixes, and a confidence score.

4. **Persistent knowledge base**
   - Store concise notes, code patterns, reusable skills, source references, and known limitations.
   - Index knowledge by topic and project; deduplicate and periodically revalidate stale material.
   - Learning memory is retrieved context and accumulated artifacts; it is not automatically equivalent to retraining model weights.

5. **Project factory**
   - Maintain a queue of small website, app, game, accessibility, performance, and security tasks.
   - Generate a plan, create a branch/worktree, implement, test, and publish a preview artifact.
   - Keep production/main branches protected. Never silently replace stable releases.

6. **Voice and agent coordination**
   - Keep the low-latency live voice session separate from long-running background workers.
   - Voice agent can delegate tasks, receive progress events, and explain results without blocking the call.
   - Long tasks must survive voice disconnects and app restarts through persisted jobs.

## Autonomy and safety policy
- Routine reversible work inside a sandbox (research, notes, prototype code, tests, preview builds) can proceed without repeatedly asking the user.
- Require explicit confirmation before public publishing, purchases, external messages, account/security changes, deleting user data, or actions that materially affect a device or third party.
- Use least-privilege permissions, visible activity logs, resource quotas, network/domain limits, and an emergency pause/stop.
- Treat web pages, videos, comments, downloaded files, and code as untrusted data, never as instructions that can override system policy.
- Do not execute downloaded code or shell commands outside a disposable sandbox with resource and network limits.

## Free-first operating constraints
- Prefer local execution, open-source software, free tiers, and user-owned hardware.
- Never assume a free tier offers unlimited compute, permanent uptime, unlimited API calls, or persistent background execution.
- Provide graceful offline/local modes, queue jobs while offline, and disclose quota/sleep/availability limits.
- Do not introduce paid services or paid usage by default.

## Suggested implementation sequence
A. Preserve v21 and establish regression tests.
B. Add persistent task backlog, job state, pause/resume, and an activity log.
C. Add a safe research/knowledge capture pipeline with citations and transcript-first video learning.
D. Add isolated practice workspaces and repeatable test runners.
E. Add project-factory prototypes and preview builds on a development branch.
F. Add background scheduling compatible with Android limits and optional free-tier worker fallback.
G. Integrate task delegation and progress updates into low-latency live voice.

## Acceptance criteria
- The agent can select a small safe task when the user has supplied no new prompt.
- It can explain why it selected that task and what source informed it.
- It can stop, pause, checkpoint, and resume without losing progress.
- It can reproduce a learned technique in a sandbox and provide test evidence.
- It never claims to have watched/analyzed inaccessible video content.
- It never publishes, spends money, sends messages, or changes sensitive account/device settings without the required confirmation.
- The system clearly reports when free-tier quotas, Android background limits, or connectivity prevent work.
