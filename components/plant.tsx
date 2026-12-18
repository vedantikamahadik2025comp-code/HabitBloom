import { cn } from "@/lib/utils";

/** Original, CSS-rendered botanical artwork. Growth stage is always data-driven. */
export function PlantArt({species="Sunflower",stage=5,small=false}:{species?:string;stage?:number;small?:boolean}) {
 const type=species.toLowerCase().replace(/[^a-z]/g,"");
 const petals=type==="cherryblossom"?5:type==="daisy"?12:type==="sunflower"?12:8;
 const growth=[.24,.39,.60,.76,.90,1][Math.max(0,Math.min(5,stage))];
 return <div role="img" aria-label={species+" at growth stage "+(stage+1)} className={cn("plant-art",small&&"plant-small",`plant-${type}`,`growth-stage-${stage}`)} style={{"--growth":growth} as React.CSSProperties}>
    <div className="plant-soil"><i/><i/><i/></div>
    {stage===0?<div className="plant-seed"><i/></div>:<div className="plant-growth">
      <div className="plant-stem"/><div className="plant-leaf leaf-left"/>
      {stage>=2&&<div className="plant-leaf leaf-right"/>}
      {stage>=3&&<><div className="plant-leaf leaf-top"/><div className="plant-leaf leaf-extra"/></>}
      {stage>=4&&<div className="plant-flower">
        {type==="tulip"?<><span className="tulip-petal tulip-left"/><span className="tulip-petal tulip-right"/><span className="tulip-petal tulip-middle"/></>:
        <>{Array.from({length:petals},(_,i)=><span key={i} className="plant-petal" style={{transform:`rotate(${i*360/petals}deg) translateY(var(--petal-distance, -24px))`}}/>)}
        {(type==="rose"||type==="lotus")&&Array.from({length:5},(_,i)=><span key={i} className="plant-petal plant-petal-inner" style={{transform:`rotate(${i*72+36}deg) translateY(-13px)`}}/>)}
        <div className="plant-center"/></>}
      </div>}
      {stage===3&&<div className="plant-bud"/>}
    </div>}
 </div>;
}

/** Landscaped scenery is decorative; foreground plants reflect actual habit progress. */
export function GardenLandscape(){
 return <div className="garden-landscape" aria-hidden="true">
   <div className="garden-sun"/>
   <span className="garden-cloud cloud-one"/><span className="garden-cloud cloud-two"/>
   <div className="garden-hill hill-far"/><div className="garden-hill hill-near"/>
   <div className="garden-tree tree-one"><span/><span/><span/><i/></div>
   <div className="garden-tree tree-two"><span/><span/><span/><i/></div>
   <div className="garden-tree tree-three"><span/><span/><span/><i/></div>
   <div className="garden-path"/>
   <div className="garden-fence">{Array.from({length:9},(_,i)=><span key={i}/>)}</div>
   <div className="meadow-flowers">{Array.from({length:16},(_,i)=><i key={i} style={{left:`${(i*17+5)%97}%`,bottom:`${(i*11)%32}%`,transform:`scale(${.6+(i%4)*.18})`}}/>)}</div>
 </div>;
}
