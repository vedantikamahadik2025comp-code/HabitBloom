import {requireUser} from "@/lib/auth";
import {userHabits} from "@/lib/view";
import {HabitsClient} from "@/components/habits-client";
export default async function Page(){const user=await requireUser();const {habits}=await userHabits(user.id,user.preferences?.timezone||"UTC");return <div className="space-y-6"><div><h1 className="page-title">My habits</h1><p className="subtle mt-1">Create routines that help you feel your best.</p></div><HabitsClient habits={habits}/></div>;}
