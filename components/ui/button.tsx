import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-sm transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",{
 variants:{variant:{default:"bg-primary text-white shadow-sm hover:brightness-95 hover:-translate-y-px",outline:"border border-border bg-card hover:bg-muted hover:border-primary/35",ghost:"hover:bg-muted",destructive:"bg-red-600 text-white hover:bg-red-700"},size:{default:"h-11 px-5",sm:"h-9 px-3",icon:"h-10 w-10"}},
 defaultVariants:{variant:"default",size:"default"}
});
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }
export const Button = React.forwardRef<HTMLButtonElement,ButtonProps>(({className,variant,size,asChild=false,...props},ref)=>{
 const Comp=asChild?Slot:"button"; return <Comp className={cn(buttonVariants({variant,size,className}))} ref={ref} {...props}/>;
});
Button.displayName="Button";
