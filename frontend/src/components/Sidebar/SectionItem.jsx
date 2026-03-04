import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Play, CheckCircle, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionItem({ section, subjectId, currentVideoId }) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <span className="font-medium text-gray-900 text-left">
          {section.title}
        </span>
        {isExpanded ? (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronRight className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="pb-2">
          {section.videos.map((video) => (
            <VideoItem
              key={video.id}
              video={video}
              subjectId={subjectId}
              isActive={video.id === parseInt(currentVideoId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function VideoItem({ video, subjectId, isActive }) {
  const isLocked = video.locked;
  const isCompleted = video.is_completed;

  return (
    <Link
      to={isLocked ? '#' : `/subjects/${subjectId}/video/${video.id}`}
      className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
        isActive
          ? 'bg-indigo-50 text-indigo-700 border-r-2 border-indigo-600'
          : isLocked
          ? 'text-gray-400 cursor-not-allowed'
          : 'text-gray-700 hover:bg-gray-50'
      }`}
      onClick={(e) => {
        if (isLocked) {
          e.preventDefault();
        }
      }}
    >
      <div className="flex-shrink-0">
        {isCompleted ? (
          <CheckCircle className="w-4 h-4 text-green-500" />
        ) : isLocked ? (
          <Lock className="w-4 h-4 text-gray-400" />
        ) : (
          <Play className="w-4 h-4 text-gray-400" />
        )}
      </div>
      <span className="flex-1 truncate">{video.title}</span>
      {video.duration_seconds && (
        <span className="text-xs text-gray-400 flex-shrink-0">
          {formatDuration(video.duration_seconds)}
        </span>
      )}
    </Link>
  );
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
