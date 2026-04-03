import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import NeonBackground from "@/components/NeonBackground";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Dynamic neon background */}
      <NeonBackground />
      
      <div className="relative z-10 text-center space-y-8 px-4 animate-fade-in">
        {/* Animated DBC Logo */}
        <div className="flex justify-center">
          <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center animate-glow shadow-2xl">
            <span className="text-primary-foreground font-bold text-5xl">DBC</span>
          </div>
        </div>

        {/* Title and tagline */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-float">
            Distributed Blockchain Credits
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            A decentralized system for managing and verifying academic credits
            across universities
          </p>
        </div>

        {/* CTA Button */}
        <div className="pt-4">
          <Button
            onClick={() => navigate("/blockchain")}
            size="lg"
            className="text-lg px-8 py-6 group hover:glow-cyan transition-all duration-300"
          >
            Enter Dashboard
            <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 max-w-4xl mx-auto">
          {[
            {
              title: "Decentralized",
              description: "No single point of failure",
            },
            {
              title: "Transparent",
              description: "All transactions visible",
            },
            {
              title: "Secure",
              description: "Cryptographically protected",
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <h3 className="text-lg font-semibold mb-2 text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
