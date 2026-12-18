import Link from "next/link";
import {ArrowUpRight,ArrowRight,CalendarCheck,Sprout,Droplets,BookOpen,Check,Flame,Sun,Leaf} from "lucide-react";
import {Brand} from "@/components/brand";
import {Button} from "@/components/ui/button";
import {PlantArt,GardenLandscape} from "@/components/plant";
export default function Landing(){
 return <main className="hb-landing">
   <header className="landing-nav"><Brand/><div className="flex items-center gap-3"><Link href="/login" className="font-semibold text-sm px-3 py-2">Sign in</Link><Button asChild size="sm" className="hidden sm:inline-flex"><Link href="/register">Get started <ArrowUpRight size={16}/></Link></Button></div></header>
   <section className="landing-hero">
     <div className="landing-copy">
      <div className="landing-eyebrow"><span><Leaf size={16}/></span> A kinder way to build habits</div>
      <h1 className="landing-title">Grow into<br className="hidden sm:inline"/> <em>your best self.</em></h1>
      <p className="landing-description">Plant a habit. Show up for yourself. Watch your little wins bloom into a garden that tells your story.</p>
      <div className="flex flex-wrap items-center gap-4 mt-8"><Button asChild className="landing-cta"><Link href="/register">Start your garden <ArrowRight size={19}/></Link></Button><Link href="/login" className="inline-flex gap-2 items-center text-sm font-semibold text-primary">I have an account <ArrowUpRight size={15}/></Link></div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs subtle mt-8"><span className="flex items-center gap-1.5"><Check size={15} className="text-primary"/> Free to set up</span><span className="flex items-center gap-1.5"><Check size={15} className="text-primary"/> Your progress is private</span></div>
     </div>
     <div className="landing-illustration">
      <div className="landing-garden-frame">
       <div className="garden-bed landing-garden"><GardenLandscape/>
         <div className="landing-plant-row">
         {["Lotus","Sunflower","Tulip","Daisy"].map((plant,i)=><div key={plant} className={"landing-plant plant-position-"+i}><PlantArt species={plant} stage={i===3?3:5}/></div>)}
         </div>
       </div>
       <div className="landing-floating landing-streak"><span className="float-icon warm"><Flame size={22}/></span><div><strong>Build your streak</strong><p>Small wins, every day.</p></div></div>
       <div className="landing-floating landing-water"><span className="float-icon water"><Droplets size={22}/></span><div><strong>Water &amp; flourish</strong><p>Earn drops as you grow.</p></div></div>
       <div className="landing-float-sun"><Sun size={18}/></div>
      </div>
     </div>
   </section>
   <section className="landing-feature-grid">
    {[{icon:CalendarCheck,title:"Build routines",copy:"Choose the habits that matter and check in on your own terms.",tone:"green"},{icon:Sprout,title:"Watch your garden bloom",copy:"Every completed habit nurtures a real plant in your virtual garden.",tone:"gold"},{icon:BookOpen,title:"Reflect and reset",copy:"Make space for focused work, daily reflections, and a calmer rhythm.",tone:"rose"}].map(({icon:Icon,title,copy,tone})=><article className="landing-feature" key={title}><div className={"feature-icon "+tone}><Icon size={26} strokeWidth={1.8}/></div><h2>{title}</h2><p>{copy}</p></article>)}
   </section>
   <footer className="landing-footer"><Brand/><p>Give yourself time to grow.</p><Link href="/login" className="text-sm font-semibold">Sign in <ArrowUpRight size={14} className="inline"/></Link></footer>
 </main>;
}
