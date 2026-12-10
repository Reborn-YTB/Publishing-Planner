// Our channel's videos (always shown in the planner).
// The planner page rewrites this file when you confirm, move or remove a video,
// so keep to the fields below. Claude / Codex can edit it by hand too.
// Fields:
//   id      short unique id
//   date    "YYYY-MM-DD" publish date, or null for backlog (unscheduled)
//   title   video title
//   status  "confirmed" | "proposed" | "original" | "moved"
//             confirmed = chosen by the creator
//             proposed  = suggested, not decided
//             original  = from YOUTUBE_ACTION_PLAN.md, slot unchanged
//             moved     = from YOUTUBE_ACTION_PLAN.md, pushed to a new date
//   score   optional, 0-10: how promising the idea is (shown on hover)
//   note    optional free text (shown on hover)
//   instructions  optional: extra instructions for this video's script prompt
window.PLANNER = window.PLANNER || {};
window.PLANNER.videos = [
  // ---- December 2026 ----
  { id: "N01", date: "2026-12-10", title: "Dune: Part Three Reviews Are In: Masterpiece or Mess?", status: "confirmed", score: 9, note: "For today or tomorrow. Full reviews came out Dec 9. Spoiler-free review roundup. Check the Rotten Tomatoes score just before recording." },
  { id: "T01", date: "2026-12-12", title: "2027 Movies You Can't Miss", status: "confirmed", note: "Replaces 'December Films You Shouldn't Miss'. Takes V01's slot." },
  { id: "N02", date: "2026-12-13", title: "You Only Need 2 Movies Before Avengers: Doomsday", status: "confirmed", score: 8, note: "Disney+'s official list is 15 titles (~40h). Joe Russo reportedly said Endgame + Loki is enough." },
  { id: "T02", date: "2026-12-15", title: "Paul Is the Villain: What the Dune 3 Trailer Is Hiding", status: "confirmed", note: "3 days before Dune: Part Three. Takes V02's slot." },
  { id: "T03", date: "2026-12-17", title: "Dune 1 & 2 Recap (Before You Watch Part Three)", status: "confirmed", note: "Extra slot outside the action plan. Recap searches peak the day before release and on opening weekend." },
  { id: "T04", date: "2026-12-18", title: "Trinity: #1 on Netflix Even Though Critics Hate It", status: "confirmed", note: "Same day as Dune and Avengers come out. Takes V03's slot." },
  { id: "N03", date: "2026-12-19", title: "Avengers: Doomsday Post-Credits Scenes Explained", status: "proposed", score: 9, note: "Day after release. Watch on opening day and publish fast: search interest is highest in the first 48h." },
  { id: "N04", date: "2026-12-20", title: "Dune: Part Three Ending Explained", status: "proposed", score: 9, note: "Early reactions say the ending is already splitting people." },
  { id: "T05", date: "2026-12-21", title: "Dune vs Avengers: The Box Office War", status: "confirmed", note: "Use Monday's final weekend numbers. Takes V04's slot." },
  { id: "V05", date: "2026-12-24", title: "5 Dark Pixar Theories That Might Actually Be True", status: "original" },
  { id: "N05", date: "2026-12-26", title: "The Angry Birds Movie 3: Worth It or Not?", status: "proposed", score: 4, note: "Better as a Short. Needs real reviews first (release Dec 23). Off-niche for a theory channel." },
  { id: "T06", date: "2026-12-27", title: "The Best Netflix Shows of 2026 You Missed", status: "proposed", score: 7, note: "Holiday binge week. Replaces the December-only Netflix idea and V06." },
  { id: "T07", date: "2026-12-29", title: "The Best Movies of 2026 You Missed", status: "proposed", score: 8, note: "Year-end searches peak. 'You missed' (hidden gems) stands out from generic best-of lists. Replaces V07." },
  { id: "V08", date: "2026-12-31", title: "Movie Theories That Turn Happy Endings Into Nightmares", status: "original", note: "Back in its original slot: the 2027 video moved to Dec 12." },

  // ---- January 2027 ----
  { id: "V07", date: "2027-01-03", title: "Inception Theories That Change Everything", status: "moved", note: "Was Dec 29." },
  { id: "T09", date: "2027-01-06", title: "The Horrible History of Panem (Hunger Games Lore Explained)", status: "confirmed", note: "Hunger Games mini-series, part 1." },
  { id: "T10", date: "2027-01-10", title: "The Hunger Games Map Explained: Where Every District Really Is", status: "confirmed", note: "Part 2. No official map in the books, so present locations as theory. Draw your own map." },
  { id: "T11", date: "2027-01-13", title: "Every Hunger Games Victor Explained", status: "confirmed", note: "Part 3. Many victors are only known by name, so separate canon from speculation." },
  { id: "T12", date: "2027-01-17", title: "Brad Pitt's F1 Movie: What's Real and What's Fake", status: "proposed", score: 6, note: "Evergreen fact-check. Sequel news is the only current hook." },
  { id: "T13", date: "2027-01-20", title: "2027 Netflix Shows You Can't Miss", status: "proposed", score: 5, note: "Most 2027 Netflix dates aren't public yet. Wait for Netflix's slate news before scripting." },
  { id: "V01", date: "2027-01-24", title: "Shrek Theories That Will Ruin Your Childhood", status: "moved", note: "Was Dec 12." },
  { id: "V02", date: "2027-01-27", title: "Coraline Is Even Darker Than You Think", status: "moved", note: "Was Dec 15." },
  { id: "V03", date: "2027-01-31", title: "What If Tai Lung Was Right All Along?", status: "moved", note: "Was Dec 18." },

  // ---- Backlog (no date) ----
  { id: "V04", date: null, title: "Interstellar Theories That Make Too Much Sense", status: "moved", note: "Was Dec 21." },
  { id: "V06", date: null, title: "What If Lord Farquaad Wasn't Shrek's Real Villain?", status: "moved", note: "Was Dec 27. Pair with V01 Shrek." },
  { id: "B01", date: null, title: "Werwulf: The Trailer Is Hiding the Monster (and That's the Point)", status: "proposed", score: 6, note: "Only useful before Dec 25. Would have to replace V05 on Dec 24." }
];
