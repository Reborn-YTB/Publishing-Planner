// Master prompt copied by right-click > "Copy prompt" on a video in the planner.
// You can edit it here or with the "Master prompt" button (top right of the planner).
// The planner rewrites this file when you save from the page.
// Placeholders, replaced with the video's data when copying:
//   {{title}}         video title
//   {{date}}          publish date, e.g. "Thu Dec 10, 2026" (or "not scheduled yet")
//   {{date_iso}}      publish date as YYYY-MM-DD (or "backlog")
//   {{slug}}          title as a file-name slug, e.g. "dune-part-three-reviews-are-in"
//   {{id}}            planner id, e.g. N01
//   {{status}}        Confirmed / Proposed / Original plan / Moved
//   {{score}}         idea score, e.g. "9/10" (or "n/a")
//   {{note}}          the video's note in the planner
//   {{instructions}}  specific instructions for this video (right-click > Prompt with instructions)
//   {{related}}       films, series and events from the planner whose titles match this video
//   {{today}}         today's date
window.PLANNER = window.PLANNER || {};
window.PLANNER.prompt = {
  updated: "2026-12-09",
  template: `Write the full script for my next YouTube video.

## Context
I run a faceless, English-language YouTube channel about film theory: theories, hidden details, character analysis and timely explainers about films and series. You are working in my project folder. Read YOUTUBE_ACTION_PLAN.md first (it is in French) and follow every rule in it, especially: verify facts, clearly separate canon from speculation, bring original analysis, document where every asset comes from and its rights, no automatic publishing.
Today is {{today}}.

## The video
- Working title: {{title}}
- Publish date: {{date}}
- Planner id: {{id}} (status: {{status}}, idea score: {{score}})
- Why this video / angle: {{note}}

## Specific instructions for this video
{{instructions}}

## Related data from my planner (verify before using)
{{related}}

## Research first
1. Search the web for current, reliable sources (official studio/streamer pages, trades like Variety, Deadline, The Hollywood Reporter, IGN, Rotten Tomatoes/Metacritic for scores, Box Office Mojo/The Numbers for box office). Prefer primary sources.
2. Check every fact, date, number and quote. If sources disagree, say so and give the most cited version.
3. Nothing is canon unless it is on screen or confirmed officially. Label theories as theories.
4. If the film or series is very recent, decide whether spoilers are needed. If yes, put a clear spoiler warning with a timestamp to skip.

## Format
- English narration for a faceless channel (voice or TTS): conversational, short sentences, easy to read aloud. No "welcome back to the channel" intro.
- 16:9, 1080p, 8 to 12 minutes, so about 1,200 to 1,700 words of narration (about 150 words per minute). If the topic does not hold 8 minutes, say so and propose a shorter length rather than padding.
- Structure: hook (0:00-0:30) that makes a clear promise and opens a loop, quick context, 3 to 5 main beats each ending with a mini payoff and a reason to keep watching, the big payoff, a short outro with one call to action.
- Mark every claim in the script: [FACT #n] with the source number, [THEORY], or [OPINION].

## Deliverable
Create the file scripts/{{date_iso}}-{{slug}}.md with these sections:
1. Packaging: 3 title options (under 60 characters, no clickbait the video does not pay off) with your pick, and 3 thumbnail ideas (2 to 4 words of text + the image).
2. Script: one block per scene with timestamp, narration (VO), visual idea (B-roll, motion graphics, text on screen) and on-screen text.
3. Pronunciation notes for names that TTS may get wrong.
4. Sources: numbered list with URL and the date you checked it.
5. Assets: every visual or sound the script needs, with a suggested source and the rights to check. Prefer my own motion graphics, maps, text and authorised material. Never assume a short film clip is automatically allowed.
6. YouTube: description (first 2 lines are the hook), chapters, 10 tags, a pinned comment that asks a question.
7. Shorts: 1 or 2 scripts of 30 to 60 seconds (9:16), each telling one standalone idea from the video, not just a cut-out clip.
8. Scenes JSON for ClipNook: a json code block with an array of scenes { "id", "start", "end", "narration", "visual", "onScreenText" }.
9. Pre-publish checklist from section 10 of YOUTUBE_ACTION_PLAN.md (Definition of Done), with what I still need to check by hand.

## When you are done
Tell me the word count, the estimated length, and the facts you are least sure about. Do not upload or publish anything.`
};
