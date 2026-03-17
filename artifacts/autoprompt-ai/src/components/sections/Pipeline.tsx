import { motion } from "framer-motion";
import { FileText, Table, Wand2, Brain, FileDown, Send } from "lucide-react";

const nodes = [
  { id: 1, label: "Trigger", icon: <FileText size={24} />, desc: "Client fills Google Form", color: "text-green-400" },
  { id: 2, label: "Database", icon: <Table size={24} />, desc: "Data saved to Sheets", color: "text-emerald-400" },
  { id: 3, label: "Automate", icon: <Wand2 size={24} />, desc: "Make.com catches event", color: "text-purple-400" },
  { id: 4, label: "AI Process", icon: <Brain size={24} />, desc: "Claude analyzes input", color: "text-orange-400" },
  { id: 5, label: "Document", icon: <FileDown size={24} />, desc: "PDF Quote generated", color: "text-red-400" },
  { id: 6, label: "Delivery", icon: <Send size={24} />, desc: "Sent via Email/WhatsApp", color: "text-cyan-400" }
];

export function Pipeline() {
  return (
    <section id="how-it-works" className="py-24 relative bg-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-display font-bold text-white mb-4"
          >
            How Our <span className="text-gradient">Systems Work</span>
          </motion.h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A visualization of a standard AI automation pipeline. Data flows seamlessly from user input to final delivery, enhanced by AI reasoning along the way.
          </p>
        </div>

        <div className="relative py-12">
          {/* Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-10 right-10 h-1 bg-white/5 -translate-y-1/2 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent w-1/3"
              animate={{ x: ["-100%", "300%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </div>

          <div className="flex flex-col lg:flex-row justify-between items-center gap-8 lg:gap-4 relative z-10">
            {nodes.map((node, index) => (
              <motion.div 
                key={node.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="group relative flex flex-col items-center"
              >
                {/* Connector Line (Mobile) */}
                {index !== nodes.length - 1 && (
                  <div className="lg:hidden absolute top-full left-1/2 w-[2px] h-8 bg-white/10 -translate-x-1/2"></div>
                )}

                <div className="relative glass-panel w-20 h-20 rounded-2xl flex items-center justify-center border-white/10 hover:border-cyan-400/50 hover:shadow-[0_0_30px_-5px_rgba(0,229,255,0.4)] transition-all duration-300 hover:-translate-y-2 cursor-default bg-background z-10">
                  <div className={`${node.color}`}>
                    {node.icon}
                  </div>
                </div>
                
                <div className="mt-4 text-center">
                  <h4 className="font-display font-semibold text-white">{node.label}</h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[120px]">{node.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
