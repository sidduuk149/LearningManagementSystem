const db = require('../../config/db');

class VideoRepository {
  async findById(videoId) {
    return db('videos')
      .where({ 'videos.id': videoId })
      .join('sections', 'videos.section_id', 'sections.id')
      .join('subjects', 'sections.subject_id', 'subjects.id')
      .select(
        'videos.id',
        'videos.title',
        'videos.description',
        'videos.youtube_url',
        'videos.youtube_video_id',
        'videos.order_index',
        'videos.duration_seconds',
        'videos.section_id',
        'sections.title as section_title',
        'sections.subject_id',
        'subjects.title as subject_title'
      )
      .first();
  }
  
  async findAllBySubject(subjectId) {
    return db('videos')
      .join('sections', 'videos.section_id', 'sections.id')
      .where('sections.subject_id', subjectId)
      .orderBy('sections.order_index', 'asc')
      .orderBy('videos.order_index', 'asc')
      .select(
        'videos.id',
        'videos.section_id',
        'videos.title',
        'videos.order_index'
      );
  }
  
  async findBySectionId(sectionId) {
    return db('videos')
      .where({ section_id: sectionId })
      .orderBy('order_index', 'asc')
      .select('id', 'title', 'order_index', 'duration_seconds');
  }
}

module.exports = new VideoRepository();
