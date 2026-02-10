"use client";

import { useState, useEffect, useCallback } from "react";
import SoundManager, { SoundName } from "./sounds";

const MUTE_STORAGE_KEY = "fifa-auction-muted";

export function useSound() {
    const [isMuted, setIsMuted] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem(MUTE_STORAGE_KEY);
        if (stored !== null) {
            const muted = stored === "true";
            setIsMuted(muted);
            SoundManager.setMuted(muted);
        }
    }, []);

    const play = useCallback((soundName: SoundName) => {
        SoundManager.play(soundName);
    }, []);

    const stop = useCallback((soundName: SoundName) => {
        SoundManager.stop(soundName);
    }, []);

    const stopAll = useCallback(() => {
        SoundManager.stopAll();
    }, []);

    const toggleMute = useCallback(() => {
        const newMuted = !isMuted;
        setIsMuted(newMuted);
        SoundManager.setMuted(newMuted);
        localStorage.setItem(MUTE_STORAGE_KEY, String(newMuted));
    }, [isMuted]);

    return {
        play,
        stop,
        stopAll,
        isMuted,
        toggleMute,
    };
}

export default useSound;
