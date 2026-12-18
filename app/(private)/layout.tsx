import { Shell } from "@/components/shell";
import { requireUser, logout } from "@/lib/auth";
import { db } from "@/lib/db";
export const dynamic="force-dynamic";
export default async function PrivateLayout({children}:{children:React.ReactNode}){
 const user=await requireUser();const unread=await db.notification.count({where:{userId:user.id,readAt:null}});
 return <div className={user.preferences?.theme==="dark"?"dark":undefined}><div className="bg-background text-foreground"><Shell name={user.name} unread={unread} onLogout={logout}>{children}</Shell></div></div>;
}
