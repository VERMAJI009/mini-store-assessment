import { motion, type Variants } from "motion/react";
import {
  categoryTransitions,
  type TransitionCategory,
} from "./transitionConfig";

type Props = {
  category: TransitionCategory;
  phase: "covering" | "covered" | "revealing";
  onCovered: () => void;
  onRevealed: () => void;
};

const ease: [number, number, number, number] = [0.76, 0, 0.24, 1];

const coverVariants: Variants = {
  hidden: { y: "110%" },
  covered: {
    y: "0%",
    transition: { duration: 0.65, ease },
  },
  revealed: {
    y: "-110%",
    transition: { delay: 0.48, duration: 0.58, ease },
  },
};

const panelOffsets = [
  { x: -36, y: -24 },
  { x: 36, y: -24 },
  { x: -36, y: 24 },
  { x: 36, y: 24 },
];

export default function TransitionOverlay({
  category,
  phase,
  onCovered,
  onRevealed,
}: Props) {
  const theme = categoryTransitions[category];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <motion.div
        initial="hidden"
        animate={phase === "revealing" ? "revealed" : "covered"}
        variants={coverVariants}
        onAnimationComplete={(animation) => {
          if (phase === "covering" && animation === "covered") onCovered();
          if (phase === "revealing" && animation === "revealed") onRevealed();
        }}
        className={`absolute inset-0 grid place-items-center ${theme.surface}`}
      >
        {theme.effect === "wave" && (
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-full h-14 w-full translate-y-px sm:h-20"
          >
            <path
              d="M0 65 Q 360 -25 720 42 T 1440 24 V 80 H 0 Z"
              fill="#D5DCCF"
            />
            <path
              d="M0 78 Q 350 15 720 55 T 1440 48 V 80 H 0 Z"
              fill="#EFEBE3"
            />
          </svg>
        )}

        <div className="px-6 text-center">
          <div className="relative mx-auto mb-5 grid h-36 w-52 place-items-center">
            {theme.effect === "paper" && (
              <>
                <div
                  className={`absolute h-28 w-36 -rotate-6 rounded-md ${theme.accent}`}
                />
                <motion.div
                  initial={{ rotateY: -105 }}
                  animate={{ rotateY: 0 }}
                  transition={{ delay: 0.38, duration: 1, ease: "easeOut" }}
                  style={{
                    transformPerspective: 650,
                    transformOrigin: "left center",
                    background:
                      "linear-gradient(90deg, #DAD5C9 0%, #F5F1E8 8%, #FAF9F6 20%)",
                  }}
                  className="relative h-28 w-36 space-y-3 rounded-r-md border border-[#DDD8CC] p-5 shadow-sm"
                ></motion.div>
              </>
            )}

            {theme.effect === "panels" && (
              <div className="grid w-44 grid-cols-2 gap-1.5 rounded-xl border border-[#ADB8A5] bg-[#D5DCCF] p-2 shadow-sm">
                {panelOffsets.map((offset, index) => (
                  <motion.div
                    key={index}
                    initial={{
                      ...offset,
                      opacity: 0,
                      rotate: index % 2 === 0 ? -5 : 5,
                    }}
                    animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                    transition={{
                      delay: 0.33 + index * 0.08,
                      duration: 0.44,
                      ease: "easeOut",
                    }}
                    className={`h-12 rounded-md ${theme.accent} ${
                      index % 2 === 0 ? "opacity-90" : "bg-[#829177]"
                    }`}
                  />
                ))}
              </div>
            )}

            {theme.effect === "wave" && (
              <div className="relative h-20 w-24">
                <div className="absolute left-full top-3 -ml-1 h-10 w-7 rounded-r-full border-4 border-l-0 border-[#A5B29B]" />

                <div className="absolute inset-0 overflow-hidden rounded-b-[30px] rounded-t-lg border-2 border-[#A5B29B] bg-[#F8F7F2]">
                  <motion.div
                    initial={{ y: "105%", rotate: -7 }}
                    animate={{ y: "0%", rotate: [-7, 4, 0] }}
                    transition={{
                      delay: 0.34,
                      duration: 0.75,
                      ease: "easeOut",
                    }}
                    className="absolute -inset-x-2 bottom-0 h-3/4 rounded-t-[45%] bg-[#A5B29B]"
                  />
                </div>
              </div>
            )}

            {theme.effect === "sculpture" && (
              <>
                <motion.div
                  initial={{ y: -18, rotate: -14 }}
                  animate={{ y: 0, rotate: -8 }}
                  transition={{ delay: 0.36, duration: 0.54, ease: "easeOut" }}
                  className={`absolute left-8 h-28 w-28 rounded-[42%_58%_61%_39%] ${theme.accent}`}
                />
                <motion.div
                  initial={{ y: -20, rotate: 9 }}
                  animate={{ y: [-20, 1, 0], rotate: [9, -2, 0] }}
                  transition={{ delay: 0.48, duration: 0.58, ease: "easeOut" }}
                  className="absolute right-6 top-8 h-24 w-24 rounded-[58%_42%_38%_62%] bg-[#E1D7C9]"
                />
              </>
            )}
          </div>

          <p className="text-2xl font-semibold tracking-tight text-[#364530]">
            {theme.title}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
