---
name: case-research-slides
description: Research real organizations, projects, and business examples for a talk or seminar deck, then add sourced facts and suitable local images to the slides. Use when the user asks to find examples, investigate a collaboration, or enrich slides with real photos; not for general background research without a slide deliverable.
---

# Research cases for slides

Use this workflow when a deck needs a documented real-world example, especially when it needs a photo or screenshot as well as text.

## Research

- Start with the named organization’s own reports, event pages, case studies, and press releases. Use other participants’ or reputable news sources to corroborate roles, dates, and outcomes.
- Verify the relationship being described. Distinguish organizer, co-host, partner, instructor, sponsor, and venue; do not infer one from another.
- Check what the slide is trying to establish. For an ongoing collaboration, verify the earliest documented activity and later work together, in addition to the dates of any individual event.
- If asked for candidates first, give the options and sources in chat and wait for the selection before editing.
- Keep dates, quantities, tool names, and reported outcomes tied to a source. Separate what the source says from the speaker’s interpretation.
- Choose one case that advances the talk’s argument. Avoid turning the opening into an exhaustive project history.
- Keep clickable source links and compact attribution on the slide. Put useful context and caveats in speaker notes.

## Images

- Prefer a real image published with the selected case by one of its organizations. Confirm visually that it depicts the cited event, product, or result.
- In the Codex in-app browser, use the page’s `pageAssets` capability to inventory and bundle an image already observed on the source page. Copy the returned temporary asset into `decks/<deck>/images/` and give it a descriptive filename.
- Do not access the host Downloads folder or use browser download controls. If permission to acquire an image is declined, use a text card with a source link. Do not retry the same acquisition through another route. Do not fetch an asset by navigating directly to a guessed media URL.
- If only a low-resolution thumbnail is available, assess whether it remains legible at slide size. Use a source-page card or a text citation if it does not.
- Do not crop, alter, or generate a substitute for someone else’s photo. Credit the named photographer when available; otherwise credit the organization and source page, and note that public reuse rights or photographer credit need confirmation before publishing.
- Avoid images that expose private information or identify attendees unnecessarily. A public event photo may still require review before being republished in a deck.
- If an actual page screenshot would help, follow the screenshot-card procedure in `.claude/skills/lt-slides/SKILL.md`. Never describe an image as a screenshot unless it was captured from the displayed page.

## Add and verify

- Update only the relevant slide(s), preserving hand edits and the deck’s existing structure.
- Embed local files from the deck’s `images/` directory; do not hotlink images from another site.
- Include an accessible description, source link, publisher/date, and photographer credit when known.
- Run the deck’s required content check and build. Confirm the image resolves in the generated deck and report unresolved attribution or publication-rights questions clearly.

