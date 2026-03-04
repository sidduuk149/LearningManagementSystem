/**
 * Ordering and locking logic for videos within a subject.
 * 
 * Global order: sections ordered by order_index, then videos ordered by order_index within each section.
 * A video is unlocked if it has no prerequisite OR the prerequisite is completed.
 */

/**
 * Build a flattened list of all videos in a subject in global order.
 * @param {Array} sections - Array of sections with videos array
 * @returns {Array} Flattened list of videos with section context
 */
function buildGlobalOrder(sections) {
  const orderedSections = [...sections].sort((a, b) => a.order_index - b.order_index);
  
  const globalOrder = [];
  for (const section of orderedSections) {
    const orderedVideos = [...(section.videos || [])].sort((a, b) => a.order_index - b.order_index);
    for (const video of orderedVideos) {
      globalOrder.push({
        ...video,
        section_id: section.id,
        section_title: section.title,
        section_order_index: section.order_index
      });
    }
  }
  
  return globalOrder;
}

/**
 * Get the previous video in global sequence.
 * @param {Array} globalOrder - Flattened list of videos in global order
 * @param {number} videoId - Current video ID
 * @returns {Object|null} Previous video or null if first
 */
function getPreviousVideo(globalOrder, videoId) {
  const index = globalOrder.findIndex(v => v.id === parseInt(videoId));
  if (index <= 0) return null;
  return globalOrder[index - 1];
}

/**
 * Get the next video in global sequence.
 * @param {Array} globalOrder - Flattened list of videos in global order
 * @param {number} videoId - Current video ID
 * @returns {Object|null} Next video or null if last
 */
function getNextVideo(globalOrder, videoId) {
  const index = globalOrder.findIndex(v => v.id === parseInt(videoId));
  if (index === -1 || index >= globalOrder.length - 1) return null;
  return globalOrder[index + 1];
}

/**
 * Check if a video is unlocked based on completion status of prerequisite.
 * @param {Array} globalOrder - Flattened list of videos in global order
 * @param {number} videoId - Video ID to check
 * @param {Set} completedVideoIds - Set of completed video IDs
 * @returns {Object} { locked: boolean, unlockReason: string|null, prerequisiteVideoId: number|null }
 */
function getVideoLockStatus(globalOrder, videoId, completedVideoIds) {
  const index = globalOrder.findIndex(v => v.id === parseInt(videoId));
  
  if (index === -1) {
    return { locked: true, unlockReason: 'Video not found', prerequisiteVideoId: null };
  }
  
  // First video is always unlocked
  if (index === 0) {
    return { locked: false, unlockReason: null, prerequisiteVideoId: null };
  }
  
  const previousVideo = globalOrder[index - 1];
  const isPreviousCompleted = completedVideoIds.has(previousVideo.id);
  
  if (isPreviousCompleted) {
    return { locked: false, unlockReason: null, prerequisiteVideoId: previousVideo.id };
  }
  
  return {
    locked: true,
    unlockReason: `Complete "${previousVideo.title}" to unlock this video`,
    prerequisiteVideoId: previousVideo.id
  };
}

/**
 * Get the first unlocked video in a subject.
 * @param {Array} globalOrder - Flattened list of videos in global order
 * @param {Set} completedVideoIds - Set of completed video IDs
 * @returns {Object|null} First unlocked video or null
 */
function getFirstUnlockedVideo(globalOrder, completedVideoIds) {
  for (const video of globalOrder) {
    const status = getVideoLockStatus(globalOrder, video.id, completedVideoIds);
    if (!status.locked) {
      return video;
    }
  }
  return null;
}

/**
 * Enrich videos with completion and lock status.
 * @param {Array} sections - Sections with videos
 * @param {Set} completedVideoIds - Set of completed video IDs
 * @returns {Array} Sections with enriched videos
 */
function enrichVideosWithStatus(sections, completedVideoIds) {
  const globalOrder = buildGlobalOrder(sections);
  
  return sections.map(section => ({
    ...section,
    videos: (section.videos || []).map(video => {
      const lockStatus = getVideoLockStatus(globalOrder, video.id, completedVideoIds);
      return {
        ...video,
        is_completed: completedVideoIds.has(video.id),
        locked: lockStatus.locked,
        unlock_reason: lockStatus.unlockReason
      };
    })
  }));
}

module.exports = {
  buildGlobalOrder,
  getPreviousVideo,
  getNextVideo,
  getVideoLockStatus,
  getFirstUnlockedVideo,
  enrichVideosWithStatus
};
