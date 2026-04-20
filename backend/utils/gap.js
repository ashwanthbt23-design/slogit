function clamp01to100(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return 0;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return num;
}

function calculateGap(targetScore, studentScore) {
  const target = clamp01to100(targetScore);
  const score = clamp01to100(studentScore);

  const gap = Math.max(0, Number((target - score).toFixed(2)));
  const gapPercentage = gap; // scores are already in percentage (0-100)

  const recommendation = gapPercentage > 30 ? "mentor" : "self-learning";
  return { target, score, gap, gapPercentage, recommendation };
}

function suggestionsForSkill(skillName, recommendation) {
  const base = [
    "Revise fundamentals and create short daily practice goals",
    "Use spaced repetition: 20–30 minutes review after each session",
    "Attempt 2–3 topic-wise quizzes before the next re-evaluation",
  ];

  const bySkill = {
    Programming: [
      "Practice on HackerRank/LeetCode (easy → medium) for 30 mins/day",
      "Watch a short concept video, then implement 2 small programs",
      "Build a mini project (calculator, todo app, REST API client)",
    ],
    DBMS: [
      "Practice SQL SELECT, JOIN, GROUP BY with sample datasets",
      "Make summary notes of normalization + indexing basics",
      "Solve 10 query problems and review mistakes",
    ],
    AI: [
      "Revise supervised vs unsupervised learning + evaluation metrics",
      "Implement a simple classifier/regressor using a notebook",
      "Practice small datasets and interpret confusion matrix",
    ],
  };

  const extras = recommendation === "mentor"
    ? ["Book a 15–20 min mentor session to clarify weak topics"]
    : ["Follow a self-learning plan and re-evaluate in 7–14 days"];

  return [...base, ...(bySkill[skillName] || []), ...extras];
}

module.exports = { calculateGap, suggestionsForSkill };

