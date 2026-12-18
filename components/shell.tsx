"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard,ListChecks,Sprout,CalendarDays,ChartNoAxesCombined,Trophy,Target,NotebookPen,Timer,Settings,Bell,Menu,X,LogOut,ChevronDown,ChevronRight } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
const groups=[
 {label:"Garden & growth",routes:[
  {label:"Dashboard",path:"/dashboard",icon:LayoutDashboard},
  {label:"My Habits",path:"/habits",icon:ListChecks},
  {label:"My Garden",path:"/garden",icon:Sprout},
  {label:"Calendar",path:"/calendar",icon:CalendarDays},
  {label:"Analytics",path:"/analytics",icon:ChartNoAxesCombined}]},
 {label:"Discover",routes:[
  {label:"Achievements",path:"/achievements",icon:Trophy},
  {label:"Challenges",path:"/challenges",icon:Target},
  {label:"Journal",path:"/journal",icon:NotebookPen},
  {label:"Focus Timer",path:"/focus",icon:Timer}]},
 {label:"Account",routes:[{label:"Settings",path:"/settings",icon:Settings}]}
];
export function Shell({children,name,unread=0,onLogout}:{children:React.ReactNode;name:string;unread?:number;onLogout:()=>Promise<void>}) {
 const [open,setOpen]=useState(false),path=usePathname();
 const page=groups.flatMap(g=>g.routes).find(r=>r.path===path)?.label||(path==="/profile"?"Profile":path==="/notifications"?"Notifications":"HabitBloom");
 const initials=name.split(" ").filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join("");
 return <div className="hb-shell min-h-screen flex">
  {open&&<button className="fixed inset-0 bg-[#112e24]/55 z-30 lg:hidden" onClick={()=>setOpen(false)} aria-label="Close menu"/>}
  <aside className={cn("hb-sidebar fixed inset-y-0 left-0 z-40 w-64 flex flex-col px-4 py-6 transition-transform lg:translate-x-0",open?"translate-x-0":"-translate-x-full")}>
    <div className="flex items-center justify-between px-2"><Brand href="/dashboard"/><button className="lg:hidden text-white" onClick={()=>setOpen(false)} aria-label="Close menu"><X size={20}/></button></div>
    <nav aria-label="Main navigation" className="mt-8 flex-1 overflow-y-auto space-y-6">
     {groups.map(g=><div key={g.label} className="space-y-1"><p className="hb-nav-label">{g.label}</p>{g.routes.map(({label,path:href,icon:Icon})=><Link onClick={()=>setOpen(false)} aria-current={path===href?"page":undefined} href={href} key={href} className={cn("hb-nav-item",path===href&&"active")}><Icon size={19} strokeWidth={1.8}/><span>{label}</span>{path===href&&<ChevronRight className="ml-auto opacity-60" size={14}/>}</Link>)}</div>)}
    </nav>
    <div className="mt-4 border-t border-white/10 pt-3 relative"><div className="sidebar-leaf" aria-hidden="true"/><form action={onLogout} className="relative"><Button variant="ghost" className="hb-logout w-full justify-start"><LogOut size={18}/> Sign out</Button></form></div>
  </aside>
  <div className="flex-1 min-w-0 lg:ml-64">
    <header className="hb-topbar sticky top-0 z-20">
      <div className="flex gap-4 items-center min-w-0"><button aria-label="Open menu" className="lg:hidden hb-top-icon" onClick={()=>setOpen(true)}><Menu size={23}/></button><div className="hidden sm:flex items-center gap-2 text-sm"><span className="subtle">Workspace</span><ChevronRight className="subtle" size={14}/><span className="font-semibold">{page}</span></div><span className="font-semibold sm:hidden">{page}</span></div>
      <div className="flex items-center gap-3">
       <Link href="/notifications" className="hb-top-icon relative" aria-label={`Notifications (${unread} unread)`}><Bell size={20} strokeWidth={1.8}/>{unread>0&&<span className="hb-notification-dot"/>}</Link>
       <Link href="/profile" className="hb-profile"><span className="hb-avatar">{initials||"G"}</span><span className="hidden sm:block text-sm font-semibold max-w-[140px] truncate">{name}</span><ChevronDown size={14} className="hidden sm:block subtle"/></Link>
      </div>
    </header>
    <main className="hb-main max-w-[1500px] mx-auto px-4 py-6 sm:px-7 md:px-9 md:py-8">{children}</main>
  </div>
 </div>;
}
