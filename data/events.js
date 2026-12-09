// Events: charts, box office weekends, holidays, project milestones (shown by the "Events" switch).
// Fields:
//   date     "YYYY-MM-DD"
//   title    short label
//   note     optional
//   source   optional URL
//   updated  optional "YYYY-MM-DD"
window.PLANNER = window.PLANNER || {};
window.PLANNER.events = [
  // Netflix publishes its weekly Top 10 on Tuesdays
  { date: "2026-12-01", title: "Netflix Top 10" },
  { date: "2026-12-08", title: "Netflix Top 10" },
  { date: "2026-12-15", title: "Netflix Top 10" },
  { date: "2026-12-22", title: "Netflix Top 10" },
  { date: "2026-12-29", title: "Netflix Top 10" },
  { date: "2027-01-05", title: "Netflix Top 10" },
  { date: "2027-01-12", title: "Netflix Top 10" },
  { date: "2027-01-19", title: "Netflix Top 10" },
  { date: "2027-01-26", title: "Netflix Top 10" },

  // Box office
  { date: "2026-12-06", title: "Box office: Hunger Games #1", note: "Sunrise on the Reaping, 3rd weekend at #1, ~$22M", source: "https://awardsradar.com/2026/12/06/box-office-report-december-6/", updated: "2026-12-09" },
  { date: "2026-12-20", title: "Box office: Dune vs Avengers", note: "Opening weekend estimates (Sunday)" },
  { date: "2026-12-21", title: "Box office actuals", note: "Final weekend numbers (Monday)" },
  { date: "2026-12-27", title: "Box office: Christmas weekend" },
  { date: "2027-01-03", title: "Box office: New Year weekend" },

  // Embargoes and reviews
  { date: "2026-12-02", title: "Dune 3: first reactions allowed", note: "Mixed but mostly positive. 'Probably the most divisive of the three'", source: "https://www.worldofreel.com/blog/2026/11/11/dune-part-three-social-embargo-lifts-december-2-reviews-drop-december-9", updated: "2026-12-09" },
  { date: "2026-12-09", title: "Dune 3: full reviews out", note: "Review embargo lifts 9 days before release", source: "https://www.worldofreel.com/blog/2026/11/11/dune-part-three-social-embargo-lifts-december-2-reviews-drop-december-9", updated: "2026-12-09" },

  // Holidays
  { date: "2026-12-24", title: "Christmas Eve" },
  { date: "2026-12-25", title: "Christmas" },
  { date: "2026-12-31", title: "New Year's Eve" },
  { date: "2027-01-01", title: "New Year" },

  // Project milestones (YOUTUBE_ACTION_PLAN.md)
  { date: "2026-12-08", title: "Action plan starts" },
  { date: "2027-01-01", title: "Action plan ends: decide on January" }
];
