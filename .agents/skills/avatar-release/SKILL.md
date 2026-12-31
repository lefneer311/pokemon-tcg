---
name: avatar-release
description: Use for verifying, packaging or checking rollback of an approved avatar library.
---

Start at the repository root. Read AGENTS.md and quality/README.md.

Follow $avatar-review first. Require source evidence for both approvals and exact digest. Follow quality/README.md for the release and package commands. Check the archive hash, extract into a fresh directory and run the independent manifest verifier. Retain previous hashes and bundles. Block any missing READY, mismatched digest or overwritten release. Report the verified paths and checksums. Never deploy automatically.
