import {requireUser} from "@/lib/auth";
import {gardenData} from "@/lib/garden";
import {GardenClient} from "@/components/garden-client";
export default async function Page(){const user=await requireUser();return <div className="space-y-6"><div><h1 className="page-title">My garden</h1><p className="subtle mt-1">Tend to the small things that make you grow.</p></div><GardenClient garden={await gardenData(user.id)}/></div>;}
