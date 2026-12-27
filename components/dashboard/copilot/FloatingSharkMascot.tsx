"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getSharkPoseMeta, type SharkPose } from "./shark-mascot-types";
import { SharkMascotSvg } from "./SharkMascotSvg";
import type { SharkMascotGsapHandle } from "./useSharkMascotGsap";

export interface FloatingSharkMascotProps {
  /** Opens the dashboard Chatbot tab directly on click */
  onOpenChatbot: () => void;
  /** Hide floating mascot while the Chatbot tab is already active */
  hidden?: boolean;
  /** True while an AI ingestion analysis job is actively running */
  isAnalyzing?: boolean;
  /** True when dashboard has active verification warnings */
  hasWarnings?: boolean;
}

const FLOAT_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Clean floating Hammerhead Shark companion mounted inside `/dashboard`.
 * Hover triggers a fluid 2-joint fin wave; clicking opens the Jovix AI Chatbot tab directly.
 * Automatically hides while the user is already inside the Chatbot tab.
 */
export function FloatingSharkMascot({
  onOpenChatbot,
  hidden = false,
  isAnalyzing = false,
  hasWarnings = false,
}: FloatingSharkMascotProps) {
  const floatingMascotRef = useRef<SharkMascotGsapHandle | null>(null);

  const activePose: SharkPose = isAnalyzing
    ? "thinking"
    : hasWarnings
      ? "caution"
      : "idle";
  const activeMeta = getSharkPoseMeta(activePose);

  const handleOpenChat = () => {
    floatingMascotRef.current?.triggerSpin();
    onOpenChatbot();
  };

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          key="floating-shark-dock"
          initial={{ opacity: 0, scale: 0.88, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.86, y: 12 }}
          transition={{ duration: 0.28, ease: FLOAT_EASE }}
          className="jv-shark-dock"
          aria-label="Jovix AI Chatbot Shortcut"
        >
          <button
            type="button"
            onClick={handleOpenChat}
            onPointerEnter={() => floatingMascotRef.current?.triggerGreet()}
            aria-label={`Open Jovix AI Chatbot (${activeMeta.label})`}
            className="jv-shark-fab"
          >
            <SharkMascotSvg
              ref={floatingMascotRef}
              pose={activePose}
              variant="full"
              trackCursor
              className="jv-shark-fab-svg"
            />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
