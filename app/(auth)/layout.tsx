import { Brand } from "@/components/brand";
import { PlantArt,GardenLandscape } from "@/components/plant";
import { Sparkles } from "lucide-react";
export default function AuthLayout({children}:{children:React.ReactNode}){
 return <main className="auth-screen min-h-screen grid lg:grid-cols-[1fr_1fr]">
  <div className="absolute top-7 left-7 z-10"><Brand/></div>
  <div className="flex items-center justify-center px-5 pt-24 pb-10">{children}</div>
  <div className="auth-garden hidden lg:flex flex-col items-center justify-center overflow-hidden p-12">
    <div className="auth-orbit" aria-hidden="true"/>
    <span className="auth-label"><Sparkles size={17}/> Small steps, big blooms</span>
    <h2 className="auth-heading">Everything begins<br/>with a little seed.</h2>
    <div className="garden-bed auth-landscape"><GardenLandscape/><div className="landing-plant-row"><PlantArt species="Lotus"/><PlantArt species="Sunflower"/><PlantArt species="Tulip"/></div></div>
  </div>
 </main>;
}
