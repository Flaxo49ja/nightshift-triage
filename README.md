# nightshift triage

A small practice range for reading a systemd journal. One scenario is loaded as
a ticket in a night-shift queue. Open it, mark each line **Attack** or
**Normal**, name the technique you can defend, write a short note, and choose
whether to close it as benign, escalate, or ask for more data. The page then
shows recall, precision, a per-event table, a ticket decision checklist, and a
debrief explaining the technique the injector simulated.

It is plain HTML, CSS and JavaScript: no framework, no build step, no
dependencies, no external requests. It runs from GitHub Pages or any static
server.

A short fictional story chapter frames the exercise: a night supervisor's
handover before the events and one outcome line after scoring. It is in
`story/chapter-1.json`, has English and Portuguese text, and adds no sprites
or maps.

**Practice, not a blind test.** The scenario file contains the answer key
(`truth` and event labels), so nobody can be scored fairly with this page. It is
for learning the shape of a detection, not for measuring an analyst.

## Run it

```sh
python3 -m http.server
```

Open <http://localhost:8000/>. Use `?level=2` to load
`scenarios/level-2.json`.

Level 1 is a 20-event night generated from a recorded session with the quiet
collection as `--noise`. Level 2 is a blind-spot night: every event is benign,
there is no answer key, and the correct answer is **Nothing visible** but the
decision is **Need more data** — this log cannot prove what created the user
service, so closing it as benign would be wrong. The debrief and supervisor
outcome name the missing telemetry: watch `~/.config/systemd/user`, or enable
auditd for writes and execve.

The technique dropdown is the same in every level: every technique in the game
plus **Nothing visible**. Event times are shown in UTC with an explicit `UTC`
label, and the story uses the same clock as the scenario. The note checklist
looks only for evidence, a reason and a next step; it does not judge the quality
of the reasoning.

The page also works on GitHub Pages, where `index.html` is served from the repo
root. Nothing is stored or sent: no cookies, no `localStorage`, no analytics,
and the only network requests are the same-origin scenario and story files.

## Ticket fields

A scenario may include an optional `ticket` object:

```json
"ticket": {
  "title": "Repeated reloads during the morning handover",
  "severity": "high",
  "reported_by": "Mara Voss",
  "customer_story": "What the reporter saw.",
  "expected_action": "need_more_data"
}
```

`expected_action` is one of `close_benign`, `escalate`, or `need_more_data`.
Without a ticket, the page uses `teach.title`, severity `medium`, and does not
score the decision. Ticket text is validated like scenario text and rendered
with `textContent` only. Queue state, marks, technique, note, and status live in
memory for the current page load.

## Scoring

- **Attack evidence** is the answer key. Recall is the share of
  `attack_evidence` events you marked Attack.
- **Precision** is correct Attack marks divided by all Attack marks. A benign
  line marked Attack is a false positive.
- **Side effects** are neutral: an injector's own `systemctl daemon-reload`
  lines never count for or against you, but they are named in the debrief.
- An unmarked line counts as missed, not as a false positive.
- With no Attack marks, precision is displayed as "no attack marks" rather
  than as 0%.

## XP, ranks and skills

The case file after Submit also shows the XP breakdown, current rank, and five
skills: Log reading, Technique ID, Note writing, Escalation judgment, and Blind
spots. The weights, rank thresholds, and both language labels live in
`rpg/rules.json`. `rpg.js` is pure: it turns an assessment into XP, records the
best score per night, and only awards the difference on a better replay. A
blind-spot night credits Blind spots only for **Nothing visible** plus **Need
more data**. The profile is memory-only and sits behind `profile-store.js`, so
it can be replaced with real storage later.

## Add a level

Levels are `scenarios/level-N.json`, loaded by number. Export one from
[nightshift](https://github.com/Flaxo49ja/nightshift):

```sh
nightshift export-scenario --state-dir ~/.local/share/nightshift \
                           --out scenarios/level-2.json --lang en
```

See nightshift's [scenario format](https://github.com/Flaxo49ja/nightshift/blob/main/docs/scenario-format.md)
for the fields this page reads. A level must keep the three event labels
(`attack_evidence`, `side_effect`, `benign`), an `events` array, a `truth`
array, and the `teach` block; the page refuses to render a file that does not.

The scenario's `lang` (`en` or `pt`) picks the initial UI language; the toggle
changes UI strings only. Scenario text is shown exactly as exported.

## Tests

```sh
node --test
```

Requires Node 22 or newer (the tests import the browser's ES module directly,
with no `package.json` or dependencies). The suite covers all-correct, nothing
marked, everything marked, neutral side effects, an empty attack set, and
checks that `app.js` never assigns scenario text as HTML and that the page
keeps its Content-Security-Policy. RPG tests cover perfect and empty runs,
over-escalation, best-score replay, rank boundaries, skill levels, blind-spot
credit, and the in-memory store. Story tests check both locale shapes and the
three outcome selections.

Log lines are untrusted. The page builds every node with `textContent`; a
manual check is to serve a scenario whose event `message` contains
`<script>alert(1)</script>` and `<img src=x onerror=alert(1)>`, then confirm the
text appears literally and nothing executes. The source test above fails if an
`innerHTML`-style assignment is introduced.

## What it cannot teach

- It is not a blind test: the answer key ships with the scenario.
- One sanitized host slice, not a fleet, and journald view only.
- No real attacker traffic, no timing pressure, no noise beyond the exported
  background.
- It does not run nightshift's detection rules or measure detection latency;
  it only exercises your reading of the lines.
- The three labels are coarse. A real triage decision has more context than
  this page shows.

## AI use

I used AI coding agents (Codebuff) to implement this page and its tests; I
reviewed the scoring rules, scenario format and security choices, and the test
suite is kept as the record.

## Credits

- Canvas feedback is drawn with a trimmed copy of
  [pixelfx](https://github.com/patch-gg/pixelfx), MIT licensed. The copied core
  and four effects, plus the upstream licence and full attribution, are in
  [`vendor/pixelfx`](vendor/pixelfx/NOTICE.md).
- pixelfx credits Hugo Duprez for the poof and confetti effects and the
  simulation code adapted from Sprite Fusion, and Hollow Crown for the actor
  rig and hit-stop behaviour. Those credits are repeated in the vendored file
  headers and in the notice.
- The crescent-moon favicon is original SVG drawn for this page.
- The Patch Pixel font from pixelfx's gallery is not included.

## License

MIT. See [LICENSE](LICENSE).
