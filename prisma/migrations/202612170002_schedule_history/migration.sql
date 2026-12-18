CREATE TABLE "HabitSchedule" (
 "id" TEXT NOT NULL,
 "habitId" TEXT NOT NULL,
 "effectiveDate" TEXT NOT NULL,
 "active" BOOLEAN NOT NULL,
 "schedule" "ScheduleType" NOT NULL,
 "weekdays" INTEGER[],
 "weeklyTarget" INTEGER NOT NULL,
 CONSTRAINT "HabitSchedule_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "HabitSchedule_habitId_effectiveDate_key" ON "HabitSchedule"("habitId", "effectiveDate");
ALTER TABLE "HabitSchedule" ADD CONSTRAINT "HabitSchedule_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "HabitSchedule" ("id","habitId","effectiveDate","active","schedule","weekdays","weeklyTarget")
SELECT 'initial-' || h."id",h."id",to_char(h."createdAt",'YYYY-MM-DD'),h."active",h."schedule",h."weekdays",h."weeklyTarget" FROM "Habit" h;
ALTER TABLE "HabitCompletion" ADD COLUMN "category" TEXT NOT NULL DEFAULT 'Personal Growth';
UPDATE "HabitCompletion" c SET "category"=h."category" FROM "Habit" h WHERE c."habitId"=h."id";
