const subjectRepository = require('./subject.repository');
const progressRepository = require('../progress/progress.repository');
const { enrichVideosWithStatus, getFirstUnlockedVideo, buildGlobalOrder } = require('../../utils/ordering');

class SubjectService {
  async getPublishedSubjects(page, pageSize, searchQuery) {
    return subjectRepository.findAllPublished(page, pageSize, searchQuery);
  }
  
  async getSubjectById(subjectId) {
    return subjectRepository.findById(subjectId);
  }
  
  async getSubjectTree(subjectId, userId) {
    const tree = await subjectRepository.findTreeById(subjectId);
    if (!tree) {
      const error = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }
    
    // Get user's completed videos
    const videoIds = tree.sections.flatMap(s => s.videos.map(v => v.id));
    const completedVideos = await progressRepository.getCompletedVideosForUser(userId, videoIds);
    const completedVideoIds = new Set(completedVideos.map(v => v.video_id));
    
    // Enrich videos with status
    tree.sections = enrichVideosWithStatus(tree.sections, completedVideoIds);
    
    return tree;
  }
  
  async getFirstUnlockedVideoId(subjectId, userId) {
    const tree = await subjectRepository.findTreeById(subjectId);
    if (!tree) {
      const error = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }
    
    // Get user's completed videos
    const videoIds = tree.sections.flatMap(s => s.videos.map(v => v.id));
    const completedVideos = await progressRepository.getCompletedVideosForUser(userId, videoIds);
    const completedVideoIds = new Set(completedVideos.map(v => v.video_id));
    
    // Build global order and find first unlocked
    const globalOrder = buildGlobalOrder(tree.sections);
    const firstUnlocked = getFirstUnlockedVideo(globalOrder, completedVideoIds);
    
    if (!firstUnlocked) {
      const error = new Error('No videos available');
      error.statusCode = 404;
      throw error;
    }
    
    return { videoId: firstUnlocked.id };
  }
}

module.exports = new SubjectService();
