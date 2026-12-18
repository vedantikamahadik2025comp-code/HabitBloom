import {requireUser} from "@/lib/auth";
import {db} from "@/lib/db";
import {localDate} from "@/lib/dates";
import {JournalClient} from "@/components/journal-client";
export default async function Page(){const user=await requireUser();const entries=await db.journalEntry.findMany({where:{userId:user.id},orderBy:[{date:"desc"},{createdAt:"desc"}],select:{id:true,title:true,content:true,date:true,mood:true}});return <div className="space-y-6"><div><h1 className="page-title">Reflection journal</h1><p className="subtle mt-1">Pause, reflect, and notice your own growth.</p></div><JournalClient entries={entries} today={localDate(user.preferences?.timezone)}/></div>;}
