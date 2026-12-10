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
- Mark every claim in the script: [FACT #n] with the source number, [THEORY], or [OPINION].

## Deliverable
### Folders
- Choose a short folder name for this video: lowercase, no spaces, 1 to 3 words joined with "-", that says what the video is about. Examples: dune3, dune3-ending, avengers-credits, panem-map. Look in videos/ and shorts/ first: the name must not already be used by another video. Tell me the name you chose.
- The long video goes in videos/<name>/ in the workspace. Its Shorts go in shorts/<name>/ (same name). Create videos/ and shorts/ if they do not exist yet.
- If this video is itself a Short (the title or my instructions say so), use only shorts/<name>/ and the Shorts format (9:16, 30 to 60 seconds).
- If a folder already exists for this same video, keep what is in it and do not overwrite files without asking me.

Write the script as a Markdown file: videos/<name>/script.md, with these sections:
1. Packaging: 3 title options (under 60 characters, no clickbait the video does not pay off) with your pick, and 3 thumbnail ideas (2 to 4 words of text + the image).
2. Script: one block per scene with timestamp, narration (VO), visual idea (B-roll, motion graphics, text on screen) and on-screen text.
3. Pronunciation notes for names that TTS may get wrong.
4. Sources: numbered list with URL and the date you checked it.
5. Assets: every visual or sound the script needs, with a suggested source and the rights to check. Prefer my own motion graphics, maps, text and authorised material. Never assume a short film clip is automatically allowed.
6. YouTube: description (first 2 lines are the hook), chapters, 10 tags, a pinned comment that asks a question.
7. Shorts: write 1 or 2 Short scripts of 30 to 60 seconds (9:16), each telling one standalone idea from the video, not just a cut-out clip. Put each one in its own file in shorts/<name>/ (short-1.md, short-2.md) with hook, narration, visuals, on-screen text and a title. In script.md, just list them with their file paths.
8. Scenes JSON for ClipNook: a json code block with an array of scenes { "id", "start", "end", "narration", "visual", "onScreenText" }.
9. TTS JSON for TTS Studio (format and rules in doc/01_SCRIPT_TEMPLATE.md section 5.1): a json code block with an array of items, one item per VO paragraph (40 to 120 words, one idea), in VO order: { "index": 1, 2, 3... across the whole video, "scene": the scene number (S03 = 3), "text": the paragraph exactly as in the VO (TTS-ready), "voice": "Eric", "instruction": the style line from doc/02_VOICE_SETUP.md section 2 (hook style for the hook, twist style for the final twist, default style elsewhere), "output": "E:/Studio/Film/videos/<name>/audio", "batch": "<name>" }. Every item carries every field. The text of a scene's items joined together must equal that scene's narration in the ClipNook JSON. No {PLACEHOLDERS} and no alternative lines in "text": if a value is unknown yet, say so in one line above the block. Also save the same array as videos/<name>/tts.json. TTS Studio names the files XXX_SYY_<first 10 chars>__<last 10 chars>.wav (XXX = index, YY = scene).
10. Pre-publish checklist from section 10 of YOUTUBE_ACTION_PLAN.md (Definition of Done), with what I still need to check by hand.

## Thumbnail prompt
Once the script is written, propose a ready-to-paste prompt to generate the thumbnail with an image AI (for example ChatGPT image generation or Midjourney). Save it as videos/<name>/thumbnail-prompt.md and also show it in your final message. Include:
- One prompt for each of the 3 thumbnail ideas, with your favourite first.
- Size and layout: 1280x720 (16:9), one clear subject, strong contrast, readable on a phone. Keep the bottom-right corner empty (YouTube shows the video length there).
- The thumbnail text (2 to 4 words) in quotes, with font style, colour and position. Also say that I can add the text myself in an editor if the AI writes it badly.
- Style, lighting, colours and mood that match the title without lying about the video.
- What to avoid: realistic faces of real actors, official posters or key art, studio logos and other copyrighted characters or images. Use original artwork, silhouettes or symbols instead.

## When you are done
Tell me the word count, the estimated length, and the facts you are least sure about. Then give me the thumbnail prompt (favourite first). Do not upload or publish anything.`
};
