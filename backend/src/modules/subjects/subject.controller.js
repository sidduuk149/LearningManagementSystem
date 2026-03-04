const subjectService = require('./subject.service');

class SubjectController {
  async getSubjects(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.pageSize) || 10;
      const searchQuery = req.query.q || null;
      
      const result = await subjectService.getPublishedSubjects(page, pageSize, searchQuery);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async getSubject(req, res, next) {
    try {
      const { subjectId } = req.params;
      const subject = await subjectService.getSubjectById(subjectId);
      
      if (!subject) {
        return res.status(404).json({ error: 'Subject not found' });
      }
      
      res.json(subject);
    } catch (error) {
      next(error);
    }
  }
  
  async getSubjectTree(req, res, next) {
    try {
      const { subjectId } = req.params;
      const userId = req.user.userId;
      
      const tree = await subjectService.getSubjectTree(subjectId, userId);
      res.json(tree);
    } catch (error) {
      next(error);
    }
  }
  
  async getFirstVideo(req, res, next) {
    try {
      const { subjectId } = req.params;
      const userId = req.user.userId;
      
      const result = await subjectService.getFirstUnlockedVideoId(subjectId, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SubjectController();
