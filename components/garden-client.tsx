"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Droplets,Lock,Sprout,Flower2,Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { PlantArt,GardenLandscape } from "./plant";
import { Button } from "./ui/button";
import { mutate } from "@/lib/client";
import type { gardenData } from "@/lib/garden";
const stages=["Seed","Sprout","Small plant","Growing plant","Mature plant","Fully bloomed"];
type Garden=Awaited<ReturnType<typeof gardenData>>;
export function GardenScene({garden}:{garden:Garden}){
 return <div className={"garden-bed "+garden.theme}>
  <GardenLandscape/>
  <div className="garden-foreground">
   {garden.plants.length?garden.plants.map(p=><div key={p.id} className="garden-plot"><PlantArt species={p.species} stage={p.stage}/><span title={p.name} className="garden-plant-label">{p.name}</span></div>):<div className="garden-empty"><span className="garden-empty-mark"><Sprout size={35}/></span><p className="font-semibold">Your garden awaits</p><p className="text-xs">Create a habit to plant your first seed.</p></div>}
   {garden.decoration!=="none"&&<span className="garden-decoration" aria-label={garden.decoration}>{garden.decoration==="stones"?"🪨":"🏮"}</span>}
  </div>
 </div>;
}
export function GardenClient({garden}:{garden:Garden}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[watered,setWatered]=useState("");const router=useRouter();
 async function action(body:unknown,notice:string){setBusy(true);setMessage("");try{await mutate("garden",body);setMessage(notice);router.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}}
 return <div className="space-y-6"><div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[{name:"Water drops",value:garden.water,icon:Droplets,tone:"blue"},{name:"Plants",value:garden.plants.length,icon:Sprout,tone:"green"},{name:"Growth points",value:garden.points,icon:Flower2,tone:"gold"}].map(({name,value,icon:Icon,tone})=><article className="metric-card" key={name}><div className={"metric-icon "+tone}><Icon size={23}/></div><p className="metric-label">{name}</p><p className="metric-value">{value}</p></article>)}</div>
 <section className="dashboard-garden garden-full"><div className="garden-header"><div><div className="garden-title"><Leaf size={19}/> {garden.theme} garden</div><h2>Your living sanctuary</h2><p>Your completed habits nurture every plant.</p></div></div><GardenScene garden={garden}/></section>
 {message&&<p role="status" className="panel text-sm">{message}</p>}
 <h2 className="font-bold text-xl">Individual plants</h2><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{garden.plants.map(p=><div className="panel plant-card" key={p.id}><div className="plant-card-illustration"><PlantArt species={p.species} stage={p.stage}/>{watered===p.id&&<motion.div key={watered} initial={{opacity:1,y:-40}} animate={{opacity:0,y:110}} className="absolute text-sky-500 top-0 left-1/2" onAnimationComplete={()=>setWatered("")}><Droplets size={40}/></motion.div>}</div><h3 className="font-semibold text-lg mt-4">{p.name}</h3><div className="flex flex-wrap gap-2 items-center mt-1"><p className="text-sm subtle">{p.species}</p><span className="plant-stage-tag">{stages[p.stage]}</span></div><div className="h-2 rounded-full bg-muted mt-4"><div className="h-full rounded-full bg-primary" style={{width:p.percent+"%"}}/></div><div className="flex justify-between text-xs subtle mt-2"><span>{p.completions} {p.completions===1?"completion":"completions"}</span><span>{p.percent}%</span></div><Button className="w-full mt-4" variant="outline" disabled={busy||!p.active||p.completions===0||garden.water<1} onClick={()=>{setWatered(p.id);action({action:"water",id:p.id},"Plant watered!");}}><Droplets size={16}/> Water · 1 drop</Button></div>)}</div>
 <div className="panel space-y-4"><h2 className="font-bold text-xl">Customize your garden</h2><div className="grid sm:grid-cols-3 gap-3">{[{id:"meadow",name:"Meadow",min:0},{id:"lavender",name:"Lavender",min:3},{id:"zen",name:"Zen",min:10}].map(t=><Button key={t.id} disabled={busy||garden.total<t.min} variant={garden.theme===t.id?"default":"outline"} onClick={()=>action({action:"customize",theme:t.id,decoration:garden.decoration},"Garden theme saved.")}>{garden.total<t.min?<Lock size={15}/>:null}{t.name}{garden.total<t.min?" · "+t.min:""}</Button>)}</div><div className="flex gap-2 flex-wrap">{[{id:"none",name:"No decoration",min:0},{id:"stones",name:"Stones",min:5},{id:"lantern",name:"Lantern",min:15}].map(t=><Button key={t.id} disabled={busy||garden.total<t.min} variant={garden.decoration===t.id?"default":"outline"} onClick={()=>action({action:"customize",theme:garden.theme,decoration:t.id},"Decoration saved.")}>{t.name}{garden.total<t.min?" · "+t.min:""}</Button>)}</div></div>
 <div className="panel"><h2 className="font-bold text-xl mb-3">Water history</h2>{garden.history.length?garden.history.map(w=><div className="flex justify-between py-2 border-b border-border last:border-0 text-sm" key={w.id}><span>{w.source==="water"?"Watered a plant":w.source==="earned"?"Habit reward":w.source==="refund"?"Watering reversed":"Completion reversed"} <span className="subtle">{w.date}</span></span><span className="font-semibold">{w.amount>0?"+":""}{w.amount}</span></div>):<p className="subtle text-sm">Water transactions will appear here.</p>}</div></div>;
}
