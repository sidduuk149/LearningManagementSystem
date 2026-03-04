const progressRepository = require('./progress.repository');
const videoRepository = require('../videos/video.repository');

class ProgressService {
  async getVideoProgress(userId, videoId) {
    const progress = await progressRepository.findByUserAndVideo(userId, videoId);
    
    if (!progress) {
      return {
        last_position_seconds: 0,
        is_completed: false
      };
    }
    
    return {
      last_position_seconds: progress.last_position_seconds,
      is_completed: progress.is_completed
    };
  }
  
  async updateVideoProgress(userId, videoId, lastPositionSeconds, isCompleted) {
    // Get video duration for capping
    const video = await videoRepository.findById(videoId);
    if (!video) {
      const error = new Error('Video not found');
      error.statusCode = 404;
      throw error;
    }
    
    const result = await progressRepository.upsertProgress(
      userId,
      videoId,
      lastPositionSeconds,
      isCompleted,
      video.duration_seconds
    );
    
    return {
      last_position_seconds: result.last_position_seconds,
      is_completed: result.is_completed
    };
  }
  
  async getSubjectProgress(userId, subjectId) {
    return progressRepository.getSubjectProgress(userId, subjectId);
  }
}

module.exports = new ProgressService();
