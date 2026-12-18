import { Sprout } from "lucide-react";
import Link from "next/link";
export function Brand({href="/"}:{href?:string}) {
 return <Link href={href} className="hb-brand inline-flex items-center gap-3 font-bold text-[22px] tracking-tight" aria-label="HabitBloom home">
  <span className="hb-brand-mark"><Sprout size={26} strokeWidth={2.1}/></span>
  <span className="leading-none">habit<span className="hb-brand-bloom">bloom<span className="hb-brand-dot">.</span></span></span>
 </Link>;
}
