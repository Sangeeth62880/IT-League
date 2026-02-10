// Sound Manager for IT Super League
// Recommended free sound sources:
// - freesound.org
// - mixkit.co
// - pixabay.com/sound-effects

import { Howl, Howler } from "howler";

// Sound definitions
const sounds = {
    cardFlip: new Howl({ src: ["/sounds/card-flip.mp3"], volume: 0.6 }),
    reveal: new Howl({ src: ["/sounds/reveal-whoosh.mp3"], volume: 0.7 }),
    buildup: new Howl({ src: ["/sounds/buildup.mp3"], volume: 0.5 }),
    sold: new Howl({ src: ["/sounds/sold-stamp.mp3"], volume: 0.8 }),
    crowdCheer: new Howl({ src: ["/sounds/crowd-cheer.mp3"], volume: 0.5 }),
    unsold: new Howl({ src: ["/sounds/unsold-crack.mp3"], volume: 0.6 }),
    ambientCrowd: new Howl({ src: ["/sounds/ambient-crowd.mp3"], volume: 0.1, loop: true }),
};

export type SoundName = keyof typeof sounds;

let isMuted = false;

export const SoundManager = {
    play: (soundName: SoundName) => {
        if (isMuted) return;
        const sound = sounds[soundName];
        if (sound) {
            // Stop and replay if already playing (except loops)
            if (sound.playing() && !sound.loop()) {
                sound.stop();
            }
            sound.play();
        }
    },

    stop: (soundName: SoundName) => {
        const sound = sounds[soundName];
        if (sound) {
            sound.stop();
        }
    },

    stopAll: () => {
        Object.values(sounds).forEach((sound) => sound.stop());
    },

    setMuted: (muted: boolean) => {
        isMuted = muted;
        Howler.mute(muted);
    },

    isMuted: () => isMuted,
};

export default SoundManager;
