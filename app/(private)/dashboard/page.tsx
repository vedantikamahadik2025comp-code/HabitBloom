import { requireUser } from "@/lib/auth";
import { userHabits } from "@/lib/view";
import { HabitsClient } from "@/components/habits-client";
import { gardenData } from "@/lib/garden";
import { GardenScene } from "@/components/garden-client";
import { rewardsData } from "@/lib/rewards";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Droplets,Flame,Zap,CheckCircle2,ArrowUpRight,Sprout,Leaf,Trophy,CalendarDays } from "lucide-react";
const quotes=["Progress is quiet, but it is still growing.","A small step today makes tomorrow a little easier.","Make room for the habits that nourish you.","Consistency is care, not perfection.","Your garden grows at its own pace."];
export default async function Dashboard(){
 const user=await requireUser();
 const {habits,today}=await userHabits(user.id,user.preferences?.timezone||"UTC");
 const [garden,r]=await Promise.all([gardenData(user.id),rewardsData(user.id,today)]);
 const due=habits.filter(h=>h.due),done=due.filter(h=>h.done).length,percent=due.length?Math.round(done/due.length*100):0;
 const date=new Date(today+"T12:00:00Z");
 const dayName=date.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"});
 const metrics=[{icon:CheckCircle2,name:"Completed today",value:done+"/"+due.length,tone:"green",hint:due.length?percent+"% of daily goal":"Set a habit to begin"},{icon:Flame,name:"Current streak",value:r.current+" "+(r.current===1?"day":"days"),tone:"peach",hint:"Best: "+r.longest+" "+(r.longest===1?"day":"days")},{icon:Zap,name:"Experience",value:r.xp+" XP",tone:"gold",hint:r.nextLevel+" XP to next level"},{icon:Droplets,name:"Water drops",value:garden.water,tone:"blue",hint:"Ready to nurture plants"}];
 return <div className="dashboard-flow space-y-6">
  <div className="dashboard-heading"><div><p className="dashboard-date"><CalendarDays size={15}/>{dayName}</p><h1>Hello, {user.name.split(" ")[0]}<span>.</span></h1><p className="subtle mt-1.5">Here&apos;s how your garden is growing today.</p></div><Link href="/achievements" className="level-pill"><span className="level-pill-icon"><Sprout size={18}/></span><div><strong>Level {r.level}</strong><span>Gardener</span></div><ArrowUpRight size={15} className="ml-2"/></Link></div>
  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">{metrics.map(({icon:Icon,name,value,tone,hint})=><article key={name} className="metric-card"><div className={"metric-icon "+tone}><Icon size={21} strokeWidth={1.8}/></div><div className="metric-label">{name}</div><p className="metric-value">{value}</p><p className="metric-hint">{hint}</p></article>)}</div>
  <div className="grid xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 lg:gap-5">
   <section className="dashboard-garden">
    <div className="garden-header"><div><div className="garden-title"><Leaf size={19}/> My sanctuary</div><h2>Your growing garden</h2><p>{garden.plants.length} {garden.plants.length===1?"plant":"plants"} • {garden.points} growth points</p></div><Button asChild variant="outline" size="sm" className="garden-visit"><Link href="/garden">Visit <ArrowUpRight size={16}/></Link></Button></div>
    <GardenScene garden={garden}/>
   </section>
   <section className="progress-panel panel">
    <div className="flex justify-between items-center"><h2 className="font-semibold text-xl">Today&apos;s progress</h2><div className="progress-icon"><CheckCircle2 size={20}/></div></div>
    <div className="progress-dial" style={{"--progress":percent+"%"} as React.CSSProperties}><div><p>{percent}<small>%</small></p><span>{done} of {due.length} habits</span></div></div>
    <div className="progress-quote"><Leaf size={18}/><p>{quotes[Math.floor(date.getTime()/86400000)%quotes.length]}</p></div>
   </section>
  </div>
  <div className="dashboard-habits"><HabitsClient compact habits={habits}/></div>
  <div className="grid md:grid-cols-2 gap-5">
   <section className="panel challenge-panel"><div className="flex justify-between items-center gap-2"><div className="flex items-center gap-2"><Trophy size={21} className="text-primary"/><h2 className="font-semibold text-xl">This week</h2></div><Link className="text-primary text-sm font-semibold flex gap-1 items-center" href="/challenges">All challenges <ArrowUpRight size={15}/></Link></div>{r.challenges.slice(0,2).map(c=><div key={c.id} className="mt-5"><div className="flex justify-between gap-3 text-sm font-medium"><span>{c.title}</span><span className="subtle">{c.progress}/{c.target}</span></div><div className="progress-track mt-2"><div style={{width:c.progress/c.target*100+"%"}}/></div></div>)}</section>
   <section className="level-card"><div className="relative z-10"><div className="flex items-center gap-2 text-sm font-semibold"><Zap size={18}/> Your next milestone</div><h2>Level {r.level+1}</h2><p>{r.nextLevel} XP to go. Every small win counts.</p><div className="level-track"><div style={{width:r.xp%200/2+"%"}}/></div></div><div className="level-leaves" aria-hidden="true"><i/><i/><i/><i/></div></section>
  </div>
 </div>;
}
