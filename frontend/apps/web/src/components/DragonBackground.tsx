import { motion } from "framer-motion";
import { useMemo } from "react";

import cakeImg from "@/assets/dragons/cake-i-4.svg";
import cookingImg from "@/assets/dragons/cooking-i-1.svg";
import drinkingImg from "@/assets/dragons/drinking-i-5.svg";
import washingImg from "@/assets/dragons/washing-i-3.svg";
import whiskingImg from "@/assets/dragons/whisking-i-2.svg";

type DragonBackgroundProps = {
  className?: string;
  startColor?: string;
  endColor?: string;
  accentColor?: string;
  dragonCount?: number;
  imageOpacity?: number;
};

const dragonImages = [
  cookingImg,
  whiskingImg,
  washingImg,
  cakeImg,
  drinkingImg,
];

function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function DragonBackground({
  className = "",
  startColor = "#7C3AED",
  endColor = "#2563EB",
  accentColor = "#e8dfd1",
  dragonCount = 14,
  imageOpacity = 0.2,
}: DragonBackgroundProps) {
  const dragons = useMemo(
    () =>
      Array.from({ length: dragonCount }, (_, index) => ({
        id: index,
        image: dragonImages[index % dragonImages.length],
        top: randomBetween(4, 92),
        left: randomBetween(4, 92),
        size: randomBetween(52, 104),
        rotate: randomBetween(-24, 24),
        opacity: randomBetween(imageOpacity * 0.65, imageOpacity),
        duration: randomBetween(6, 12),
        delay: randomBetween(0, 3),
      })),
    [dragonCount, imageOpacity],
  );

  const glows = useMemo(
    () => [
      { top: "10%", left: "14%", size: "20rem", opacity: 0.34 },
      { top: "70%", left: "78%", size: "18rem", opacity: 0.18 },
      { top: "55%", left: "22%", size: "14rem", opacity: 0.14 },
    ],
    [],
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at top left, color-mix(in srgb, ${accentColor} 22%, transparent), transparent 35%), linear-gradient(135deg, ${startColor}, ${endColor})`,
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-size-[26px_26px] opacity-30" />

      {glows.map((glow, index) => (
        <motion.div
          key={index}
          className="absolute rounded-full blur-3xl"
          style={{
            top: glow.top,
            left: glow.left,
            width: glow.size,
            height: glow.size,
            background: accentColor,
            opacity: glow.opacity,
          }}
          animate={{
            scale: [1, 1.08, 1],
            opacity: [glow.opacity, glow.opacity * 1.15, glow.opacity],
          }}
          transition={{
            duration: 8 + index * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {dragons.map((dragon) => (
        <motion.img
          key={dragon.id}
          src={dragon.image}
          alt=""
          className="absolute select-none"
          style={{
            top: `${dragon.top}%`,
            left: `${dragon.left}%`,
            width: dragon.size,
            opacity: dragon.opacity,
            rotate: `${dragon.rotate}deg`,
            filter: "drop-shadow(0 10px 20px rgba(15, 23, 42, 0.14))",
          }}
          animate={{
            y: [0, -10, 0],
            x: [0, 6, 0],
            rotate: [dragon.rotate, dragon.rotate + 4, dragon.rotate],
          }}
          transition={{
            duration: dragon.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: dragon.delay,
          }}
        />
      ))}

      <div className="absolute inset-0 bg-black/10" />
    </div>
  );
}
