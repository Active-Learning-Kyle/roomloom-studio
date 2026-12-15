// Only the edited, owner-authorized recordings are distributed. Their length
// is measured from exact PCM frame counts, not the original private videos.
export const ENTRY_BELL_SOUND='entry-owner-bell-r28.wav'
export const BELL_SECONDS=57120/24000
export const ENTRY_DOOR_SOUNDS=Object.freeze({gate:'entry-owner-gate-r28.wav',wood:'entry-wood-soft-r30.wav'})
export const GATE_SOUND_SECONDS=26088/24000
// The extra ~0.49 seconds lets the real latch/slide finish as the iron leaf
// opens. Wood motion and the through-door camera trajectory stay unchanged.
export const GATE_OPEN_SECONDS=1.04
