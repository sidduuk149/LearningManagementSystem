import React, { useEffect, useState } from 'react';
import { User, Mail, BookOpen, Award, Clock } from 'lucide-react';
import { AppShell } from '../components/Layout/AppShell';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { useAuthStore } from '../store/authStore';
import { subjectsApi } from '../lib/subjects';
import { progressApi } from '../lib/progress';

export function Profile() {
  const { user } = useAuthStore();
  const [enrolledSubjects, setEnrolledSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUserProgress();
  }, []);

  const loadUserProgress = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Get all subjects
      const subjectsData = await subjectsApi.getSubjects(1, 100);
      
      // Get progress for each subject
      const subjectsWithProgress = await Promise.all(
        subjectsData.subjects.map(async (subject) => {
          try {
            const progress = await progressApi.getSubjectProgress(subject.id);
            return { ...subject, progress };
          } catch {
            return { ...subject, progress: null };
          }
        })
      );
      
      // Filter subjects with some progress
      setEnrolledSubjects(
        subjectsWithProgress.filter(s => s.progress && s.progress.completed_videos > 0)
      );
    } catch (err) {
      setError('Failed to load your progress');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <div className="flex items-center gap-2 text-gray-500 mt-1">
                <Mail className="w-4 h-4" />
                <span>{user?.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            Your Learning Progress
          </h2>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <Alert type="error" message={error} />
          ) : enrolledSubjects.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No courses started yet
              </h3>
              <p className="text-gray-500">
                Browse our courses and start learning today!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {enrolledSubjects.map((subject) => (
                <SubjectProgressCard key={subject.id} subject={subject} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function SubjectProgressCard({ subject }) {
  const progress = subject.progress;
  const percentComplete = progress?.percent_complete || 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{subject.title}</h3>
          <p className="text-sm text-gray-500 mt-1">
            {progress?.completed_videos || 0} of {progress?.total_videos || 0} videos completed
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-indigo-600">
            {percentComplete}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
        <div
          className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${percentComplete}%` }}
        />
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          <span>{progress?.total_videos || 0} videos</span>
        </div>
        {progress?.last_video_id && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Continue where you left off</span>
          </div>
        )}
      </div>

      {/* Continue button */}
      {progress?.last_video_id && (
        <a
          href={`/subjects/${subject.id}/video/${progress.last_video_id}`}
          className="inline-flex items-center gap-2 mt-4 text-indigo-600 font-medium hover:text-indigo-700"
        >
          Continue Learning
          <span className="text-lg">→</span>
        </a>
      )}
    </div>
  );
}
