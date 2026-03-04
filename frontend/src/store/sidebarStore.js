import { create } from 'zustand';

export const useSidebarStore = create((set, get) => ({
  tree: null,
  loading: false,
  error: null,

  setTree: (tree) => set({ tree, loading: false, error: null }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),

  markVideoCompleted: (videoId) => {
    const { tree } = get();
    if (!tree) return;

    const newTree = {
      ...tree,
      sections: tree.sections.map(section => ({
        ...section,
        videos: section.videos.map(video => {
          if (video.id === videoId) {
            return { ...video, is_completed: true, locked: false };
          }
          // Unlock next video if this one is completed
          const videoIndex = section.videos.findIndex(v => v.id === videoId);
          const currentIndex = section.videos.findIndex(v => v.id === video.id);
          if (videoIndex !== -1 && currentIndex === videoIndex + 1) {
            return { ...video, locked: false };
          }
          return video;
        })
      }))
    };

    set({ tree: newTree });
  },

  reset: () => set({ tree: null, loading: false, error: null })
}));
