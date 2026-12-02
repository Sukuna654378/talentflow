const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function seed() {
  console.log("🌱 REAL SEED: Building TalentFlow Production-Level Demo...");

  // 1. Wipe Data (as requested)
  console.log("🧹 Wiping previous data for clean demo environment...");
  await prisma.notification.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.approvalRequest.deleteMany({});
  await prisma.evaluation.deleteMany({});
  await prisma.candidate.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Demo Accounts
  const hashedPassword = await bcrypt.hash('Admin123!', 10);
  
  const users = [
    { id: 'system', email: 'system@talentflow.com', name: 'System Worker', role: 'ADMIN' },
    { email: 'admin@talentflow.com', name: 'Demo Admin', role: 'ADMIN' },
    { email: 'hr@talentflow.com', name: 'Demo HR Manager', role: 'HR_MANAGER' },
    { email: 'evaluator@talentflow.com', name: 'Recruiter Account', role: 'RECRUITER' },
    { email: 'recruiter@talentflow.com', name: 'Demo Recruiter', role: 'RECRUITER' },
    { email: 'employee@talentflow.com', name: 'Demo Employee', role: 'EMPLOYEE' },
  ];

  const userMap = {};
  for (const u of users) {
    const created = await prisma.user.create({
        data: { ...u, password: hashedPassword }
    });
    userMap[u.email] = created;
  }
  console.log("👥 Created Demo Accounts with persistent credentials.");

  // 3. Create 16 High-Fidelity Mock Employees
  const employeeData = [
    { name: 'Elena Rodriguez', dept: 'Finance', perf: 3, pot: 3, risk: 5, traj: 'Rising Star', pos: 'Finance Director' },
    { name: 'Marcus Aurelius', dept: 'Legal', perf: 3, pot: 3, risk: 12, traj: 'Stable Column', pos: 'Compliance Lead' },
    { name: 'Sarah Jenkins', dept: 'Eng', perf: 3, pot: 3, risk: 8, traj: 'Top Talent', pos: 'Staff Engineer' },
    { name: 'Michael Chen', dept: 'Eng', perf: 3, pot: 1, risk: 82, traj: 'Risk of Flight', pos: 'Backend Architect' },
    { name: 'Aria V.', dept: 'Design', perf: 2, pot: 3, risk: 25, traj: 'Rising Star', pos: 'Senior UI/UX' },
    { name: 'John Doe', dept: 'Support', perf: 1, pot: 1, risk: 88, traj: 'Under Pressure', pos: 'Support Lead' },
    { name: 'Lin Beifong', dept: 'Ops', perf: 2, pot: 2, risk: 18, traj: 'High Professional', pos: 'Ops Manager' },
    { name: 'Iroh Dragon', dept: 'Consulting', perf: 3, pot: 2, risk: 42, traj: 'Subject Specialist', pos: 'Solutions Architect' },
    { name: 'Zuko Prince', dept: 'Sales', perf: 2, pot: 2, risk: 48, traj: 'Core Talent', pos: 'Sales Lead' },
    { name: 'Azula Princess', dept: 'Sales', perf: 3, pot: 2, risk: 55, traj: 'Top Talent', pos: 'VP Sales' },
    { name: 'Varrick Moon', dept: 'Marketing', perf: 1, pot: 2, risk: 72, traj: 'Inconsistent', pos: 'CMO' },
    { name: 'Bolin Rock', dept: 'Support', perf: 2, pot: 1, risk: 68, traj: 'Doubtful', pos: 'Support Spec' },
    { name: 'Sokka Water', dept: 'Admin', perf: 1, pot: 1, risk: 91, traj: 'Misplaced', pos: 'Office Admin' },
    { name: 'Tenzin L.', dept: 'Eng', perf: 2, pot: 2, risk: 32, traj: 'Mainstream', pos: 'DevOps' },
    { name: 'Ty Lee', dept: 'Ops', perf: 2, pot: 2, risk: 75, traj: 'Stagnant', pos: 'Coordinator' },
    { name: 'Kuvira Sato', dept: 'Product', perf: 2, pot: 3, risk: 15, traj: 'Top Talent', pos: 'Product Head' },
  ];

  for (const emp of employeeData) {
    const candidate = await prisma.candidate.create({
      data: {
        name: emp.name,
        email: `${emp.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        position: emp.pos,
        pipeline_stage: 'HIRED',
        ai_score: 80 + Math.floor(Math.random() * 20),
        behavioral_score: 75 + Math.floor(Math.random() * 25)
      }
    });

    const createdEmp = await prisma.employee.create({
      data: {
        candidateId: candidate.id,
        department: emp.dept,
        grade: 'G' + (Math.floor(Math.random() * 5) + 1),
        salary: 30000 + (Math.random() * 70000),
        hire_date: new Date('2024-01-01'),
        performance_score: emp.perf,
        potential_score: emp.pot,
        turnover_risk_score: emp.risk,
        ai_trajectory: emp.traj,
        risk_factors: [emp.risk > 70 ? 'Stagnant growth' : 'High engagement', 'Market mismatch'],
        last_promotion_date: new Date('2024-06-01')
      }
    });

    // Link the special demo employee account to the first high-fidelity mock employee
    if (emp.name === 'Elena Rodriguez') {
        await prisma.employee.update({
            where: { id: createdEmp.id },
            data: { userId: userMap['employee@talentflow.com'].id }
        });
    }
  }

  // 4. Create some active candidates for the Kanban Board
  const pipelineCandidates = [
    { name: 'Ahmed Bennani', pos: 'Finance Manager', stage: 'PENDING_APPROVAL', score: 92 },
    { name: 'Lila Karim', pos: 'Software Eng', stage: 'SCREENED', score: 78 },
    { name: 'Omar Rachid', pos: 'HR Lead', stage: 'APPLIED', score: 45 },
  ];

  for (const c of pipelineCandidates) {
    await prisma.candidate.create({
      data: {
        name: c.name,
        email: `${c.name.toLowerCase().replace(/\s+/g, '.')}@applicant.tech`,
        position: c.pos,
        pipeline_stage: c.stage,
        ai_score: c.score
      }
    });
  }

  console.log(`✅ DATABASE SEEDED: 4 Accounts, 16 Employees, 3 Pipeline Candidates.`);
}

seed().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
