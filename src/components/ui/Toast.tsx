"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { useToastStore, ToastType } from "@/store/toastStore";

const typeStyles: Record<ToastType, { color: string; Icon: typeof CheckCircle }> = {
    success: { color: "#22c55e", Icon: CheckCircle },
    error: { color: "#ef4444", Icon: AlertCircle },
    info: { color: "#3b82f6", Icon: Info },
    warning: { color: "#eab308", Icon: AlertTriangle },
};

export function ToastContainer() {
    const { toasts, removeToast } = useToastStore();

    return (
        <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-[380px]">
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => {
                    const { color, Icon } = typeStyles[toast.type];
                    return (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 100 }}
                            transition={{ duration: 0.3 }}
                            className="relative rounded-lg overflow-hidden"
                            style={{
                                background: "rgba(15, 19, 40, 0.95)",
                                backdropFilter: "blur(8px)",
                                borderLeft: `4px solid ${color}`,
                                boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
                            }}
                        >
                            <div className="flex items-start gap-3 p-4 pr-10">
                                <Icon size={20} style={{ color, flexShrink: 0, marginTop: 2 }} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium text-sm">{toast.title}</p>
                                    {toast.message && (
                                        <p className="text-text-secondary text-xs mt-1">{toast.message}</p>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => removeToast(toast.id)}
                                className="absolute top-3 right-3 text-text-secondary hover:text-white transition-colors"
                                aria-label="Close toast"
                            >
                                <X size={16} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}

export default ToastContainer;
