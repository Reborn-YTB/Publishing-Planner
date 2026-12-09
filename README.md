# Publishing Planner

## Open it

- **To edit:** double-click `start.cmd`. It starts a small local server (Node.js, no install) and opens
  http://localhost:5179 in your browser. Keep the black window open while you work, and close it to stop.
- **To look only:** double-click `index.html`. It opens read-only.

## Use it

- **Weeks / List**: two calendar layouts
- **Films & series** switch: shows or hides film and series data found online
- **Events** switch: shows or hides charts, box office, holidays, milestones
- The view and both switches are saved in the browser (localStorage)
- **Hover** a chip to see its details: score and note for proposed videos, source for online data
- **Click** a film, series or event to open its source

### Script prompts (works in both modes)

- **Right-click a video > Copy prompt** copies the master prompt filled with that video's data.
  Paste it into a new chat (Claude Code in this folder) to get the script in `scripts/`.
- **Right-click > Prompt with instructions…** lets you add instructions for this one video
  (angle, length, things to avoid) and shows the full prompt before copying.
  With `start.cmd`, those instructions are saved to the video in `videos.js`.
- **Master prompt** (top right) edits the prompt itself. Click a `{{placeholder}}` chip to insert it.
  Saving needs `start.cmd` and writes `data/prompt.js`.

### Editing videos (only through `start.cmd`)

- **Right-click a video** to:
  - Confirm it, or put a confirmed video back to proposed
  - Move it to any date (date picker)
  - Send it to the backlog
  - Remove it (click twice to confirm)
- **Drag a video** onto another day to move it, or onto the Backlog box to unschedule it.
- Moving an "original plan" video changes it to "moved".
- Every change is written straight to `data/videos.js`. The server re-reads the file before each change,
  so edits made meanwhile by Claude / Codex are kept. Reload the page to see their edits.

## Data files (one per type)

| File | Content |
|---|---|
| `data/videos.js` | Our channel's videos: date (or `null` for backlog), title, status, score, note, instructions |
| `data/films.js` | Film releases found online |
| `data/series.js` | Series premieres and chart news found online |
| `data/events.js` | Netflix Top 10 days, box office weekends, holidays, milestones |
| `data/prompt.js` | The master prompt for script writing, with its `{{placeholders}}` |

Each file is a plain JS array (not JSON) so the page also works when opened straight from disk.
The fields are described at the top of each file.

## Updating the data (for Claude / Codex)

1. Search the web for new releases, chart results and news.
2. Add or edit objects in the matching file. Keep dates as `"YYYY-MM-DD"`.
3. For films, series and events, fill `source` (URL) and `updated` (date checked).
4. When a date is disputed, keep the most cited date and explain in `note`.
5. Do not duplicate: check whether an entry with the same title and date already exists.
6. Video `status` values: `confirmed`, `proposed`, `original`, `moved`. Only the creator moves a video to `confirmed`.
7. Give proposed videos a `score` (0–10) and a short `note` explaining it.
8. The page rewrites `videos.js` when it saves. It keeps the comment header and the fields, sorts videos
   by date with month comments, and puts the backlog last. Other comments inside the list are not kept.

The calendar shows every month from the earliest to the latest dated entry, so adding a date in a new month adds that month automatically.

## Online copy (GitHub Pages)

The folder is the repo `Reborn-YTB/Publishing-Planner`, published with GitHub Pages from `main`.
The online copy is read-only (GitHub Pages only serves files): browsing, hovering and Copy prompt work,
saving does not. To update it, edit locally with `start.cmd` (or let Claude / Codex edit `data/`),
then commit and push. The site refreshes about a minute later.
