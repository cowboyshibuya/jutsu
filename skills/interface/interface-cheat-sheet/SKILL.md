---
name: interface-cheat-sheet
description: Review an existing web interface before release across visual details, motion, typography, color, accessibility, layout and writing. Use for a UI polish pass or a practical checklist with reproducible findings.
---

# Interface cheat sheet

This Jutsu review is adapted from [Jakub Krehel’s Interface cheat sheet](https://interfaces.dev/magazine/issues/cheat-sheet), Interfaces, issue 18. Each section links to his interactive examples.

Choose one real task. Try it on a narrow phone and a desktop with a keyboard. Include loading, empty, error and success states where available. Check only what you can verify. Treat style suggestions as experiments and preserve the product’s visual language.

## Visual details

- [ ] **Nested corners.** Compare curves at actual size. For an inner radius of 8 px and an inset of 6 px, try 14 px outside. Include border thickness in the inset.
- [ ] **Optical balance.** Swap an asymmetric play glyph for pause. Check where the visual center lands. Try a small nudge or less padding on the icon side of a labeled button.
- [ ] **Icon weight.** Compare a stroke against its label at the size people see. Inspect the thinnest part on both themes.
- [ ] **Edges.** Try a subtle layered shadow on raised surfaces. For photos that disappear into the page, test a 1 px inset outline at 8% black or white. Keep essential boundaries visible without shadows.

[See Jakub’s visual comparisons](https://interfaces.dev/magazine/issues/cheat-sheet#user-interface)

## Animation

- [ ] **Placement.** Open a menu near each viewport edge. After collision handling, the motion should start at the trigger. Try a shorter, quieter exit.
- [ ] **Speed.** Sweep across a list and open the same menu repeatedly. Remove lag from hover feedback and consider an instant opening for frequent actions.
- [ ] **Interruption.** Reverse a toggle halfway through. Transition only the properties that change. Reserve keyframes for deliberate sequences and stagger related groups on first arrival.
- [ ] **Feedback.** Try a 0.97 press scale on the button face while keeping its target stable. Crossfade a copy icon into a check within the same box. Confirm the label stays put.
- [ ] **Stability.** Reload and switch themes. Suppress accidental entrance effects and asynchronous color changes. For a reproducible pixel jump, test temporary `will-change: transform` on the affected layer and remove it if it makes no difference.

[Explore animation examples](https://interfaces.dev/magazine/issues/cheat-sheet#animation) · [Use the Jutsu sequence](../interface-motion/SKILL.md)

## Typography

- [ ] **Font loading.** Inspect the delivered web fonts. Prefer WOFF2 and compare fallback line breaks. Evaluate smoothing on the target display before changing it globally.
- [ ] **Numbers.** Swap 11 for 88 in a counter and compare neighboring controls. Try `font-variant-numeric: tabular-nums` when digits vary in width.
- [ ] **Reading width.** Sample a full paragraph at desktop size. Start around 60–75 characters a line. Try `text-wrap: balance` on headings and `pretty` on short descriptions.
- [ ] **Overflow.** Paste a long identifier. Let it break within the column. Keep short badges together only if they fit. Make truncated values available by keyboard and touch.
- [ ] **Finishing touches.** Keep source text in natural case. Check punctuation, ranges and ellipses. Test underlines on words with descenders using `text-decoration-skip-ink: auto` and `text-underline-position: from-font`.

[Compare typography examples](https://interfaces.dev/magazine/issues/cheat-sheet#typography)

## Colors

- [ ] **Token names.** Trace a button from its fill to its palette value. Use roles such as `--accent-solid` and `--text-muted`. Reserve accent for brand emphasis. Identify unused palette steps.
- [ ] **Contrast.** Sample text against the surface touching it, including hover states, overlays and the least legible part of a gradient. Check focus indicators and control boundaries too.
- [ ] **Themes.** Test system defaults and explicit choices together. Resolve them to one active theme. Tune dark surfaces independently and check that all tokens update together.
- [ ] **Gradients.** Compare the midpoint in sRGB, Oklab and Oklch. Pick the blend that preserves legibility and the intended hue.

[Inspect the color demos](https://interfaces.dev/magazine/issues/cheat-sheet#colors)

## Accessibility

- [ ] **Semantics.** Open a destination in a new tab and activate actions with the keyboard. Use real links and buttons. Name icon controls and give informative images useful alternatives. Decorative images can use `alt=""`.
- [ ] **Focus.** Tab forward and backward. Keep focus visible and in a logical order. Avoid positive tabindex values and focusable descendants inside hidden accessibility subtrees.
- [ ] **Input.** Check visible labels, field types and mobile keyboards. Paste into password and code fields. Confirm assistive technology announces each field’s purpose.
- [ ] **Recovery.** Submit incomplete data. Let people discover what needs fixing. Connect errors using `aria-describedby` and `aria-invalid`, focus the first invalid field, preserve values and prevent duplicate submissions while pending.
- [ ] **Targets.** Check for overlap. Aim for at least 24 × 24 CSS px and closer to 44 × 44 on touch. Keep decorative overlays out of hit testing. Gate hover effects on hover capability.
- [ ] **Feedback.** Try reduced motion. Verify that every state remains clear without movement or color. Use a status region for routine confirmations and alerts for urgent failures. Test with a screen reader when available.

[Try the accessibility demos](https://interfaces.dev/magazine/issues/cheat-sheet#accessibility)

## Layout

- [ ] **Anchor links.** Follow a deep link with the header pinned. Account for header height through scroll padding or target scroll margin. Check again at high zoom.
- [ ] **Grouping.** Compare adjacent controls with separate sections. Try 8 px within a group and 16–20 px between groups. Check that the relationships survive wrapping.

[Compare layout examples](https://interfaces.dev/magazine/issues/cheat-sheet#layout)

## Writing

- [ ] **Decisions.** Read the buttons alone. Use a verb and the affected object for consequential actions, such as “Archive invoice”. Give the alternative a clear label.
- [ ] **Consistency.** Walk through the flow. Keep the same name for the same action and follow one capitalization convention. Make each link describe its destination.
- [ ] **Settings.** Read each toggle label as a statement that becomes true when enabled. Replace double negatives with positive descriptions.
- [ ] **Empty states.** Explain what belongs here, address the reader directly and offer one useful next step. For filtered results, try “Clear filters” before suggesting creation.

[Review the writing examples](https://interfaces.dev/magazine/issues/cheat-sheet#writing)

## Report the review

Lead with obstacles to completing the task. For each finding, give the screen and state, steps to reproduce it, the effect on the person using it and the smallest fix you can verify. Separate optional polish and untested states. If asked to implement fixes, retest the same flow afterward.
