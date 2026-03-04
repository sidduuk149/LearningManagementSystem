import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button';

export function VideoMeta({ video, onNext, onPrevious }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Navigation */}
      <div className="flex items-center justify-between mb-4">
        {video.previous_video_id ? (
          <Link to={`/subjects/${video.subject_id}/video/${video.previous_video_id}`}>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
          </Link>
        ) : (
          <div />
        )}
        
        {video.next_video_id ? (
          <Link to={`/subjects/${video.subject_id}/video/${video.next_video_id}`}>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Title and description */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <span>{video.subject_title}</span>
          <span>/</span>
          <span>{video.section_title}</span>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          {video.title}
        </h1>
        
        {video.description && (
          <p className="text-gray-600 leading-relaxed">
            {video.description}
          </p>
        )}
      </div>
    </div>
  );
}
