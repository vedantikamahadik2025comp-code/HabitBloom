"use client";
import { useState } from "react";
import { ChevronLeft,ChevronRight,Check,Clock,X } from "lucide-react";
import { Button } from "./ui/button";
import {scheduleAt,type ScheduleVersion} from "@/lib/schedule";
import { daysInMonth,weekday,monthStart } from "@/lib/dates";
type Habit={id:string;name:string;category:string;active:boolean;created:string;schedule:string;weekdays:number[];weeklyTarget:number;dates:string[];scheduleHistory:ScheduleVersion[]};
function due(h:Habit,d:string){const r=scheduleAt(h,d);return r.active&&d>=h.created&&(r.schedule==="DAILY"||r.schedule==="WEEKLY"||r.weekdays.includes(weekday(d)));}
export function CalendarClient({today,habits}:{today:string;habits:Habit[]}){
 const [month,setMonth]=useState(monthStart(today)),[selected,setSelected]=useState(today);
 const days=daysInMonth(month);const prefix=(weekday(month)+6)%7;
 function move(n:number){const date=new Date(month+"T12:00:00Z");date.setUTCMonth(date.getUTCMonth()+n);const d=date.toISOString().slice(0,10);setMonth(d);setSelected(d);}
 const title=new Date(month+"T12:00:00Z").toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"UTC"});
 const entries=habits.filter(h=>h.dates.includes(selected)||due(h,selected));
 return <div className="grid xl:grid-cols-[1.5fr_1fr] gap-5"><section className="panel"><div className="flex justify-between items-center mb-5"><Button variant="outline" size="icon" aria-label="Previous month" onClick={()=>move(-1)}><ChevronLeft/></Button><h2 className="font-bold text-xl">{title}</h2><Button size="icon" variant="outline" aria-label="Next month" onClick={()=>move(1)}><ChevronRight/></Button></div><div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
 {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><div className="text-xs subtle py-2" key={d}>{d}</div>)}
 {Array.from({length:prefix},(_,i)=><div key={"blank"+i}/>)}
 {days.map(d=>{const total=habits.filter(h=>due(h,d)&&scheduleAt(h,d).schedule!=="WEEKLY").length,done=habits.filter(h=>h.dates.includes(d)).length,missed=d<today&&habits.some(h=>due(h,d)&&scheduleAt(h,d).schedule!=="WEEKLY"&&!h.dates.includes(d));return <button aria-label={d+", "+done+" completed"} aria-pressed={selected===d} key={d} onClick={()=>setSelected(d)} className={"min-h-14 rounded-xl border p-1 sm:p-2 "+(selected===d?"border-primary ring-1 ring-primary":d===today?"border-primary":"border-border")+" "+(done?"bg-muted":"bg-card")}><span className="text-sm font-medium">{Number(d.slice(-2))}</span><div className="flex justify-center gap-1 mt-1">{done>0&&<span className="w-2 h-2 rounded-full bg-emerald-500"/>}{missed&&<span className="w-2 h-2 rounded-full bg-orange-400"/>}{d>=today&&total>done&&<span className="w-2 h-2 rounded-full bg-slate-400"/>}</div>{done>0&&<span className="text-[10px] subtle">{done} done</span>}</button>;})}</div>
 <div className="flex flex-wrap gap-3 text-xs subtle mt-5"><span>🟢 Completed</span><span>🟠 Missed</span><span>⚪ Upcoming</span></div></section>
 <section className="panel"><h2 className="font-bold text-xl">{new Date(selected+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"})}</h2><p className="subtle text-sm mt-1 mb-4">Daily habit activity</p>{entries.length?entries.map(h=><article className="flex items-center gap-3 border-b border-border py-3" key={h.id}>{h.dates.includes(selected)?<Check className="text-primary"/>:selected<today&&scheduleAt(h,selected).schedule!=="WEEKLY"?<X className="text-orange-400"/>:<Clock className="subtle"/>}<div><p className="font-semibold text-sm">{h.name}</p><p className="text-xs subtle">{h.dates.includes(selected)?"Completed":scheduleAt(h,selected).schedule==="WEEKLY"?"Flexible weekly goal":selected<today?"Missed":"Scheduled"}</p></div></article>):<p className="subtle text-sm">No scheduled habits or completions.</p>}</section></div>;
}
