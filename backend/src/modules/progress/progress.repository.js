const db = require('../../config/db');

class ProgressRepository {
  async findByUserAndVideo(userId, videoId) {
    return db('video_progress')
      .where({ user_id: userId, video_id: videoId })
      .first();
  }
  
  async getCompletedVideosForUser(userId, videoIds) {
    if (!videoIds || videoIds.length === 0) return [];
    
    return db('video_progress')
      .where({ user_id: userId, is_completed: true })
      .whereIn('video_id', videoIds)
      .select('video_id');
  }
  
  async upsertProgress(userId, videoId, lastPositionSeconds, isCompleted, durationSeconds) {
    // Cap position at duration
    let cappedPosition = lastPositionSeconds;
    if (durationSeconds && cappedPosition > durationSeconds) {
      cappedPosition = durationSeconds;
    }
    if (cappedPosition < 0) {
      cappedPosition = 0;
    }
    
    const existing = await this.findByUserAndVideo(userId, videoId);
    
    const data = {
      last_position_seconds: cappedPosition,
      updated_at: new Date()
    };
    
    if (isCompleted !== undefined) {
      data.is_completed = isCompleted;
      if (isCompleted && !existing?.is_completed) {
        data.completed_at = new Date();
      }
    }
    
    if (existing) {
      // Only update if position changed or marking as complete
      const shouldUpdate = 
        Math.abs(existing.last_position_seconds - cappedPosition) >= 1 ||
        (isCompleted && !existing.is_completed);
      
      if (shouldUpdate) {
        await db('video_progress')
          .where({ id: existing.id })
          .update(data);
      }
      
      return this.findByUserAndVideo(userId, videoId);
    } else {
      // Insert new record
      const [id] = await db('video_progress').insert({
        user_id: userId,
        video_id: videoId,
        last_position_seconds: cappedPosition,
        is_completed: isCompleted || false,
        completed_at: isCompleted ? new Date() : null,
        created_at: new Date(),
        updated_at: new Date()
      });
      
      return this.findByUserAndVideo(userId, videoId);
    }
  }
  
  async getSubjectProgress(userId, subjectId) {
    // Get all videos in subject
    const videos = await db('videos')
      .join('sections', 'videos.section_id', 'sections.id')
      .where('sections.subject_id', subjectId)
      .select('videos.id', 'videos.duration_seconds');
    
    const videoIds = videos.map(v => v.id);
    const totalVideos = videos.length;
    
    if (totalVideos === 0) {
      return {
        total_videos: 0,
        completed_videos: 0,
        percent_complete: 0,
        last_video_id: null,
        last_position_seconds: 0
      };
    }
    
    // Get progress for all videos
    const progressRecords = await db('video_progress')
      .where({ user_id: userId })
      .whereIn('video_id', videoIds)
      .select('video_id', 'last_position_seconds', 'is_completed');
    
    const completedVideos = progressRecords.filter(p => p.is_completed);
    const completedCount = completedVideos.length;
    
    // Find last watched video (most recently updated with position > 0 and not completed)
    const inProgressVideos = progressRecords
      .filter(p => !p.is_completed && p.last_position_seconds > 0)
      .sort((a, b) => b.updated_at - a.updated_at);
    
    let lastVideoId = null;
    let lastPositionSeconds = 0;
    
    if (inProgressVideos.length > 0) {
      lastVideoId = inProgressVideos[0].video_id;
      lastPositionSeconds = inProgressVideos[0].last_position_seconds;
    } else if (completedCount > 0 && completedCount < totalVideos) {
      // If all in-progress are done, find next unlocked video
      lastVideoId = completedVideos[completedCount - 1]?.video_id;
    }
    
    return {
      total_videos: totalVideos,
      completed_videos: completedCount,
      percent_complete: Math.round((completedCount / totalVideos) * 100),
      last_video_id: lastVideoId,
      last_position_seconds: lastPositionSeconds
    };
  }
}

module.exports = new ProgressRepository();
