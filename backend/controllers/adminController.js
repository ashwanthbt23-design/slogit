const Skill = require("../models/Skill");
const StudentProgress = require("../models/StudentProgress");
const MentorRequest = require("../models/MentorRequest");

async function analytics(req, res) {
  const [skillCount, progressCount, requestCount] = await Promise.all([
    Skill.countDocuments(),
    StudentProgress.countDocuments(),
    MentorRequest.countDocuments(),
  ]);

  // Gap distribution buckets
  const gapBucketsAgg = await StudentProgress.aggregate([
    {
      $bucket: {
        groupBy: "$gap",
        boundaries: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 101],
        default: "other",
        output: { count: { $sum: 1 } },
      },
    },
  ]);

  const mentorEffectivenessAgg = await MentorRequest.aggregate([
    { $match: { status: { $in: ["accepted", "rejected"] } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const skillPerformanceAgg = await StudentProgress.aggregate([
    { $group: { _id: "$skillId", avgScore: { $avg: "$score" }, avgGap: { $avg: "$gap" }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]);

  const skillIds = skillPerformanceAgg.map((x) => x._id);
  const skills = await Skill.find({ _id: { $in: skillIds } }).select("name");
  const skillNameMap = new Map(skills.map((s) => [s._id.toString(), s.name]));

  const skillPerformance = skillPerformanceAgg.map((x) => ({
    skillId: x._id,
    skillName: skillNameMap.get(x._id.toString()) || "Unknown",
    avgScore: Number(x.avgScore.toFixed(2)),
    avgGap: Number(x.avgGap.toFixed(2)),
    count: x.count,
  }));

  return res.json({
    totals: { skillCount, progressCount, requestCount },
    gapBuckets: gapBucketsAgg,
    mentorEffectiveness: mentorEffectivenessAgg,
    skillPerformance,
  });
}

module.exports = { analytics };

