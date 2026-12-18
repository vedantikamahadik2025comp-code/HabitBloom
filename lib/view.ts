import { db } from "./db";
import { localDate } from "./dates";
import { scheduled } from "./habits";
export async function userHabits(userId:string,zone:string){
 const today=localDate(zone);const records=await db.habit.findMany({where:{userId},include:{plant:true,completions:true,scheduleHistory:true},orderBy:{createdAt:"asc"}});
 const habits=records.map(h=>({id:h.id,name:h.name,description:h.description,category:h.category,color:h.color,icon:h.icon,schedule:h.schedule,weekdays:h.weekdays,weeklyTarget:h.weeklyTarget,dailyTarget:h.dailyTarget,active:h.active,done:h.completions.some(c=>c.date===today),due:scheduled(h,today,zone),total:h.completions.length,species:h.plant?.species||"Daisy"}));
 return {today,records,habits};
}
