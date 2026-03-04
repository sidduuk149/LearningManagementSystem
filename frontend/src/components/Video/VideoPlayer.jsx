import React, { useRef, useEffect, useCallback } from 'react';
import YouTube from 'react-youtube';
import { useVideoStore } from '../../store/videoStore';
import { debouncedUpdateProgress, progressApi } from '../../lib/progress';
import { useSidebarStore } from '../../store/sidebarStore';

export function VideoPlayer({ videoId, youtubeVideoId, startPositionSeconds = 0, onComplete }) {
  const playerRef = useRef(null);
  const progressIntervalRef = useRef(null);
  const { setCurrentTime, setDuration, setIsPlaying, setIsCompleted, duration } = useVideoStore();
  const { markVideoCompleted } = useSidebarStore();

  const opts = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 0,
      start: startPositionSeconds,
      rel: 0,
      modestbranding: 1,
    },
  };

  const handleReady = (event) => {
    playerRef.current = event.target;
    const videoDuration = event.target.getDuration();
    setDuration(videoDuration);
  };

  const handleStateChange = (event) => {
    const playerState = event.data;
    
    // YouTube player states: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
    switch (playerState) {
      case 1: // Playing
        setIsPlaying(true);
        startProgressTracking();
        break;
      case 2: // Paused
      case 0: // Ended
        setIsPlaying(false);
        stopProgressTracking();
        
        if (playerState === 0) {
          handleVideoEnd();
        }
        break;
      default:
        break;
    }
  };

  const startProgressTracking = () => {
    if (progressIntervalRef.current) return;
    
    progressIntervalRef.current = setInterval(() => {
      if (playerRef.current) {
        const currentTime = playerRef.current.getCurrentTime();
        setCurrentTime(currentTime);
        debouncedUpdateProgress(videoId, currentTime, false);
      }
    }, 5000); // Update every 5 seconds
  };

  const stopProgressTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    
    // Send final progress update
    if (playerRef.current) {
      const currentTime = playerRef.current.getCurrentTime();
      debouncedUpdateProgress(videoId, currentTime, false);
    }
  };

  const handleVideoEnd = useCallback(async () => {
    setIsCompleted(true);
    
    try {
      // Mark as completed in backend
      await progressApi.updateVideoProgress(videoId, duration, true);
      // Update sidebar
      markVideoCompleted(videoId);
      // Call onComplete callback for navigation
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error('Failed to mark video as completed:', error);
    }
  }, [videoId, duration, setIsCompleted, markVideoCompleted, onComplete]);

  useEffect(() => {
    return () => {
      stopProgressTracking();
      if (playerRef.current) {
        playerRef.current.destroy();
      }
    };
  }, []);

  if (!youtubeVideoId) {
    return (
      <div className="aspect-video bg-gray-900 flex items-center justify-center text-white">
        <p>Video unavailable</p>
      </div>
    );
  }

  return (
    <div className="aspect-video bg-black rounded-lg overflow-hidden">
      <YouTube
        videoId={youtubeVideoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="w-full h-full"
        iframeClassName="w-full h-full"
      />
    </div>
  );
}
