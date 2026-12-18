import React from 'react';

function YouTubeEmbed({ embedId, width = '100%', height = '100%', title = 'Embedded YouTube video' }) {
  return (
    <div className="video-responsive">
      <iframe
        width={width}
        height={height}
        src={`https://www.youtube.com/embed/${embedId}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={title}
      />
    </div>
  );
}

export default YouTubeEmbed;
