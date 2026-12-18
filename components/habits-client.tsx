"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {Check,Plus,Pencil,Archive,X,Undo2} from "lucide-react";
import {Button} from "./ui/button";
import {HabitIcon} from "./habit-icon";
import {mutate} from "@/lib/client";
import {motion} from "framer-motion";
type Habit={id:string;name:string;description:string;category:string;color:string;icon:string;schedule:string;weekdays:number[];weeklyTarget:number;dailyTarget:number;active:boolean;done:boolean;due:boolean;total:number;species:string};
const categories=["Health","Fitness","Education","Spirituality","Productivity","Personal Growth"];
const colors=["#83AD91","#D8A96D","#B9A2D8","#E4A3AA","#8AB8CD","#E1C86F"];
const icons=["sprout","book","dumbbell","droplet","heart","sun","target","coffee"];
const initial={name:"",description:"",category:"Health",color:colors[0],icon:"sprout",schedule:"DAILY",weekdays:[1,2,3,4,5],weeklyTarget:3,dailyTarget:1,active:true};
export function HabitsClient({habits,compact=false}:{habits:Habit[];compact?:boolean}){
 const router=useRouter();const [editing,setEditing]=useState<Habit|null>(null);const [show,setShow]=useState(false);const [form,setForm]=useState(initial);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [filter,setFilter]=useState("active");
 function open(h?:Habit){setEditing(h||null);setForm(h?{name:h.name,description:h.description,category:h.category,color:h.color,icon:h.icon,schedule:h.schedule,weekdays:h.weekdays,weeklyTarget:h.weeklyTarget,dailyTarget:h.dailyTarget,active:h.active}:initial);setShow(true);setMessage("");}
 async function perform(data:unknown,success:string){setBusy(true);setMessage("");try{await mutate("habits",data);router.refresh();setMessage(success);return true;}catch(e){setMessage(e instanceof Error?e.message:"Please try again.");return false;}finally{setBusy(false);}}
 async function save(e:FormEvent){e.preventDefault();if(await perform({action:editing?"update":"create",id:editing?.id,data:form},editing?"Habit updated.":"New seed planted!"))setShow(false);}
 const list=habits.filter(h=>compact?h.active&&h.due:filter==="all"||filter==="active"&&h.active||filter==="archived"&&!h.active);
 return <section className="space-y-4">
 <div className="flex justify-between items-center gap-2"><div>{compact?<h2 className="text-xl font-bold">Today&apos;s habits</h2>:<div className="flex gap-2 flex-wrap">{["active","archived","all"].map(v=><Button type="button" variant={filter===v?"default":"outline"} size="sm" key={v} onClick={()=>setFilter(v)}>{v[0].toUpperCase()+v.slice(1)}</Button>)}</div>}</div><Button onClick={()=>open()}><Plus size={18}/> New habit</Button></div>
 {message&&<div className="bg-muted rounded-xl px-4 py-3 text-sm" role="status">{message}</div>}
 {!list.length&&<div className="panel text-center py-10"><div className="text-primary flex justify-center"><HabitIcon icon="sprout" size={42}/></div><h3 className="font-semibold mt-3">{compact?"Nothing scheduled yet":"No habits here yet"}</h3><p className="subtle text-sm mt-1">Start with one small habit you can repeat.</p><Button className="mt-4" variant="outline" onClick={()=>open()}>Plant a new habit</Button></div>}
 {list.map(h=><motion.article layout key={h.id} className="panel habit-row flex flex-wrap items-center gap-3 p-4">
  <div className="w-12 h-12 flex items-center justify-center rounded-[15px] border border-white/30" style={{background:h.color+"40",color:"#41634f"}}><HabitIcon icon={h.icon}/></div>
  <div className="flex-1 min-w-[120px]"><h3 className="font-semibold">{h.name}</h3><p className="text-xs subtle mt-1">{h.category} · {h.schedule==="WEEKLY"?h.weeklyTarget+" days/week":h.schedule==="DAILY"?"Daily":"Selected days"} · target {h.dailyTarget}</p>{!compact&&h.description&&<p className="text-xs subtle mt-1">{h.description}</p>}</div>
  <div className="text-xs subtle hidden sm:block">{h.total} completed</div>
  {h.active&&(h.due||h.done)&&<Button size="sm" disabled={busy} variant={h.done?"outline":"default"} onClick={()=>perform({action:"complete",id:h.id,done:!h.done},h.done?"Completion undone.":"Beautiful work — your garden grew!")}>{h.done?<><Undo2 size={16}/> Undo</>:<><Check size={16}/> Complete</>}</Button>}
  {h.active&&!h.due&&!h.done&&<span className="text-xs subtle">Not scheduled</span>}
  <Button variant="ghost" size="icon" aria-label={"Edit "+h.name} onClick={()=>open(h)}><Pencil size={17}/></Button>
  {h.active&&<Button variant="ghost" size="icon" disabled={busy} aria-label={"Archive "+h.name} onClick={()=>{if(confirm("Archive this habit? Completion history is preserved."))perform({action:"archive",id:h.id},"Habit archived.");}}><Archive size={17}/></Button>}
 </motion.article>)}
 {show&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={()=>!busy&&setShow(false)}><div className="panel w-full max-w-lg max-h-[90vh] overflow-auto" role="dialog" aria-modal="true" aria-label={editing?"Edit habit":"Add habit"} onClick={e=>e.stopPropagation()}>
 <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{editing?"Edit habit":"Plant a new habit"}</h2><button aria-label="Close" onClick={()=>setShow(false)}><X/></button></div>
 <form className="space-y-4" onSubmit={save}>
 <label>Habit name<input className="mt-1" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required maxLength={80}/></label>
 <label>Description<textarea className="mt-1" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={2} maxLength={500}/></label>
 <div className="grid grid-cols-2 gap-3"><label>Category<select className="mt-1" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Daily target<input className="mt-1" type="number" min={1} max={1000} required value={form.dailyTarget} onChange={e=>setForm({...form,dailyTarget:Number(e.target.value)})}/></label></div>
 <label>Schedule<select className="mt-1" value={form.schedule} onChange={e=>setForm({...form,schedule:e.target.value})}><option value="DAILY">Every day</option><option value="WEEKDAYS">Selected weekdays</option><option value="WEEKLY">Weekly target</option><option value="CUSTOM">Custom weekdays</option></select></label>
 {["WEEKDAYS","CUSTOM"].includes(form.schedule)&&<div className="flex flex-wrap gap-2">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day,i)=><Button key={day} size="sm" type="button" variant={form.weekdays.includes(i)?"default":"outline"} onClick={()=>setForm({...form,weekdays:form.weekdays.includes(i)?form.weekdays.filter(n=>n!==i):[...form.weekdays,i]})}>{day}</Button>)}</div>}
 {form.schedule==="WEEKLY"&&<label>Days per week<input type="number" className="mt-1" value={form.weeklyTarget} min={1} max={7} onChange={e=>setForm({...form,weeklyTarget:Number(e.target.value)})}/></label>}
 <div><label>Color</label><div className="flex gap-2 mt-2">{colors.map(c=><button type="button" key={c} aria-label={"Color "+c} aria-pressed={form.color===c} className="h-9 w-9 rounded-full border-2" style={{background:c,borderColor:form.color===c?"#31583e":"transparent"}} onClick={()=>setForm({...form,color:c})}/>)}</div></div>
 <div><label>Icon</label><div className="flex gap-1 flex-wrap mt-2">{icons.map(icon=><Button type="button" size="icon" key={icon} aria-label={icon} variant={form.icon===icon?"default":"outline"} onClick={()=>setForm({...form,icon})}><HabitIcon icon={icon}/></Button>)}</div></div>
 {editing&&<label className="flex items-center gap-2"><input className="w-auto" type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active habit</label>}
 {message&&<p className="text-sm subtle" role="alert">{message}</p>}<Button className="w-full" disabled={busy}>{busy?"Saving…":"Save habit"}</Button>
 </form></div></div>}
 </section>;
}
