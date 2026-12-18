"use client";
import {useEffect,useState,useRef} from "react";
import {useRouter} from "next/navigation";
import {Timer,Play,Pause,RefreshCw} from "lucide-react";
import {Button} from "./ui/button";
import {mutate} from "@/lib/client";
import type {focusData} from "@/lib/focus";
type Data=Awaited<ReturnType<typeof focusData>>;
type Mode="focus"|"short"|"long";
export function FocusClient({data,defaults}:{data:Data;defaults:Record<Mode,number>}){
 const router=useRouter();const [mode,setMode]=useState<Mode>((data.active?.mode as Mode)||"focus"),[durations,setDurations]=useState(defaults),[now,setNow]=useState(()=>Date.now()),[busy,setBusy]=useState(false),[message,setMessage]=useState("");const notified=useRef("");
 const active=data.active;const seconds=active?(active.status==="running"&&active.deadline?Math.max(0,Math.ceil((new Date(active.deadline).getTime()-now)/1000)):active.remaining):durations[mode]*60;
 const total=(active?.duration||durations[mode])*60;
 useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(i);},[]);
 useEffect(()=>{if(active?.status==="running"&&seconds<=0&&notified.current!==active.id){notified.current=active.id;setMessage("Session complete! Take a moment to celebrate.");mutate("focus",{action:"finish"}).then(()=>router.refresh()).catch(()=>setMessage("Refresh the page to sync your completed session."));}},[active,seconds,router]);
 async function action(action:string){setBusy(true);setMessage("");try{await mutate("focus",{action,mode,duration:durations[mode]});setNow(Date.now());router.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Try again.");}finally{setBusy(false);}}
 const labels={focus:"Focus",short:"Short break",long:"Long break"};
 return <div className="space-y-5"><div className="focus-chamber text-center"><div className="focus-modes">{(Object.keys(labels) as Mode[]).map(m=><Button key={m} disabled={!!active||busy} variant={mode===m?"default":"outline"} onClick={()=>setMode(m)}>{labels[m]}</Button>)}</div><div className="focus-dial" style={{background:`conic-gradient(hsl(var(--primary)) ${100*(1-seconds/Math.max(1,total))}%, hsl(var(--muted)) 0)`}}><div className="focus-dial-inner"><div><Timer className="text-primary mx-auto mb-2"/><p className="focus-time tabular-nums">{String(Math.floor(seconds/60)).padStart(2,"0")}:{String(seconds%60).padStart(2,"0")}</p><p className="subtle mt-2 text-sm">{active?.status==="paused"?"Paused":labels[(active?.mode as Mode)||mode]}</p></div></div></div>
 <div className="flex justify-center gap-2"><Button disabled={busy} onClick={()=>action(active?active.status==="running"?"pause":"resume":"start")}>{active?.status==="running"?<Pause size={18}/>:<Play size={18}/>} {active?active.status==="running"?"Pause":"Resume":"Start"}</Button>{active&&<Button disabled={busy} variant="outline" onClick={()=>action("reset")}><RefreshCw size={16}/> Reset</Button>}</div>
 {!active&&<div className="max-w-xs mx-auto mt-6"><label>Duration (minutes)<input className="mt-1 text-center" type="number" min={1} max={120} value={durations[mode]} onChange={e=>setDurations({...durations,[mode]:Math.max(1,Math.min(120,Number(e.target.value)||1))})}/></label></div>}
 {message&&<p role="status" className="mt-5 text-sm">{message}</p>}</div><div className="panel"><h2 className="text-xl font-bold mb-3">Session history</h2>{data.history.length?data.history.map(s=><div key={s.id} className="flex justify-between border-b border-border py-3 text-sm"><span>{labels[s.mode as Mode]} • {s.duration} min</span><span className="subtle">{s.completedAt?.slice(0,10)}</span></div>):<p className="subtle text-sm">Completed sessions will be saved here.</p>}</div></div>;
}
