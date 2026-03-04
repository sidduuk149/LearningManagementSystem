import apiClient from './apiClient';

export const videosApi = {
  async getVideo(videoId) {
    const response = await apiClient.get(`/api/videos/${videoId}`);
    return response.data;
  }
};

// Extract YouTube video ID from various URL formats
export function extractYouTubeId(url) {
  if (!url) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  
  return null;
}
