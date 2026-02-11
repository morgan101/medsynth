import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SubwayStationProps {
  active: boolean;
  color: string;
  label: string;
  className?: string;
}

export function SubwayStation({ active, color, label, className }: SubwayStationProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <motion.div
        initial={false}
        animate={{
          scale: active ? 1.2 : 1,
          boxShadow: active 
            ? `0 0 20px 5px ${color}` 
            : "none"
        }}
        className={cn(
          "w-6 h-6 rounded-full border-4 border-white bg-black z-10 transition-colors duration-300",
          active ? "" : "opacity-50"
        )}
        style={{ borderColor: active ? "white" : "#444" }}
      >
        {active && (
           <div className="w-full h-full rounded-full" style={{ backgroundColor: color }} />
        )}
      </motion.div>
      <span className={cn(
        "text-xs font-bold uppercase tracking-widest transition-opacity duration-300",
        active ? "text-white opacity-100" : "text-gray-500 opacity-50"
      )}>
        {label}
      </span>
    </div>
  );
}
