import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { subjectsApi } from '../lib/subjects';

export function SubjectOverview() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    redirectToFirstVideo();
  }, [subjectId]);

  const redirectToFirstVideo = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { videoId } = await subjectsApi.getFirstVideo(subjectId);
      navigate(`/subjects/${subjectId}/video/${videoId}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load course');
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert type="error" message={error} />
        </div>
      </div>
    );
  }

  return null;
}
