---
name: onboarding
description: Build, reuse or audit a split-screen onboarding where the form sits on one side and a picture of the app on the other fills in as the person types. Use for sign-up steps, welcome or profile setup, creating a workspace, first project, invite and connect steps, setup wizards, step indicators and skippable steps. Skip marketing pages, product tours and in-app tooltips.
---

# Onboarding

A setup form asks for things before the person has seen what they are for. Put the app beside the form, start it as soft shapes, and let each answer take its real place in it. [Watch the reference](assets/preview.mp4).

The product's design doc, tokens and copy win over this skill.

## Reuse the implementation

[onboarding.tsx](assets/onboarding.tsx) holds the parts and [example.tsx](assets/example.tsx) composes them into three steps with local fixtures. Both use the React 19 and Tailwind 4 [design system](../../../foundations/design-system/README.md). Replace @example/design-system with the project package, or point the imports at equivalent host components. Keep the files in a directory Tailwind scans.

- **SetupScreen** owns the frame: logo, Back, step lines, the centered form, who is signed in, and the preview beside it. Sign-in and consent screens can use it without a preview.
- **AppPreview** draws the app. Pass the workspace and navigation once they have a name, and the page of the current step as children.
- **Bar and Block** stand for text and marks that do not exist yet.
- **PictureField and usePicked** handle a logo or a face before anything can be uploaded.
- **SetupSubmit** is the step's one filled button, with the key that presses it.

## Decide the steps

1. **Which answers does the first useful screen need?** Ask only for those. Leave the rest to Settings.
2. **Is it about the person or the company?** Keep two flows. A person sets up their account once. A workspace is set up each time one is made.
3. **What does this answer change in the app?** Draw that in the preview. If nothing changes, question the step.
4. **Can it be left?** Everything after the workspace exists can be skipped.

Two steps for an account and four for a workspace is the reference: name and picture, then preferences. Company, first product, people, then agents or integrations.

## The frame

Measure at the default 16 px root size.

| Part | Reference |
| --- | --- |
| Page | The app's own frame: shell background, 8 px inset, the form on the app's rounded panel. Two equal columns from 1024 px, the form alone below. |
| Form | Centered in the panel, 320 px wide. 448 px only for something wide, such as code. 40 px controls, 12 px apart. |
| Heading | One short title in the title size. A description only when the title and fields leave something unsaid. |
| Top row | Back at the start, the logo in the center, one 16 by 4 px line per step at the end. |
| Foot | The signed-in email and Log out, in the subtle danger style. |
| Preview | Starts a sixth of the way down, 48 to 80 px from the form. Only its top-left corner is rounded. It runs past the frame's inset, so the window cuts it at the right and bottom. |

## Behavior

- **Fill as they type.** Update the preview on every keystroke, from the form's own state. Never wait for a request.
- **Use the real parts.** Marks, rows, glyphs and badges in the preview are the product's components on the person's answers. Everything not known yet stays a soft bar. Never invent content to fill the space.
- **Suggest, then step back.** Derive the address from the name and the key from the project. Once the person edits one, leave it alone. If they empty it, follow the name again.
- **Check on the server.** Say under the field when an address is taken or reserved. Reserve every top-level path the site uses, and check it again when creating.
- **Hold answers above the steps.** Back loses nothing. Return moves on. Each step focuses its first field.
- **Create once.** Make the workspace and its first project in one request. Put later steps in the URL so a reload returns to them. A failed logo upload does not undo the workspace. Say where to add it.
- **Say what the button does.** "Skip for now" becomes "Invite 2 people" as emails are typed. The last button names the workspace it opens.
- **Record the end.** Store when the account's steps were finished, and send the person where they were first going. An invite link must survive the detour.

## Motion

Each step arrives once with the page entrance. Key it by the step, never by its values. The preview crosses to the next scene in 220 ms: 8 px up, a 4 px blur that clears, on cubic-bezier(0.23, 1, 0.32, 1). New navigation and invited people enter the same way. Step lines change color over 300 ms. Reduced motion keeps the fades and drops the travel. See [interface-motion](../interface-motion/SKILL.md).

## Never ship

| Never | Instead |
| --- | --- |
| A stock illustration or a screenshot beside the form | The app, drawn with its own components |
| A preview that screen readers or Tab can reach | aria-hidden and inert |
| A preview that ends at a margin | Cut by the window's edge |
| Typing that moves the form or replays an entrance | A fixed form, keyed by step |
| A preview squeezed onto a phone | The form alone |
| Suggested values that overwrite the person's own | Suggestions that stop at the first edit |
| Two filled buttons, or a separate Skip beside Continue | One button whose words change |
| A finished flow that shows again | A stored end, checked on arrival |

## Verify

Run [checkOnboarding(page)](assets/check-onboarding.mjs) in Playwright on the example, or on a host with the same field ids. It covers the preview's edge and reach, typing without movement, suggestions, Return and Back, 1023, 390 and 320 px, and the last button's words.

Then look at the host, in both themes, with a very long company name, a wide logo, a slow connection, a taken address and a failed creation. Reload on every step. Say what you did not look at.

Source: Alabasta 1.0, commit fc8d8bf, DESIGN.md and src/components/onboarding. The split screen was inspired by Interfere's workspace setup. Accounts, permissions, uploads, address checks and redirects stay in the host.
