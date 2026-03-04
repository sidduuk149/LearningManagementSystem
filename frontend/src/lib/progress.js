import apiClient from './apiClient';

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export const progressApi = {
  async getVideoProgress(videoId) {
    const response = await apiClient.get(`/api/progress/videos/${videoId}`);
    return response.data;
  },

  async updateVideoProgress(videoId, lastPositionSeconds, isCompleted = false) {
    const response = await apiClient.post(`/api/progress/videos/${videoId}`, {
      last_position_seconds: Math.floor(lastPositionSeconds),
      is_completed: isCompleted
    });
    return response.data;
  },

  async getSubjectProgress(subjectId) {
    const response = await apiClient.get(`/api/progress/subjects/${subjectId}`);
    return response.data;
  }
};

// Debounced progress update (5 seconds)
export const debouncedUpdateProgress = debounce(
  (videoId, position, isCompleted) => {
    progressApi.updateVideoProgress(videoId, position, isCompleted)
      .catch(error => console.error('Failed to update progress:', error));
  },
  5000
);
