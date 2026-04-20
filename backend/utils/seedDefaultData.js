const dotenv = require("dotenv");
dotenv.config();

const { connectDB } = require("../config/db");
const User = require("../models/User");
const Skill = require("../models/Skill");

const DEFAULT_SKILLS = [
  { name: "Programming", targetPercentage: 70 },
  { name: "DBMS", targetPercentage: 65 },
  { name: "AI", targetPercentage: 60 },
];

async function seed() {
  await connectDB();

  // Admin seed (demo-only)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin1234!";
  const adminName = process.env.SEED_ADMIN_NAME || "Admin";

  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    const user = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
      expertise: [],
    });
    // eslint-disable-next-line no-console
    console.log(`Seeded admin: ${user.email}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // Skills seed
  for (const s of DEFAULT_SKILLS) {
    const exists = await Skill.findOne({ name: s.name });
    if (!exists) {
      await Skill.create({ name: s.name, targetPercentage: s.targetPercentage });
      // eslint-disable-next-line no-console
      console.log(`Seeded skill: ${s.name}`);
    }
  }

  // Optional: create demo faculty accounts (helps matching demo)
  if (process.env.SEED_DEMO_FACULTY === "true") {
    const facultyDefs = [
      { name: "Faculty Programming", email: "faculty.programming@example.com", password: "Faculty1234!", expertiseSkill: "Programming" },
      { name: "Faculty DBMS", email: "faculty.dbms@example.com", password: "Faculty1234!", expertiseSkill: "DBMS" },
      { name: "Faculty AI", email: "faculty.ai@example.com", password: "Faculty1234!", expertiseSkill: "AI" },
    ];

    // Map skill names to ids
    const skills = await Skill.find({ name: { $in: facultyDefs.map((d) => d.expertiseSkill) } });
    const skillMap = new Map(skills.map((k) => [k.name, k._id]));

    for (const fd of facultyDefs) {
      const exists = await User.findOne({ email: fd.email });
      if (exists) continue;
      const skillId = skillMap.get(fd.expertiseSkill);
      const faculty = await User.create({
        name: fd.name,
        email: fd.email,
        password: fd.password,
        role: "faculty",
        expertise: skillId ? [skillId] : [],
      });
      // eslint-disable-next-line no-console
      console.log(`Seeded faculty: ${faculty.email}`);
    }
  }

  // eslint-disable-next-line no-console
  console.log("Seeding complete");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Seed failed:", err.message);
    process.exit(1);
  });

