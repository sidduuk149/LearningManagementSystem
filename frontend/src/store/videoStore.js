import { create } from 'zustand';

export const useVideoStore = create((set, get) => ({
  // Current video state
  currentVideoId: null,
  subjectId: null,
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  isCompleted: false,
  nextVideoId: null,
  prevVideoId: null,
  locked: false,
  unlockReason: null,

  // Actions
  setCurrentVideo: (videoId, subjectId) => set({
    currentVideoId: videoId,
    subjectId,
    currentTime: 0,
    isPlaying: false
  }),

  setVideoMeta: (meta) => set({
    nextVideoId: meta.next_video_id,
    prevVideoId: meta.previous_video_id,
    locked: meta.locked,
    unlockReason: meta.unlock_reason,
    duration: meta.duration_seconds || 0
  }),

  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setIsCompleted: (isCompleted) => set({ isCompleted }),

  reset: () => set({
    currentVideoId: null,
    subjectId: null,
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    isCompleted: false,
    nextVideoId: null,
    prevVideoId: null,
    locked: false,
    unlockReason: null
  })
}));
