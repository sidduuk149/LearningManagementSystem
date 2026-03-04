const db = require('../../config/db');

class SubjectRepository {
  async findAllPublished(page = 1, pageSize = 10, searchQuery = null) {
    const offset = (page - 1) * pageSize;
    
    // Build base query for filtering
    let baseQuery = db('subjects').where({ is_published: true });
    
    if (searchQuery) {
      baseQuery = baseQuery.where(function() {
        this.where('title', 'like', `%${searchQuery}%`)
          .orWhere('description', 'like', `%${searchQuery}%`);
      });
    }
    
    // Get count separately
    const countResult = await baseQuery.clone().count('* as count').first();
    const total = countResult.count;
    
    // Get subjects with pagination
    const subjects = await baseQuery
      .select('id', 'title', 'slug', 'description', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(pageSize)
      .offset(offset);
    
    return {
      subjects,
      pagination: {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        total: parseInt(total),
        totalPages: Math.ceil(total / pageSize)
      }
    };
  }
  
  async findById(id) {
    return db('subjects')
      .where({ id })
      .select('id', 'title', 'slug', 'description', 'is_published', 'created_at')
      .first();
  }
  
  async findTreeById(subjectId) {
    const subject = await this.findById(subjectId);
    if (!subject) return null;
    
    const sections = await db('sections')
      .where({ subject_id: subjectId })
      .orderBy('order_index', 'asc')
      .select('id', 'title', 'order_index');
    
    const sectionIds = sections.map(s => s.id);
    
    const videos = await db('videos')
      .whereIn('section_id', sectionIds)
      .orderBy('order_index', 'asc')
      .select('id', 'section_id', 'title', 'order_index', 'duration_seconds');
    
    // Group videos by section
    const videosBySection = {};
    for (const video of videos) {
      if (!videosBySection[video.section_id]) {
        videosBySection[video.section_id] = [];
      }
      videosBySection[video.section_id].push(video);
    }
    
    // Attach videos to sections
    const sectionsWithVideos = sections.map(section => ({
      ...section,
      videos: videosBySection[section.id] || []
    }));
    
    return {
      ...subject,
      sections: sectionsWithVideos
    };
  }
  
  async getFirstVideo(subjectId) {
    const firstSection = await db('sections')
      .where({ subject_id: subjectId })
      .orderBy('order_index', 'asc')
      .first();
    
    if (!firstSection) return null;
    
    const firstVideo = await db('videos')
      .where({ section_id: firstSection.id })
      .orderBy('order_index', 'asc')
      .first();
    
    return firstVideo;
  }
}

module.exports = new SubjectRepository();
