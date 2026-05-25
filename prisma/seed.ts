import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { addDays } from "date-fns";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  const adminPassword = await hash("admin123", 12);
  const studentPassword = await hash("student123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@admitpro.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@admitpro.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  console.log("Admin created:", admin.email);

  const students = [
    { name: "Alice Johnson", email: "alice@example.com" },
    { name: "Bob Smith", email: "bob@example.com" },
    { name: "Carol Williams", email: "carol@example.com" },
    { name: "David Brown", email: "david@example.com" },
    { name: "Eve Davis", email: "eve@example.com" },
    { name: "Frank Miller", email: "frank@example.com" },
    { name: "Grace Wilson", email: "grace@example.com" },
    { name: "Henry Moore", email: "henry@example.com" },
    { name: "Ivy Taylor", email: "ivy@example.com" },
    { name: "Jack Anderson", email: "jack@example.com" },
    { name: "Karen Thomas", email: "karen@example.com" },
    { name: "Leo Jackson", email: "leo@example.com" },
  ];

  const courses = [
    "Computer Science",
    "Business Administration",
    "Engineering",
    "Medicine",
    "Arts & Humanities",
    "Law",
  ];

  const statuses = ["PENDING", "ACCEPTED", "REJECTED"] as const;

  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    const user = await prisma.user.upsert({
      where: { email: student.email },
      update: {},
      create: {
        name: student.name,
        email: student.email,
        password: studentPassword,
        role: "STUDENT",
      },
    });

    const daysAgo = Math.floor(Math.random() * 60);
    const statusIdx = i < 5 ? 0 : i < 9 ? 1 : 2;
    const isAccepted = statuses[statusIdx] === "ACCEPTED";
    const isRejected = statuses[statusIdx] === "REJECTED";

    await prisma.admissionForm.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        fullName: student.name,
        dateOfBirth: addDays(new Date(), -365 * 20 - Math.floor(Math.random() * 3650)),
        gender: i % 2 === 0 ? "male" : "female",
        email: student.email,
        phoneNumber: `+1${String(5550000000 + i).slice(0, 10)}`,
        address: `${100 + i} Main Street, Cityville`,
        schoolCollegeName: `${["Springfield High", "Lincoln College", "Washington University", "Jefferson School", "Madison Academy"][i % 5]}`,
        percentageCGPA: `${(75 + Math.random() * 20).toFixed(1)}%`,
        courseApplyingFor: courses[i % courses.length],
        passingYear: 2020 + (i % 5),
        parentName: `Parent of ${student.name}`,
        parentRelation: i % 2 === 0 ? "Father" : "Mother",
        parentPhone: `+1${String(5551000000 + i).slice(0, 10)}`,
        parentEmail: `parent.${student.email}`,
        declaration: true,
        status: statuses[statusIdx],
        adminRemarks: isRejected ? "Application does not meet the minimum requirements at this time." : isAccepted ? "Congratulations! Your application has been approved." : null,
        createdAt: addDays(new Date(), -daysAgo),
      },
    });

    console.log(`Student created: ${student.name} (${statuses[statusIdx]})`);
  }

  console.log("\nSeed completed!");
  console.log("---");
  console.log("Admin Login: admin@admitpro.com / admin123");
  console.log("Student Login: alice@example.com / student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
