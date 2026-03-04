import apiClient from './apiClient';

export const subjectsApi = {
  async getSubjects(page = 1, pageSize = 10, searchQuery = '') {
    const params = { page, pageSize };
    if (searchQuery) {
      params.q = searchQuery;
    }
    const response = await apiClient.get('/api/subjects', { params });
    return response.data;
  },

  async getSubject(subjectId) {
    const response = await apiClient.get(`/api/subjects/${subjectId}`);
    return response.data;
  },

  async getSubjectTree(subjectId) {
    const response = await apiClient.get(`/api/subjects/${subjectId}/tree`);
    return response.data;
  },

  async getFirstVideo(subjectId) {
    const response = await apiClient.get(`/api/subjects/${subjectId}/first-video`);
    return response.data;
  }
};
