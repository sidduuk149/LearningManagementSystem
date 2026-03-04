const videoRepository = require('./video.repository');
const subjectRepository = require('../subjects/subject.repository');
const progressRepository = require('../progress/progress.repository');
const { buildGlobalOrder, getPreviousVideo, getNextVideo, getVideoLockStatus } = require('../../utils/ordering');

class VideoService {
  async getVideoWithNavigation(videoId, userId) {
    const video = await videoRepository.findById(videoId);
    if (!video) {
      const error = new Error('Video not found');
      error.statusCode = 404;
      throw error;
    }
    
    // Get all videos in subject for ordering
    const subjectTree = await subjectRepository.findTreeById(video.subject_id);
    const globalOrder = buildGlobalOrder(subjectTree.sections);
    
    // Get user's completed videos
    const videoIds = globalOrder.map(v => v.id);
    const completedVideos = await progressRepository.getCompletedVideosForUser(userId, videoIds);
    const completedVideoIds = new Set(completedVideos.map(v => v.video_id));
    
    // Get prev/next videos
    const previousVideo = getPreviousVideo(globalOrder, videoId);
    const nextVideo = getNextVideo(globalOrder, videoId);
    
    // Get lock status
    const lockStatus = getVideoLockStatus(globalOrder, videoId, completedVideoIds);
    
    return {
      id: video.id,
      title: video.title,
      description: video.description,
      youtube_url: video.youtube_url,
      youtube_video_id: video.youtube_video_id,
      order_index: video.order_index,
      duration_seconds: video.duration_seconds,
      section_id: video.section_id,
      section_title: video.section_title,
      subject_id: video.subject_id,
      subject_title: video.subject_title,
      previous_video_id: previousVideo?.id || null,
      next_video_id: nextVideo?.id || null,
      locked: lockStatus.locked,
      unlock_reason: lockStatus.unlockReason
    };
  }
}

module.exports = new VideoService();
