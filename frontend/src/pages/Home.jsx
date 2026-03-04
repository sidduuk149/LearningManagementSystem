import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, ChevronRight } from 'lucide-react';
import { AppShell } from '../components/Layout/AppShell';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { subjectsApi } from '../lib/subjects';
import { useAuthStore } from '../store/authStore';

export function Home() {
  const { isAuthenticated } = useAuthStore();
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    loadSubjects();
  }, [pagination.page, searchQuery]);

  const loadSubjects = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await subjectsApi.getSubjects(
        pagination.page,
        pagination.pageSize,
        searchQuery
      );
      setSubjects(data.subjects);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error loading subjects:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to load subjects. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    loadSubjects();
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Learn at your own pace
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our collection of courses and start your learning journey today.
          </p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-10">
          <div className="relative">
            <input
              type="text"
              placeholder="Search courses..."
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="mb-6">
            <Alert type="error" message={error} />
          </div>
        )}

        {/* Loading */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            {/* Subjects grid */}
            {subjects.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchQuery
                    ? 'No courses found matching your search.'
                    : 'No courses available yet.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects.map((subject) => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    isAuthenticated={isAuthenticated}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() =>
                        setPagination((prev) => ({ ...prev, page }))
                      }
                      className={`px-4 py-2 rounded-lg font-medium ${
                        page === pagination.page
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

function SubjectCard({ subject, isAuthenticated }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-indigo-100 rounded-lg">
            <BookOpen className="w-6 h-6 text-indigo-600" />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {subject.title}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {subject.description || 'No description available.'}
        </p>

        <Link
          to={
            isAuthenticated
              ? `/subjects/${subject.id}`
              : `/login?redirect=/subjects/${subject.id}`
          }
          className="inline-flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-700"
        >
          {isAuthenticated ? 'Start learning' : 'Sign in to start'}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
