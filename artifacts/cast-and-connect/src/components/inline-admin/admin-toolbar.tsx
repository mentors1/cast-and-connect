import { useState } from "react";
import { useAdmin } from "./admin-context";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, LogOut, Eye, Settings, X } from "lucide-react";

interface AdminToolbarProps {
  onLoginClick: () => void;
}

export function AdminToolbar({ onLoginClick }: AdminToolbarProps) {
  const { isAdmin, isLoading, logout } = useAdmin();
  const [expanded, setExpanded] = useState(false);

  if (isLoading) return null;

  if (!isAdmin) {
    return (
      <button
        onClick={onLoginClick}
        className="fixed bottom-6 right-6 z-50 bg-[#0d2b45]/80 hover:bg-[#0d2b45] text-white/60 hover:text-white rounded-full p-3 shadow-lg backdrop-blur-sm transition-all"
        title="Admin Login"
      >
        <Lock className="w-4 h-4" />
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
      >
        {expanded ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#0d2b45] text-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4 border border-white/10"
          >
            <div className="flex items-center gap-2 pr-4 border-r border-white/20">
              <Settings className="w-4 h-4 text-primary animate-spin-slow" />
              <span className="text-sm font-medium">Admin Mode</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/70">
              <Eye className="w-4 h-4" />
              <span>Click any text or image to edit</span>
            </div>
            <a
              href="/admin"
              className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Dashboard
            </a>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 font-medium transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
            <button
              onClick={() => setExpanded(false)}
              className="text-white/40 hover:text-white transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ) : (
          <button
            onClick={() => setExpanded(true)}
            className="bg-primary hover:bg-primary/90 text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <Settings className="w-4 h-4" />
            Admin Mode Active
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
