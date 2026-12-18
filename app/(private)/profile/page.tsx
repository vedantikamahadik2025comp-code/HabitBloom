import {requireUser} from "@/lib/auth";
import {ProfileClient} from "@/components/settings-client";
export default async function Page(){const user=await requireUser();return <div className="space-y-6"><div><h1 className="page-title">My profile</h1><p className="subtle mt-1">Your personal information.</p></div><ProfileClient email={user.email} name={user.name}/></div>;}
