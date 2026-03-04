import React, { useEffect } from 'react';
import { ChevronLeft, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionItem } from './SectionItem';
import { Spinner } from '../common/Spinner';
import { Alert } from '../common/Alert';
import { useSidebarStore } from '../../store/sidebarStore';
import { subjectsApi } from '../../lib/subjects';

export function SubjectSidebar({ subjectId, currentVideoId }) {
  const { tree, loading, error, setTree, setLoading, setError } = useSidebarStore();

  useEffect(() => {
    loadSubjectTree();
  }, [subjectId]);

  const loadSubjectTree = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await subjectsApi.getSubjectTree(subjectId);
      setTree(data);
    } catch (err) {
      setError('Failed to load course content');
    }
  };

  if (loading) {
    return (
      <aside className="w-full lg:w-80 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] flex items-center justify-center">
        <Spinner size="lg" />
      </aside>
    );
  }

  if (error) {
    return (
      <aside className="w-full lg:w-80 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] p-4">
        <Alert type="error" message={error} />
      </aside>
    );
  }

  if (!tree) return null;

  return (
    <aside className="w-full lg:w-80 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to courses
        </Link>
        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <BookOpen className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{tree.title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {tree.sections?.length || 0} sections
            </p>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div>
        {tree.sections?.map((section) => (
          <SectionItem
            key={section.id}
            section={section}
            subjectId={subjectId}
            currentVideoId={currentVideoId}
          />
        ))}
      </div>
    </aside>
  );
}
