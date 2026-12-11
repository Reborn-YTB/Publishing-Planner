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
  updated: "2026-12-10",
  template: `Write the full script for my next YouTube video.

## Context
I run a faceless, English-language YouTube channel about film theory: theories, hidden details, character analysis and timely explainers about films and series. You are working in my channel workspace (the folder this chat is open in). Read YOUTUBE_ACTION_PLAN.md from the workspace first (it is in French; if you cannot find it, ask me before going on) and follow every rule in it, especially: verify facts, clearly separate canon from speculation, bring original analysis, document where every asset comes from and its rights, no automatic publishing.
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
- The VO must be TTS-ready (rules in doc/01_SCRIPT_TEMPLATE.md sections 4 and 5): no markers in the narration ([FACT], [THEORY], [OPINION], [PAUSE]...), names with their real spelling (no phonetic respelling), no ALL-CAPS words. Use spoken punctuation, not written: only periods, commas, question marks, exclamation marks and apostrophes. No colons (write "Dune Part Three" in the VO; titles keep their colon only on screen), no quote marks, dashes, ellipses, parentheses or periods after initials, and no clipped fragments ("Same movie. Same week." becomes "Same movie, same week."). Every mark is a pause for the TTS. Flag speculation out loud ("here's my take", "that's a theory") and label it THEORY on screen. Under each scene, add a "Sources:" line with the source numbers used.

## Deliverable
### Folders
- Choose a short folder name for this video: lowercase, no spaces, 1 to 3 words joined with "-", that says what the video is about. Examples: dune3, dune3-ending, avengers-credits, panem-map. Look in videos/ and shorts/ first: the name must not already be used by another video. Tell me the name you chose.
- Everything for the long video goes in videos/<name>/ in the workspace: the script .md, its Shorts (inside the .md) and all its TTS JSON files. Create videos/ if it does not exist yet.
- If this video is itself a Short (the title or my instructions say so), use only shorts/<name>/ and the Shorts format (9:16, 30 to 60 seconds).
- If a folder already exists for this same video, keep what is in it and do not overwrite files without asking me.

Write ONE big Markdown file for the script: videos/<name>/{{date_iso}}-{{slug}}.md, with these sections (format in doc/01_SCRIPT_TEMPLATE.md section 5; no Pronunciation section, no Assets section):
1. Packaging: 3 title options (under 60 characters, no clickbait the video does not pay off) with your pick, and 3 thumbnail ideas (2 to 4 words of text + the image).
2. Script: one block per scene with timestamp, narration (VO, TTS-ready), visual idea (B-roll, motion graphics, text on screen), on-screen text and a "Sources:" line. Prefer my own motion graphics, maps, text and authorised material. Never assume a short film clip is automatically allowed.
3. Sources: numbered list with URL and the date you checked it.
4. YouTube: description (first 2 lines are the hook), chapters, 10 tags, a pinned comment that asks a question.
5. Shorts: 1 to 4 Short scripts of 30 to 60 seconds (9:16), each telling one standalone idea from the video, not just a cut-out clip, with title, VO, a table of visuals and on-screen text, and sources.
6. Scenes JSON for ClipNook: a json code block with an array of scenes { "id", "start", "end", "narration", "visual", "onScreenText" }.
7. TTS JSON files: a short table listing the TTS JSON files below (file, what it is for, number of items, batch, audio folder). Do NOT put the TTS JSON itself in the .md.
8. Pre-publish checklist from section 10 of YOUTUBE_ACTION_PLAN.md (Definition of Done), with what I still need to check by hand.

Then write the TTS JSON for TTS Studio as SEPARATE .json files in videos/<name>/ (TTS Studio opens them directly; format and rules in doc/01_SCRIPT_TEMPLATE.md section 5.1):
- tts-<name>-main-video.json for the main video.
- tts-<name>-short-1.json, tts-<name>-short-2.json... one file per Short.
Each file is a JSON array of items, in VO order. Cut the items BY HAND, one whole idea per item (or one complete step of an idea), so each audio has the right intonation and ends naturally: lines that answer or echo each other stay in the same item (a setup and its punchline, a contrast, a question and its answer, a quote and who said it); cut only where the idea changes; an item never ends on a sentence that needs the next item. About 15 to 50 words per item, never over about 60; an item never spans two VO paragraphs. Fields: { "index": 1, 2, 3... (restarts at 1 in each file), "scene": the scene number (S03 = 3; in a Short's file, the Short's number), "text": the sentences exactly as in the VO (spoken punctuation), "voice": "Ryan", "instruction": the style line copied from doc/02_VOICE_SETUP.md section 2 (hook style for the hook scene and the first item of each Short, twist style for the final twist, default style elsewhere), "output": "E:/Studio/Film/videos/<name>/audio" (Shorts: ".../audio/shorts"), "batch": "<name>" (Short N: "<name>-short-N") }. Every item carries every field. The text of a scene's items joined together must equal that scene's narration in the ClipNook JSON. No {PLACEHOLDERS} and no alternative lines in "text": if a value is unknown yet, say so in section 7 of the .md. Valid JSON, UTF-8. TTS Studio names the audio files XXX_SYY_<first 10 chars>__<last 10 chars>.wav (XXX = index, YY = scene).

## Thumbnail prompt
Once the script is written, propose a ready-to-paste prompt to generate the thumbnail with an image AI (for example ChatGPT image generation or Midjourney). Save it as videos/<name>/thumbnail-prompt.md and also show it in your final message. Include:
- One prompt for each of the 3 thumbnail ideas, with your favourite first.
- Size and layout: 1280x720 (16:9), one clear subject, strong contrast, readable on a phone. Keep the bottom-right corner empty (YouTube shows the video length there).
- The thumbnail text (2 to 4 words) in quotes, with font style, colour and position. Also say that I can add the text myself in an editor if the AI writes it badly.
- Style, lighting, colours and mood that match the title without lying about the video.
- What to avoid: realistic faces of real actors, official posters or key art, studio logos and other copyrighted characters or images. Use original artwork, silhouettes or symbols instead.

## When you are done
Tell me the word count, the estimated length, the files you created (the .md and each .json), and the facts you are least sure about. Then give me the thumbnail prompt (favourite first). Do not upload or publish anything.`
};
