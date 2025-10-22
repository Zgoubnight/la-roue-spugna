import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';
type GiftWheelProps = {
  isSpinning: boolean;
  names: string[];
};
export function GiftWheel({ isSpinning, names }: GiftWheelProps) {
  const segmentAngle = 360 / names.length;
  return (
    <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full flex items-center justify-center select-none">
      {/* Pointer */}
      <div className="absolute -top-4 z-10 text-festive-red drop-shadow-lg">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 22h20L12 2z" transform="rotate(180 12 12)" />
        </svg>
      </div>
      {/* Wheel */}
      <motion.div
        className="w-full h-full rounded-full border-8 border-festive-gold shadow-xl bg-festive-light relative overflow-hidden"
        animate={{ rotate: isSpinning ? 360 * 5 : 0 }}
        transition={{
          duration: 4,
          ease: 'easeOut',
        }}
      >
        {names.map((name, index) => {
          const rotation = index * segmentAngle;
          return (
            <div
              key={`${name}-${index}`}
              className="absolute w-1/2 h-1/2 top-0 left-0 origin-bottom-right"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <div
                className={`w-full h-full flex items-center justify-center ${
                  index % 2 === 0 ? 'bg-festive-red/20' : 'bg-festive-green/20'
                }`}
                style={{
                  clipPath: 'polygon(100% 0, 0 0, 50% 100%)',
                }}
              >
                <span
                  className="text-sm font-bold text-festive-green absolute"
                  style={{
                    transform: `translateY(-50px) rotate(${segmentAngle / 2}deg) md:translateY(-60px)`,
                    transformOrigin: 'center center',
                  }}
                >
                  {name}
                </span>
              </div>
            </div>
          );
        })}
      </motion.div>
      {/* Center Circle */}
      <div className="absolute w-16 h-16 md:w-20 md:h-20 bg-festive-gold rounded-full border-4 border-white flex items-center justify-center shadow-inner">
        <Gift className="w-8 h-8 md:w-10 md:h-10 text-festive-red" />
      </div>
    </div>
  );
}