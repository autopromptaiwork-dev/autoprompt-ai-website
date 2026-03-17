import { motion } from "framer-motion";
import { Cpu, MessageSquare, Workflow } from "lucide-react";

const services = [
  {
    title: "AI Automation Systems",
    description: "End-to-end operational automation. We connect your existing tools and augment them with AI to handle repetitive back-office tasks silently in the background.",
    icon: <Cpu className="w-8 h-8 text-cyan-400" />,
    gradient: "from-cyan-500/20 to-transparent"
  },
  {
    title: "Intelligent AI Chatbots",
    description: "Custom-trained AI agents that handle customer support, qualify leads, and close sales 24/7 without human intervention, acting as your tireless team members.",
    icon: <MessageSquare className="w-8 h-8 text-blue-400" />,
    gradient: "from-blue-500/20 to-transparent"
  },
  {
    title: "Smart Digital Workflows",
    description: "Streamlined processes for document generation, data entry, and CRM management. Eliminate manual data transfer and reduce human error to zero.",
    icon: <Workflow className="w-8 h-8 text-indigo-400" />,
    gradient: "from-indigo-500/20 to-transparent"
  }
];

export function Services() {
  return (
    <section id="services" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-display font-bold text-white mb-4"
          >
            Core <span className="text-gradient">Capabilities</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg"
          >
            We don't just provide consulting. We architect, build, and deploy production-ready AI systems tailored to your specific operational bottlenecks.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="group relative glass-panel rounded-2xl p-8 hover:-translate-y-2 transition-all duration-300 hover:shadow-[0_0_40px_-10px_rgba(0,229,255,0.15)] hover:border-cyan-500/30 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl ${service.gradient} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-display font-semibold text-white mb-3">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
