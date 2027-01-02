# League desk operating notes

Mira is an illustrated, text-based stadium announcer. Signed-in players can open **Story Mode → Tournaments → League desk** for the current log and device alert preference. **Past tournaments** keeps each completed event’s log with its results. Events completed before installation have no reconstructed commentary.

**Admin → Tournaments** controls server-wide alerts separately from event recording. Manual events offer 5, 10, 15, 20, 30, 45 or 60 minutes of registration. The existing five-minute default and Friday schedule are unchanged. Automatic reminders apply only to milestones inside the window. A five-minute registration has one opening call. A full event announces capacity instead of inviting more entrants.

The game polls through the existing notice service every five seconds. Administrator messages take precedence. Arcade guests receive public registration and cancellation calls. Signed-in players also get competition coverage. Only the latest call from the last two minutes surfaces. Concurrent rules or recap messages accompany the round call. Menus show a dismissible portrait, a shortcut where safe and a brief existing coin cue when effects are enabled. During matches a silent, click-through headline disappears after 5.5 seconds. No external notifications are sent.

The server records public calls in SQLite cup_calls with a unique tournament ID and event key pair. Registration, draft, battle and payout messages follow authoritative changes. Repeated ticks cannot duplicate a milestone. A late restart skips elapsed windows. This does not restore in-memory live matches. Existing installations should update the entire public directory and story.mjs together. No new server entry point or manual migration is required.

Each round highlights up to one early result and recaps a completed matchup when available. A previous champion has a first-place achievement in one of the three formats at entry. An upset requires two humans and a played victory by a non-champion over a champion. Only 6–5 scores qualify for a close finish. Forfeits, timeouts and byes cannot generate those calls. Featured matches favor human competitors, former champions and wins in this event. Matchup commentary never queries private cards or spectator frames.

Run node tests/commentary.mjs, node tests/tournaments.mjs, node tests/admin.mjs and node tests/story.mjs before release. Continue with the [development plan](academy-roadmap.md).
