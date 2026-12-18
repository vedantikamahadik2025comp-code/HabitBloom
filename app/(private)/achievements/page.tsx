import {requireUser} from "@/lib/auth";
import {rewardsData} from "@/lib/rewards";
import {localDate} from "@/lib/dates";
import {Lock,Trophy,Sprout,Flower2,Leaf,Crown,Stars,Award} from "lucide-react";
const icons={seedling:Sprout,bloom:Flower2,master:Award,legend:Crown,first:Sprout,ten:Leaf,hundred:Stars};
export default async function Page(){
 const user=await requireUser(),r=await rewardsData(user.id,localDate(user.preferences?.timezone)),unlocked=r.achievements.filter(a=>a.unlockedAt).length;
 return <div className="space-y-6"><div><h1 className="page-title">Achievements</h1><p className="subtle mt-1">Celebrate how far you have come.</p></div>
 <section className="achievement-hero"><div className="achievement-trophy"><Trophy size={48} strokeWidth={1.65}/></div><div className="relative"><p className="text-sm text-[#d8e6c7]">Your collection</p><h2>{unlocked} of {r.achievements.length} unlocked</h2><p className="text-[#d8e6c7] text-sm mt-2">Level {r.level} · {r.xp} XP</p></div><div className="achievement-hero-orb" aria-hidden="true"/></section>
 <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{r.achievements.map((a,i)=>{const Icon=icons[a.id as keyof typeof icons]||Award;return <article key={a.id} className={"panel achievement-card "+(a.unlockedAt?"earned":"locked")}><div className="achievement-top"><div className={"achievement-medallion medallion-"+i}><div><Icon size={35} strokeWidth={1.7}/></div></div>{!a.unlockedAt&&<span className="achievement-lock"><Lock size={16}/></span>}{a.unlockedAt&&<span className="achievement-unlock"><Award size={15}/> Unlocked</span>}</div><h3 className="text-lg font-semibold mt-4">{a.title}</h3><p className="text-sm subtle mt-1">{a.description}</p><div className="progress-track mt-4"><div style={{width:a.progress/a.threshold*100+"%"}}/></div><div className="flex justify-between text-xs subtle mt-2"><span>{a.progress}/{a.threshold}</span><span>{a.unlockedAt?a.unlockedAt.slice(0,10):"Locked"}</span></div></article>})}</div></div>;
}
