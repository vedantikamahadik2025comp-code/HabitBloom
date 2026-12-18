"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {Sun,Moon} from "lucide-react";
import {Button} from "./ui/button";
import {mutate} from "@/lib/client";
type Pref={theme:string;timezone:string;notifications:boolean;focusMinutes:number;shortMinutes:number;longMinutes:number};
export function SettingsClient({preferences}:{preferences:Pref}){
 const [form,setForm]=useState(preferences),[busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{await mutate("settings",form);router.refresh();setMessage("Settings saved.");}catch(e){setMessage(e instanceof Error?e.message:"Try again.");}finally{setBusy(false);}}
 return <form onSubmit={submit} className="space-y-5"><section className="panel space-y-4"><h2 className="font-bold text-xl">Appearance</h2><div className="flex gap-2"><Button type="button" variant={form.theme==="light"?"default":"outline"} onClick={()=>setForm({...form,theme:"light"})}><Sun size={18}/> Light</Button><Button type="button" variant={form.theme==="dark"?"default":"outline"} onClick={()=>setForm({...form,theme:"dark"})}><Moon size={18}/> Dark</Button></div><label>Timezone<input className="mt-1" required value={form.timezone} onChange={e=>setForm({...form,timezone:e.target.value})} placeholder="Asia/Kolkata"/></label><Button type="button" size="sm" variant="outline" onClick={()=>setForm({...form,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone})}>Use my device timezone</Button></section>
 <section className="panel space-y-4"><h2 className="font-bold text-xl">Notifications</h2><label className="flex items-center gap-3"><input type="checkbox" className="w-auto" checked={form.notifications} onChange={e=>setForm({...form,notifications:e.target.checked})}/> Achievement and challenge updates</label><p className="text-xs subtle">Updates appear in your in-app notifications.</p></section>
 <section className="panel space-y-4"><h2 className="font-bold text-xl">Focus timer defaults</h2><div className="grid sm:grid-cols-3 gap-3">{([["focusMinutes","Focus"],["shortMinutes","Short break"],["longMinutes","Long break"]] as const).map(([key,label])=><label key={key}>{label} (min)<input className="mt-1" type="number" required min={1} max={120} value={form[key]} onChange={e=>setForm({...form,[key]:Number(e.target.value)})}/></label>)}</div></section>
 <div className="flex items-center gap-3"><Button disabled={busy}>{busy?"Saving…":"Save settings"}</Button>{message&&<span role="status" className="text-sm subtle">{message}</span>}</div></form>;
}
export function ProfileClient({name,email}:{name:string;email:string}){
 const [value,setValue]=useState(name),[busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{await mutate("profile",{name:value});router.refresh();setMessage("Profile updated.");}catch(e){setMessage(e instanceof Error?e.message:"Try again.");}finally{setBusy(false);}}
 return <form className="panel max-w-2xl space-y-4" onSubmit={submit}><div className="h-20 w-20 flex items-center justify-center bg-muted text-primary rounded-full text-3xl font-bold">{name.slice(0,1).toUpperCase()}</div><label>Name<input className="mt-1" required minLength={2} maxLength={60} value={value} onChange={e=>setValue(e.target.value)}/></label><label>Email<input className="mt-1 opacity-70" value={email} readOnly/></label><Button disabled={busy}>{busy?"Saving…":"Save profile"}</Button>{message&&<p role="status" className="text-sm">{message}</p>}</form>;
}
export function MarkRead(){const router=useRouter();const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);return <div><Button disabled={busy} variant="outline" onClick={async()=>{setBusy(true);try{await mutate("notifications",{});router.refresh();setMessage("All marked as read.");}catch{setMessage("Please try again.");}finally{setBusy(false);}}}>Mark all as read</Button>{message&&<p role="status" className="text-xs mt-2">{message}</p>}</div>;}
