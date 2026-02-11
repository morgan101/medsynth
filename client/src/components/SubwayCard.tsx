import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface SubwayCardProps {
  title: string;
  lineColor: string; // e.g., "bg-[hsl(var(--subway-blue))]"
  icon: LucideIcon;
  content?: string | null;
  isLoading?: boolean;
  className?: string;
  delay?: number;
}

export function SubwayCard({ 
  title, 
  lineColor, 
  icon: Icon, 
  content, 
  isLoading = false,
  className,
  delay = 0
}: SubwayCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={cn(
        "relative flex flex-col bg-card rounded-xl overflow-hidden shadow-2xl border-2 border-border/50 backdrop-blur-sm h-full min-h-[300px]",
        className
      )}
    >
      {/* Subway Line Header */}
      <div className={cn("h-3 w-full", lineColor)} />
      
      <div className="p-6 flex flex-col h-full">
        <div className="flex items-center gap-3 mb-6">
          <div className={cn("p-2 rounded-lg text-white shadow-lg", lineColor)}>
            <Icon size={24} strokeWidth={2.5} />
          </div>
          <h3 className="text-xl font-black uppercase tracking-tight text-foreground">
            {title}
          </h3>
        </div>

        <div className="flex-grow relative">
          {isLoading && !content ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 text-muted-foreground">
              <div className="flex space-x-2">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0 }}
                  className={cn("w-3 h-3 rounded-full", lineColor)} 
                />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0.2 }}
                  className={cn("w-3 h-3 rounded-full", lineColor)} 
                />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", delay: 0.4 }}
                  className={cn("w-3 h-3 rounded-full", lineColor)} 
                />
              </div>
              <p className="text-sm font-medium tracking-wide uppercase opacity-70">Processing Station...</p>
            </div>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <div className="leading-relaxed text-gray-300">
                {content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {content}
                  </ReactMarkdown>
                ) : (
                  "Waiting for signal..."
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer deco */}
      <div className="h-1 bg-border/30 w-full" />
    </motion.div>
  );
}
