import {requireUser} from "@/lib/auth";
import {userHabits} from "@/lib/view";
import {localDate} from "@/lib/dates";
import {CalendarClient} from "@/components/calendar-client";
export default async function Page(){const user=await requireUser(),zone=user.preferences?.timezone||"UTC";const {records,today}=await userHabits(user.id,zone);return <div className="space-y-6"><div><h1 className="page-title">Habit calendar</h1><p className="subtle mt-1">A day-by-day look at your growth.</p></div><CalendarClient today={today} habits={records.map(h=>({id:h.id,name:h.name,category:h.category,active:h.active,created:localDate(zone,h.createdAt),schedule:h.schedule,weekdays:h.weekdays,weeklyTarget:h.weeklyTarget,scheduleHistory:h.scheduleHistory,dates:h.completions.map(c=>c.date)}))}/></div>;}
