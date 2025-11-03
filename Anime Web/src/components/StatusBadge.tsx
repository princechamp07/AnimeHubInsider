import React from 'react';

interface StatusBadgeProps {
  anime: {
    createdTimestamp?: string;
    dateAndTime?: string;
    status?: string;
    episodes?: string;
  };
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ anime, className = '' }) => {
  // Function to determine if content is recently added (within last 7 days)
  const isRecentlyAdded = (timestamp: string): boolean => {
    if (!timestamp) return false;
    
    try {
      const createdDate = new Date(timestamp);
      const now = new Date();
      const diffInDays = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
      return diffInDays <= 7;
    } catch {
      return false;
    }
  };

  // Function to determine if there's a new episode (based on status and recent activity)
  const hasNewEpisode = (status: string, dateAndTime: string): boolean => {
    if (!status || !dateAndTime) return false;
    
    // Check if status indicates ongoing/airing
    const ongoingStatuses = ['ongoing', 'airing', 'currently airing', 'releasing'];
    const isOngoing = ongoingStatuses.some(s => status.toLowerCase().includes(s));
    
    if (!isOngoing) return false;
    
    try {
      const lastUpdate = new Date(dateAndTime);
      const now = new Date();
      const diffInDays = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24));
      return diffInDays <= 3; // New episode if updated within last 3 days
    } catch {
      return false;
    }
  };

  const recentlyAdded = isRecentlyAdded(anime.createdTimestamp || '');
  const newEpisode = !recentlyAdded && hasNewEpisode(anime.status || '', anime.dateAndTime || '');

  // Don't render if no badges to show
  if (!recentlyAdded && !newEpisode) {
    return null;
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {recentlyAdded && (
        <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg">
          Recently Added
        </div>
      )}
      {newEpisode && (
        <div className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-lg">
          New Episode
        </div>
      )}
    </div>
  );
};

export default StatusBadge;