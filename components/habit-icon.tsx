import { Sprout,BookOpen,Dumbbell,Droplet,Heart,Sun,Target,Coffee } from "lucide-react";
const icons={sprout:Sprout,book:BookOpen,dumbbell:Dumbbell,droplet:Droplet,heart:Heart,sun:Sun,target:Target,coffee:Coffee};
export function HabitIcon({icon,size=21}:{icon:string;size?:number}){const Icon=icons[icon as keyof typeof icons]||Sprout;return <Icon size={size}/>;}
