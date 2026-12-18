import {requireUser} from "@/lib/auth";
import {focusData} from "@/lib/focus";
import {FocusClient} from "@/components/focus-client";
export default async function Page(){const user=await requireUser(),pref=user.preferences;return <div className="space-y-6"><div><h1 className="page-title">Focus timer</h1><p className="subtle mt-1">One focused moment at a time.</p></div><FocusClient data={await focusData(user.id)} defaults={{focus:pref?.focusMinutes||25,short:pref?.shortMinutes||5,long:pref?.longMinutes||15}}/></div>;}
