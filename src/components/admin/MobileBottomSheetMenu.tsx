"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import { ExternalLink, X } from "lucide-react";

export interface MobileMenuTile {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  active?: boolean;
  onSelect: () => void;
}

interface MobileBottomSheetMenuProps {
  isOpen: boolean;
  onClose: () => void;
  tiles: MobileMenuTile[];
  userName: string;
  userRoleLabel: string;
}

export default function MobileBottomSheetMenu({
  isOpen,
  onClose,
  tiles,
  userName,
  userRoleLabel,
}: MobileBottomSheetMenuProps) {
  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 450) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          {/* Subtle backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-[3px]"
          />

          {/* CRED-inspired Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 340 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            style={{
              paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)",
            }}
            className="relative z-10 w-full bg-[#0b1f3d] border-t border-white/15 rounded-t-[28px] shadow-[0_-18px_50px_rgba(0,0,0,0.65)] px-5 pt-3 touch-pan-x"
          >
            {/* Drag handle */}
            <div className="flex justify-center pb-3">
              <span className="w-11 h-1.5 rounded-full bg-white/25" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">
                  CINORS Admin
                </p>
                <p className="text-sm font-bold text-white truncate">
                  {userName}{" "}
                  <span className="text-white/45 font-medium">
                    &bull; {userRoleLabel}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="w-11 h-11 rounded-2xl bg-white/[0.06] hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/80 active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Square Tile Grid (2 cols on very narrow phones, 3 cols on standard phones) */}
            <div className="grid grid-cols-2 min-[360px]:grid-cols-3 gap-3">
              {tiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => {
                      tile.onSelect();
                      onClose();
                    }}
                    className={`relative aspect-square rounded-2xl border p-3 flex flex-col items-center justify-center gap-2.5 text-center transition-all active:scale-95 cursor-pointer ${
                      tile.active
                        ? "bg-orange-500/15 border-orange-500/60 text-white shadow-[0_8px_24px_rgba(249,115,22,0.18)]"
                        : "bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-white/80"
                    }`}
                  >
                    {typeof tile.badge === "number" && tile.badge > 0 && (
                      <span className="absolute top-2.5 right-2.5 min-w-[20px] h-5 px-1.5 rounded-full bg-orange-500 text-white text-[10px] font-black flex items-center justify-center">
                        {tile.badge}
                      </span>
                    )}
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        tile.active
                          ? "bg-orange-500 text-white"
                          : "bg-white/[0.06] text-orange-400"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold leading-tight line-clamp-2">
                      {tile.label}
                    </span>
                  </button>
                );
              })}

              {/* View Public Site Square Tile */}
              <Link
                href="/"
                onClick={onClose}
                className="aspect-square rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] p-3 flex flex-col items-center justify-center gap-2.5 text-center text-white/80 transition-all active:scale-95"
              >
                <div className="w-11 h-11 rounded-xl bg-white/[0.06] text-sky-400 flex items-center justify-center">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold leading-tight">
                  Public Site
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
