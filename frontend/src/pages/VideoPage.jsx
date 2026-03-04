import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle } from 'lucide-react';
import { SubjectSidebar } from '../components/Sidebar/SubjectSidebar';
import { VideoPlayer } from '../components/Video/VideoPlayer';
import { VideoMeta } from '../components/Video/VideoMeta';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { Button } from '../components/common/Button';
import { videosApi } from '../lib/videos';
import { progressApi } from '../lib/progress';
import { useVideoStore } from '../store/videoStore';

export function VideoPage() {
  const { subjectId, videoId } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [progress, setProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { setCurrentVideo, setVideoMeta, nextVideoId, locked, unlockReason } = useVideoStore();

  useEffect(() => {
    loadVideoData();
  }, [videoId]);

  const loadVideoData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Load video metadata
      const videoData = await videosApi.getVideo(videoId);
      setVideo(videoData);
      setCurrentVideo(videoId, subjectId);
      setVideoMeta(videoData);

      // If not locked, load progress
      if (!videoData.locked) {
        const progressData = await progressApi.getVideoProgress(videoId);
        setProgress(progressData);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load video');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = useCallback(() => {
    if (nextVideoId) {
      navigate(`/subjects/${subjectId}/video/${nextVideoId}`);
    }
  }, [nextVideoId, subjectId, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)]">
        <SubjectSidebar subjectId={subjectId} currentVideoId={videoId} />
        <main className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-4rem)]">
        <SubjectSidebar subjectId={subjectId} currentVideoId={videoId} />
        <main className="flex-1 p-8">
          <Alert type="error" message={error} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <SubjectSidebar subjectId={subjectId} currentVideoId={videoId} />
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          {/* Locked state */}
          {locked ? (
            <div className="aspect-video bg-gray-100 rounded-lg flex flex-col items-center justify-center">
              <Lock className="w-16 h-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Video Locked
              </h3>
              <p className="text-gray-500 text-center max-w-md">
                {unlockReason || 'Complete the previous video to unlock this one.'}
              </p>
            </div>
          ) : (
            <>
              {/* Video Player */}
              <VideoPlayer
                videoId={videoId}
                youtubeVideoId={video?.youtube_video_id}
                startPositionSeconds={progress?.last_position_seconds || 0}
                onComplete={handleComplete}
              />

              {/* Video Metadata */}
              <div className="mt-6">
                <VideoMeta video={video} />
              </div>

              {/* Completion message */}
              {progress?.is_completed && !nextVideoId && (
                <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-green-800">
                    Congratulations!
                  </h3>
                  <p className="text-green-600 mt-1">
                    You've completed all videos in this course.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => navigate('/')}
                  >
                    Back to Courses
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
