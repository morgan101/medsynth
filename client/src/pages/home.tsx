import { useState, useEffect } from "react";
import { useCreateQuery, useQueryDetails } from "@/hooks/use-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { SubwayCard } from "@/components/SubwayCard";
import { SubwayStation } from "@/components/SubwayStation";
import { 
  BookOpen, 
  Users, 
  BrainCircuit, 
  Search, 
  ArrowRight,
  TrendingUp,
  Scale
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [sliderValue, setSliderValue] = useState([50]); // Default 50 (Balanced)
  const [activeQueryId, setActiveQueryId] = useState<number | null>(null);

  const createQuery = useCreateQuery();
  const { data: queryData } = useQueryDetails(activeQueryId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast({
        title: "Station Error",
        description: "Please enter a medical topic to start the journey.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await createQuery.mutateAsync({
        topic,
        sliderValue: sliderValue[0],
      });
      setActiveQueryId(result.id);
      toast({
        title: "Departure Confirmed",
        description: "Agents have been dispatched.",
      });
    } catch (error) {
      toast({
        title: "Signal Failure",
        description: "Could not start the synthesis process.",
        variant: "destructive",
      });
    }
  };

  const peerResponse = queryData?.agentResponses?.find(r => r.agentType === 'peer_review');
  const publicResponse = queryData?.agentResponses?.find(r => r.agentType === 'popular_culture');
  
  const isPeerLoading = !peerResponse && queryData?.status !== 'failed';
  const isPublicLoading = !publicResponse && queryData?.status !== 'failed';
  const isSynthesisLoading = (!queryData?.finalAnswer) && queryData?.status !== 'failed';
  const isComplete = queryData?.status === 'completed';

  return (
    <div className="min-h-screen text-white pb-20 overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white text-black p-2 rounded-md font-black text-xl tracking-tighter">
              MS
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none">MedSynthesis</h1>
              <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">Peer Review × Public Discourse</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
             <span>System Status: <span className="text-[hsl(var(--subway-green))] animate-pulse">Online</span></span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Input Section */}
        <section className="mb-20 max-w-3xl mx-auto relative z-20">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Decoration line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[hsl(var(--subway-blue))] via-white to-[hsl(var(--subway-red))]" />

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">
                  Destination / Topic
                </label>
                <div className="relative group">
                  <Input 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Benefits of Intermittent Fasting..."
                    className="h-14 pl-12 text-lg bg-black/30 border-white/20 focus:border-white transition-all rounded-xl font-medium placeholder:text-gray-600"
                    disabled={createQuery.isPending || !!activeQueryId}
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 group-focus-within:text-white transition-colors" />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-4">
                  <label className="text-sm font-bold uppercase tracking-wider text-gray-400">
                    Consensus Balance
                  </label>
                  <span className="text-sm font-mono text-[hsl(var(--subway-yellow))]">
                    {sliderValue[0] < 50 ? "Peer Weighted" : sliderValue[0] > 50 ? "Public Weighted" : "Balanced"}
                  </span>
                </div>
                
                <div className="bg-black/20 p-6 rounded-xl border border-white/5">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 px-1">
                    <span className="text-[hsl(var(--subway-blue))]">Peer Review</span>
                    <span className="text-[hsl(var(--subway-red))]">Public Culture</span>
                  </div>
                  <Slider 
                    value={sliderValue} 
                    onValueChange={setSliderValue}
                    max={100} 
                    step={1}
                    disabled={!!activeQueryId}
                    className="py-4 cursor-pointer"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-black uppercase tracking-widest bg-white text-black hover:bg-gray-200 transition-all rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={createQuery.isPending || !!activeQueryId}
              >
                {createQuery.isPending ? "Routing..." : activeQueryId ? "Synthesis In Progress" : "Start Synthesis"}
                {!activeQueryId && <ArrowRight className="ml-2 w-5 h-5" />}
              </Button>
            </form>
          </motion.div>
        </section>

        {/* Visualization Area */}
        {activeQueryId && (
          <section className="relative min-h-[800px]">
            
            {/* SVG Lines Connector Layer */}
            <div className="absolute inset-0 pointer-events-none z-0 hidden md:block">
              <svg width="100%" height="100%" className="opacity-80">
                <defs>
                  <linearGradient id="grad-blue" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor:'hsl(var(--subway-blue))', stopOpacity:0}} />
                    <stop offset="20%" style={{stopColor:'hsl(var(--subway-blue))', stopOpacity:1}} />
                    <stop offset="100%" style={{stopColor:'hsl(var(--subway-blue))', stopOpacity:1}} />
                  </linearGradient>
                  <linearGradient id="grad-red" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor:'hsl(var(--subway-red))', stopOpacity:0}} />
                    <stop offset="20%" style={{stopColor:'hsl(var(--subway-red))', stopOpacity:1}} />
                    <stop offset="100%" style={{stopColor:'hsl(var(--subway-red))', stopOpacity:1}} />
                  </linearGradient>
                  <linearGradient id="grad-merge" x1="0%" y1="0%" x2="0%" y2="100%">
                     <stop offset="0%" style={{stopColor:'hsl(var(--subway-blue))', stopOpacity:1}} />
                     <stop offset="50%" style={{stopColor:'hsl(var(--subway-yellow))', stopOpacity:1}} />
                     <stop offset="100%" style={{stopColor:'hsl(var(--subway-yellow))', stopOpacity:1}} />
                  </linearGradient>
                  <linearGradient id="grad-merge-red" x1="0%" y1="0%" x2="0%" y2="100%">
                     <stop offset="0%" style={{stopColor:'hsl(var(--subway-red))', stopOpacity:1}} />
                     <stop offset="50%" style={{stopColor:'hsl(var(--subway-yellow))', stopOpacity:1}} />
                     <stop offset="100%" style={{stopColor:'hsl(var(--subway-yellow))', stopOpacity:1}} />
                  </linearGradient>
                </defs>

                {/* Left Path (Blue) - Start top center to left box */}
                <motion.path 
                  d="M 50% 0 L 50% 50 Q 50% 100 25% 150 L 25% 200"
                  fill="none"
                  stroke="url(#grad-blue)"
                  strokeWidth="8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />
                
                {/* Right Path (Red) - Start top center to right box */}
                <motion.path 
                  d="M 50% 0 L 50% 50 Q 50% 100 75% 150 L 75% 200"
                  fill="none"
                  stroke="url(#grad-red)"
                  strokeWidth="8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />

                {/* Merge Paths (to center bottom) */}
                {peerResponse && publicResponse && (
                  <>
                    <motion.path 
                      d="M 25% 550 L 25% 600 Q 25% 650 50% 700 L 50% 750"
                      fill="none"
                      stroke="url(#grad-merge)"
                      strokeWidth="8"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                    />
                    <motion.path 
                      d="M 75% 550 L 75% 600 Q 75% 650 50% 700 L 50% 750"
                      fill="none"
                      stroke="url(#grad-merge-red)"
                      strokeWidth="8"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                    />
                  </>
                )}
              </svg>
            </div>

            {/* Content Boxes */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-20 pt-16 md:pt-48 pb-12">
              
              {/* Left Agent */}
              <div className="flex flex-col items-center">
                <SubwayStation 
                  active={true} 
                  color="hsl(var(--subway-blue))" 
                  label="Peer Review St." 
                  className="mb-4 transform -translate-y-8"
                />
                <SubwayCard 
                  title="Academic Consensus"
                  lineColor="bg-[hsl(var(--subway-blue))]"
                  icon={BookOpen}
                  content={peerResponse?.content}
                  isLoading={isPeerLoading}
                  delay={0.5}
                  className="w-full max-w-lg"
                />
              </div>

              {/* Right Agent */}
              <div className="flex flex-col items-center">
                <SubwayStation 
                  active={true} 
                  color="hsl(var(--subway-red))" 
                  label="Public Square St." 
                  className="mb-4 transform -translate-y-8"
                />
                <SubwayCard 
                  title="Public Discourse"
                  lineColor="bg-[hsl(var(--subway-red))]"
                  icon={Users}
                  content={publicResponse?.content}
                  isLoading={isPublicLoading}
                  delay={0.8}
                  className="w-full max-w-lg"
                />
              </div>
            </div>

            {/* Final Synthesis */}
            <div className="relative z-10 flex flex-col items-center pt-12 md:pt-24">
              <SubwayStation 
                active={!!peerResponse && !!publicResponse} 
                color="hsl(var(--subway-yellow))" 
                label="Synthesis Terminal" 
                className="mb-4"
              />
              <AnimatePresence>
                {(peerResponse && publicResponse) && (
                  <motion.div 
                    className="w-full max-w-3xl"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 }}
                  >
                    <SubwayCard 
                      title="Final Synthesis"
                      lineColor="bg-[hsl(var(--subway-yellow))]"
                      icon={BrainCircuit}
                      content={queryData?.finalAnswer}
                      isLoading={isSynthesisLoading}
                      className="border-white/20 shadow-[0_0_50px_rgba(252,204,10,0.1)]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              
              {isComplete && (
                 <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2 }}
                  className="mt-12"
                 >
                   <Button 
                    variant="outline" 
                    onClick={() => {
                      setActiveQueryId(null);
                      setTopic("");
                      setSliderValue([50]);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="border-white/20 hover:bg-white hover:text-black transition-colors"
                   >
                     Start New Synthesis
                   </Button>
                 </motion.div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
