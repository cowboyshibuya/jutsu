---
name: learn
description: Learn from a recurring correction or a Jutsu regression such as “the sidebar closes when opening a submenu”. Use to reproduce the bug, find the right owner and preserve a regression or local decision. Skip ordinary one-off edits.
---

# Learn from a correction

Read the project's rules and identify the expected behavior, exact input, viewport, state and first failing event. Inspect local code and look for the closest shared example. Reproduce in the host and compare with that example when available. For a sidebar closing on submenu entry, check trigger and portaled menu focus, pointer travel, Escape order, drawer state and route changes. Compare a sibling menu and replay on a narrow screen. A missing baseline means ownership is uncertain. Record that limit.

- Project-specific navigation or copy belongs to that project. Document the concrete cause and add the regression locally.
- Visual variation belongs to the identity or preset owner. Check an unrelated identity for leakage.
- For a shared implementation failure, make a clean baseline test fail first. Fix the smallest owner in a reviewable candidate, rerun the failing sequence and adjacent checks, and propose the fix.
- For repeated reasoning errors, propose a narrow skill change with an example and a counterexample.

Report the reproduction, owner, evidence before and after, and outstanding checks. Keep local decisions in the project. Change shared defaults only when explicitly requested.
