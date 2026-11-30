# /deck launch posts (drafts)

Attach `deck-demo.mp4` to X and LinkedIn: native video gets far more reach than a link. Post Show HN on a weekday morning US Eastern time, and stay around for two or three hours to answer comments.

Repo: https://github.com/MBGrao/deck-skill

---

## X thread

**1/** (attach deck-demo.mp4)
Most AI slide tools hand you pictures of slides. Click a title and it's one flat image.

I built /deck, a free agent skill for Claude Code and Codex. Give it a website, repo or doc and you get a real PowerPoint: text boxes, native charts, tables and speaker notes, all editable.

**2/**
How it works:
1. It reads the actual source (site, code, docs) and pulls the brand colours, fonts and logo
2. It plans the story. Every number gets a source, and missing facts become placeholders, never inventions
3. It designs HTML slides on a strict grid
4. It rebuilds each slide from native PowerPoint objects

**3/**
Why design in HTML first? That's where models design best. The exporter measures the laid-out page in Chrome and rebuilds every element in PowerPoint. Only things PowerPoint can't draw (gradients, SVG icons) become pictures.

The test deck: 64 of 67 objects stay editable.

**4/**
Before you see the deck, it renders the .pptx in LibreOffice with the deck's own fonts and checks that every text box keeps its line count and stays in its box. No surprise overflow when the client opens it.

**5/**
You also get a PDF, the HTML source, speaker notes, brand memory for your next deck, and an optional narrated MP4.

Free, MIT, runs locally. No image-generation bills.

`npx skills add MBGrao/deck-skill --skill deck`

github.com/MBGrao/deck-skill

---

## LinkedIn

Most AI-generated decks have a catch: open one in PowerPoint and each slide is a single picture. You can't fix a typo, update a number or change a chart.

So I built /deck, an open-source skill for AI coding agents (Claude Code, Codex and others) that turns a website, a code repo or a few documents into a **native, editable PowerPoint deck**:

• Real text boxes, shapes, native charts and tables, plus speaker notes
• Your brand colours, fonts and logo, read from the source and remembered for the next deck
• Every number traced to a source; missing facts are marked as placeholders, never made up
• Checked in a real office renderer before you see it, so nothing overflows on the client's laptop
• A PDF and an optional narrated video from the same deck

It's free (MIT) and runs on your own machine. The video shows what that means in practice: double-click the chart, change the data, and the bar updates.

Install: npx skills add MBGrao/deck-skill --skill deck
Repo: https://github.com/MBGrao/deck-skill

Feedback welcome, especially from anyone who builds decks for clients every week.

#PowerPoint #AI #ClaudeCode #OpenSource #Presentations

---

## Show HN

**Title:** Show HN: /deck – turn a website or repo into an editable PowerPoint (agent skill)

**URL:** https://github.com/MBGrao/deck-skill

**Text (first comment):**

Hi HN. /deck is an agent skill (Claude Code, Codex and other agents that support SKILL.md) that makes a .pptx from a URL, a project folder or documents.

The problem I kept hitting: most AI slide tools either render each slide as an image (nothing editable) or stop at HTML (no file you can send a client). /deck lets the model design in HTML, where it's good, and then converts the result:

- html2pptx.mjs loads the deck in headless Chrome, measures every element's box, runs and line spacing, and rebuilds it with PptxGenJS: text boxes with runs, real bullets and numbering, shapes with fill, border, radius and shadow, native tables, native charts (data editable), speaker notes, fade and Morph transitions. Things PowerPoint can't represent (gradients, SVG, CSS effects) become transparent pictures of just that element. In the test deck, 64 of 67 objects stay editable.
- qa.mjs renders the .pptx in LibreOffice with the deck's fonts and compares line counts per text box against the browser (via pdf.js), so reflow and overflow are caught before delivery.
- An in-page linter flags overflow, low contrast, tiny text, overlaps, unsourced numbers and leftover placeholders.

Limits: PowerPoint only has regular and bold, so the design system sticks to 400/700. LibreOffice is a proxy for PowerPoint: text wrapping and positions match, but shadows and chart axis styling can differ slightly. Morph needs PowerPoint 2019/365.

Everything is local and free: Node 18+, Chrome or Chromium, and LibreOffice for the check. MIT licensed. There's a 22-check regression test (`npm test`).

I'd love feedback on the conversion edge cases. If you have a slide that doesn't survive the trip, I'd like to see it.

---

## Reddit (r/ClaudeAI, r/ClaudeCode)

**Title:** I made a free Claude Code skill that turns any website or repo into an editable PowerPoint, not pictures of slides

**Body:**

I got tired of AI decks where every slide is a single image, so I built /deck. You run `/deck https://your-site.com` (or point it at a repo or docs) and get:

- a native .pptx: real text boxes, native charts and tables, speaker notes
- a PDF and the HTML source
- your brand colours, fonts and logo, saved for the next deck
- a LibreOffice render check, so text doesn't overflow when someone opens it in PowerPoint

How it works: Claude designs the slides in HTML, then a converter measures the page in Chrome and rebuilds every element as a PowerPoint object. Only gradients and SVG icons become pictures. 30-second demo in the README.

Install: `npx skills add MBGrao/deck-skill --skill deck` or `/plugin marketplace add MBGrao/deck-skill`

Free and MIT: https://github.com/MBGrao/deck-skill

Happy to answer questions or fix decks that break.

*(Check each subreddit's self-promotion and flair rules before posting.)*

---

## Awesome-list entry (one line, adapt to each list's format)

```markdown
- [deck](https://github.com/MBGrao/deck-skill) - Turns any website, repo or document into a native, editable PowerPoint (text boxes, charts, tables, speaker notes) plus PDF, checked in LibreOffice before delivery.
```

Targets: ComposioHQ/awesome-claude-skills, VoltAgent/awesome-agent-skills, BehiSecc/awesome-claude-skills. Read each list's CONTRIBUTING.md first; most want alphabetical order and one line.

---

## GitHub release v1.0.0

**Title:** v1.0.0: editable PowerPoint from any website, repo or doc

**Notes:**

The first release of /deck.

- Website, repo or documents → a native .pptx (text boxes, shapes, native charts and tables, speaker notes) + PDF + HTML
- Brand memory (`~/.deck/brands/`), contrast-safe text colours, Google Fonts embedded as TTF
- Lint plus a LibreOffice render check of every text box before delivery
- Fade and Morph transitions; an optional narrated MP4 from the speaker notes
- Installs with the skills CLI or as a Claude Code plugin; works in Codex

**Assets:** `deck-skill.pptx` and `deck-skill.pdf` (the example deck /deck made about itself) and `deck-demo.mp4` (30 s demo).
