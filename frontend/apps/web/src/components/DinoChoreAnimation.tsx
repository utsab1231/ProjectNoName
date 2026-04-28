import { useEffect, useState } from "react";

const chores = [
  { emoji: "🧹", label: "Sweeping" },
  { emoji: "🍽️", label: "Washing Dishes" },
  { emoji: "🛏️", label: "Making Bed" },
  { emoji: "🗑️", label: "Taking Out Trash" },
  { emoji: "👕", label: "Folding Laundry" },
  { emoji: "🧽", label: "Cleaning" },
];

export default function DinoChoreAnimation() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % chores.length);
        setIsTransitioning(false);
      }, 300);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const currentChore = chores[currentIndex];

  return (
    <div className="relative w-20 h-20 bg-white rounded-[20px] shadow-sm flex flex-col justify-center items-center overflow-hidden">
      {/* Background animation dots */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10">
        <div className="w-16 h-16 bg-[#7C3AED] rounded-full animate-pulse" />
      </div>

      {/* Dino with chore emoji */}
      <div
        className={`relative z-10 transition-all duration-300 ${
          isTransitioning
            ? "scale-75 opacity-50 rotate-12"
            : "scale-100 opacity-100 rotate-0"
        }`}
      >
        <span
          className="text-4xl block text-center animate-bounce"
          style={{ animationDuration: "2s" }}
        >
          🦖
        </span>
      </div>

      {/* Chore emoji that appears */}
      <div
        className={`absolute top-1 right-1 transition-all duration-300 ${
          isTransitioning
            ? "scale-0 opacity-0 -translate-y-2"
            : "scale-100 opacity-100 translate-y-0"
        }`}
      >
        <span className="text-sm">{currentChore.emoji}</span>
      </div>

      {/* Sparkle effect */}
      {!isTransitioning && (
        <div className="absolute top-2 left-2 animate-ping">
          <span className="text-xs">✨</span>
        </div>
      )}
    </div>
  );
}
