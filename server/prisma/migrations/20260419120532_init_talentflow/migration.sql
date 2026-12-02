-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'RECRUITER', 'EVALUATOR', 'HR_DIRECTOR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'RECRUITER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "cv_text" TEXT,
    "pipeline_stage" TEXT NOT NULL DEFAULT 'APPLIED',
    "ai_score" INTEGER,
    "behavioral_score" INTEGER,
    "chatbot_summary" TEXT,
    "chatbot_transcript" JSONB,
    "rule_risks" JSONB,
    "ai_risks" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evaluation" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "criteria_technical" INTEGER DEFAULT 0,
    "criteria_communication" INTEGER DEFAULT 0,
    "criteria_cultural" INTEGER DEFAULT 0,
    "criteria_experience" INTEGER DEFAULT 0,
    "criteria_motivation" INTEGER DEFAULT 0,
    "ai_summary" TEXT,
    "suggested_score" INTEGER,
    "global_score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowState" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "current_state" TEXT NOT NULL,
    "previous_state" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkflowState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprovalRequest" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "nature_demande" TEXT NOT NULL DEFAULT 'Recrutement',
    "is_budgeted" BOOLEAN NOT NULL DEFAULT true,
    "application_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "site" TEXT,
    "entity" TEXT,
    "function" TEXT,
    "reference_job" TEXT,
    "pay_type" TEXT DEFAULT 'Mensuel',
    "grade" TEXT,
    "base_salary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "seniority_bonus" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_repres" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_panier" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_gsm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_transport" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_caisse_r" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_caisse_d" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "indem_speciale" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prime_loyer" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prime_encadr" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prime_speciale" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gross_monthly" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "net_monthly" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "net_variation" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prime_eid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prime_scolarite" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "is_transport_pers" BOOLEAN NOT NULL DEFAULT false,
    "indem_km" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "is_vehicule" BOOLEAN NOT NULL DEFAULT false,
    "fuel_card" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cimr_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sag" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "target_salary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "grid_comp_sag" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "annual_var_real" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sat" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "grid_comp_sat" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "comments" TEXT,
    "ai_recommendation" TEXT,
    "ai_justification" TEXT,
    "decision" TEXT NOT NULL DEFAULT 'PENDING',
    "signatures" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApprovalRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "approvalId" TEXT,
    "type" TEXT NOT NULL,
    "html_content" TEXT NOT NULL,
    "file_path" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Employee" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "salary" DOUBLE PRECISION NOT NULL,
    "hire_date" TIMESTAMP(3) NOT NULL,
    "performance_score" INTEGER NOT NULL DEFAULT 2,
    "potential_score" INTEGER NOT NULL DEFAULT 2,
    "turnover_risk_score" INTEGER NOT NULL DEFAULT 15,
    "last_promotion_date" TIMESTAMP(3),
    "ai_trajectory" TEXT,
    "risk_factors" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "ai_enabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Employee_candidateId_key" ON "Employee"("candidateId");

-- AddForeignKey
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkflowState" ADD CONSTRAINT "WorkflowState_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApprovalRequest" ADD CONSTRAINT "ApprovalRequest_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_approvalId_fkey" FOREIGN KEY ("approvalId") REFERENCES "ApprovalRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
