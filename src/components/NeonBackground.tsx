export default function NeonBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
      {/* Animated neon streaks */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute h-px animate-streak"
            style={{
              top: `${Math.random() * 100}%`,
              left: `-20%`,
              width: `${30 + Math.random() * 40}%`,
              background: `linear-gradient(90deg, transparent, ${
                i % 3 === 0
                  ? "hsl(var(--neon-cyan))"
                  : i % 3 === 1
                  ? "hsl(var(--neon-magenta))"
                  : "hsl(var(--neon-blue))"
              }, transparent)`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${8 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      {/* Vertical flowing lines */}
      <div className="absolute inset-0">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute w-px animate-vertical-flow"
            style={{
              left: `${10 + i * 20}%`,
              top: `-20%`,
              height: `${30 + Math.random() * 40}%`,
              background: `linear-gradient(180deg, transparent, ${
                i % 2 === 0
                  ? "hsl(var(--neon-cyan))"
                  : "hsl(var(--neon-magenta))"
              }, transparent)`,
              animationDelay: `${i * 2}s`,
              animationDuration: `${10 + Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Floating orbs */}
      <div className="absolute inset-0">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute w-32 h-32 rounded-full blur-3xl animate-float-slow"
            style={{
              top: `${20 + i * 25}%`,
              left: `${10 + i * 30}%`,
              background: `radial-gradient(circle, ${
                i % 2 === 0
                  ? "hsl(var(--neon-cyan) / 0.3)"
                  : "hsl(var(--neon-magenta) / 0.3)"
              }, transparent)`,
              animationDelay: `${i * 3}s`,
              animationDuration: `${15 + i * 5}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
