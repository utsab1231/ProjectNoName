import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import cakeSvg from "@/assets/dragons/cake-i-4.svg?raw";
import cookingSvg from "@/assets/dragons/cooking-i-1.svg?raw";
import drinkingSvg from "@/assets/dragons/drinking-i-5.svg?raw";
import washingSvg from "@/assets/dragons/washing-i-3.svg?raw";
import whiskingSvg from "@/assets/dragons/whisking-i-2.svg?raw";

// SVG strings are bundled inline at build time — zero network requests
const CHORES = Object.freeze([
  { svg: cookingSvg, label: "Cooking" },
  { svg: whiskingSvg, label: "Whisking" },
  { svg: washingSvg, label: "Washing" },
  { svg: cakeSvg, label: "Baking" },
  { svg: drinkingSvg, label: "Drinking" },
]);

export default function DinoLogo() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % CHORES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const currentChore = CHORES[currentIndex];

  return (
    <div className="relative w-24 h-24">
      <motion.div
        className="relative w-full h-full bg-white rounded-[20px] shadow-lg overflow-hidden"
        whileHover={{ scale: 1.05, rotate: [0, -3, 3, 0] }}
        transition={{ duration: 0.4 }}
      >
        {/* Animated background gradient */}
        <motion.div
          className="absolute inset-0"
          animate={{
            background: [
              "linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)",
              "linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)",
              "linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%)",
            ],
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Sparkles */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-amber-400"
            style={{ top: `${20 + i * 25}%`, left: `${15 + i * 30}%` }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
          >
            ✨
          </motion.div>
        ))}

        {/* Inline SVG — no <img>, no URL, no network */}
        <div className="absolute inset-0 flex items-center justify-center p-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: currentChore.svg }}
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, rotate: 180, opacity: 0 }}
              transition={{ type: "spring", duration: 0.6 }}
            />
          </AnimatePresence>
        </div>

        {/* Label bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 bg-linear-to-r from-purple-500 to-blue-500 py-1 px-2 text-center"
          initial={{ y: 30 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.3, type: "spring" }}
        />
      </motion.div>

      {/* Floating badge */}
      <motion.div
        className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md"
        animate={{ y: [0, -8, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        🦖
      </motion.div>
    </div>
  );
}
