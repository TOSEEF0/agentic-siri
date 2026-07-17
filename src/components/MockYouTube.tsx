import React, { useState, useEffect } from "react";
import { ArrowLeft, Play, Search, Heart, Share2, CornerDownRight, Youtube, Radio } from "lucide-react";

interface Video {
  id: string;
  title: string;
  channel: string;
  views: string;
  uploaded: string;
  duration: string;
  videoUrl: string;
}

interface MockYouTubeProps {
  onBack: () => void;
  agentCommandTrigger?: {
    searchQuery?: string;
    playFirst?: boolean;
    onComplete: () => void;
  } | null;
}

const ALL_VIDEOS: Video[] = [
  {
    id: "1",
    title: "PMA Interview Preparation - Complete Guide with Mock Questions & Answers",
    channel: "PMA Academy",
    views: "125K views",
    uploaded: "2 weeks ago",
    duration: "18:45",
    videoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "2",
    title: "Deep Dive into AI Agents and Autonomous Workflows in 2026",
    channel: "TechFuture AI",
    views: "54K views",
    uploaded: "3 days ago",
    duration: "25:12",
    videoUrl: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "3",
    title: "Flutter Mobile Clean Architecture Tutorial (Riverpod & SQLite)",
    channel: "CodeWithMe",
    views: "310K views",
    uploaded: "6 months ago",
    duration: "1:15:20",
    videoUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "4",
    title: "How to Build an On-Device Local LLM Assistant (Gemma 2 & Phi-3)",
    channel: "Mobile Dev Hub",
    views: "15K views",
    uploaded: "1 month ago",
    duration: "14:50",
    videoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop"
  }
];

export default function MockYouTube({ onBack, agentCommandTrigger }: MockYouTubeProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [displayedVideos, setDisplayedVideos] = useState<Video[]>(ALL_VIDEOS);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bufferTime, setBufferTime] = useState(0);

  // Filter videos based on search query
  const handleSearch = (query: string) => {
    const q = query.toLowerCase();
    const filtered = ALL_VIDEOS.filter(
      v => v.title.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q)
    );
    setDisplayedVideos(filtered);
    setSearchQuery(query);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeVideo && isPlaying) {
      interval = setInterval(() => {
        setBufferTime(prev => {
          if (prev >= 100) {
            return 0; // loop
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeVideo, isPlaying]);

  // Handle agent commands (Search YouTube or Play Video)
  useEffect(() => {
    if (agentCommandTrigger) {
      const { searchQuery: agentSearch, playFirst, onComplete } = agentCommandTrigger;
      
      if (agentSearch) {
        // Simulate step 1: Write in Search bar
        setSearchQuery(agentSearch);
        
        const searchTimer = setTimeout(() => {
          handleSearch(agentSearch);
          
          if (playFirst) {
            // Simulate step 2: Select the first result after search
            const playTimer = setTimeout(() => {
              const results = ALL_VIDEOS.filter(
                v => v.title.toLowerCase().includes(agentSearch.toLowerCase()) || v.channel.toLowerCase().includes(agentSearch.toLowerCase())
              );
              const target = results.length > 0 ? results[0] : ALL_VIDEOS[0];
              
              setActiveVideo(target);
              setIsPlaying(true);
              setBufferTime(10);
              
              const finishTimer = setTimeout(() => {
                onComplete();
              }, 2500);

              return () => clearTimeout(finishTimer);
            }, 1200);

            return () => clearTimeout(playTimer);
          } else {
            // Search complete, notify agent
            const finishTimer = setTimeout(() => {
              onComplete();
            }, 1000);
            return () => clearTimeout(finishTimer);
          }
        }, 1200);

        return () => clearTimeout(searchTimer);
      } else if (playFirst) {
        // Play first on main page
        const playTimer = setTimeout(() => {
          setActiveVideo(ALL_VIDEOS[0]);
          setIsPlaying(true);
          setBufferTime(15);
          
          const finishTimer = setTimeout(() => {
            onComplete();
          }, 2500);
          return () => clearTimeout(finishTimer);
        }, 1000);

        return () => clearTimeout(playTimer);
      }
    }
  }, [agentCommandTrigger]);

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f] text-white select-none rounded-b-3xl overflow-hidden font-sans">
      {/* Search Header */}
      {!activeVideo ? (
        <div className="bg-[#0f0f0f] p-3 flex items-center justify-between border-b border-gray-900 sticky top-0 z-10">
          <div className="flex items-center gap-1">
            <button onClick={onBack} className="p-1 hover:bg-[#272727] rounded-full">
              <ArrowLeft className="w-5 h-5 text-gray-300" />
            </button>
            <div className="text-red-600 font-bold flex items-center gap-1">
              <Youtube className="w-6 h-6 fill-red-600 text-red-600" />
              <span className="text-sm font-semibold uppercase tracking-tighter">YouTube</span>
            </div>
          </div>
          <div className="flex-1 max-w-[55%] relative ml-2">
            <input
              type="text"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search..."
              className="w-full bg-[#272727] text-white text-xs px-3 py-1.5 pl-8 rounded-full focus:outline-none border border-transparent focus:border-red-600"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>
        </div>
      ) : (
        <div className="bg-[#0f0f0f] p-2 flex items-center gap-2 sticky top-0 z-10">
          <button onClick={() => { setActiveVideo(null); setIsPlaying(false); }} className="p-1.5 hover:bg-[#272727] rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-semibold text-gray-300 truncate">Now Playing</span>
        </div>
      )}

      {/* Body Section */}
      {!activeVideo ? (
        <div className="flex-1 overflow-y-auto space-y-4 p-3">
          {displayedVideos.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p className="text-sm">No videos found matching your query.</p>
              <button onClick={() => setDisplayedVideos(ALL_VIDEOS)} className="text-xs text-red-500 underline mt-2">
                Show all videos
              </button>
            </div>
          ) : (
            displayedVideos.map(v => (
              <div
                key={v.id}
                onClick={() => { setActiveVideo(v); setIsPlaying(true); setBufferTime(0); }}
                className="group cursor-pointer space-y-1.5"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-900 border border-gray-800">
                  <img
                    src={v.videoUrl}
                    alt={v.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">
                    {v.duration}
                  </div>
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                    </div>
                  </div>
                </div>
                {/* Video Info */}
                <div className="px-1 flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-red-800 flex items-center justify-center font-bold text-white text-xs">
                    {v.channel.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-semibold leading-tight text-gray-100 line-clamp-2">{v.title}</h3>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {v.channel} • {v.views} • {v.uploaded}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col bg-[#0f0f0f] overflow-y-auto">
          {/* Media Player Component */}
          <div className="w-full aspect-video bg-black relative border-b border-gray-900 overflow-hidden">
            <img
              src={activeVideo.videoUrl}
              alt={activeVideo.title}
              className="w-full h-full object-cover opacity-60"
              referrerPolicy="no-referrer"
            />
            {/* Buffering Indicator */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isPlaying && bufferTime < 10 ? (
                <div className="flex flex-col items-center gap-2">
                  <span className="w-8 h-8 rounded-full border-3 border-red-600 border-t-transparent animate-spin" />
                  <span className="text-[10px] text-gray-300 font-medium">Connecting Local Stream...</span>
                </div>
              ) : (
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-14 h-14 rounded-full bg-black/60 border border-white/20 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
                >
                  <Play className={`w-6 h-6 fill-white text-white ml-0.5 ${isPlaying ? "opacity-40 animate-pulse" : ""}`} />
                </button>
              )}
            </div>

            {/* Simulated Playback Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
              <div
                className="h-full bg-red-600 transition-all duration-1000"
                style={{ width: `${isPlaying ? Math.max(bufferTime, 25) : 10}%` }}
              />
            </div>
          </div>

          {/* Details */}
          <div className="p-3.5 space-y-3">
            <h1 className="text-sm font-bold leading-snug">{activeVideo.title}</h1>
            
            <div className="flex justify-between items-center bg-[#272727] p-2.5 rounded-xl border border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-800 flex items-center justify-center font-bold text-xs">
                  {activeVideo.channel.charAt(0)}
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-100">{activeVideo.channel}</div>
                  <div className="text-[9px] text-gray-400">12K subscribers</div>
                </div>
              </div>
              <button className="bg-white text-black text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-gray-200">
                Subscribe
              </button>
            </div>

            {/* Stats Row */}
            <div className="flex gap-2.5 text-xs font-semibold text-gray-300">
              <div className="flex items-center gap-1.5 bg-[#272727] px-3.5 py-2 rounded-full cursor-pointer hover:bg-gray-800">
                <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                <span>12K</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#272727] px-3.5 py-2 rounded-full cursor-pointer hover:bg-gray-800">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#272727] px-3.5 py-2 rounded-full ml-auto">
                <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                <span className="text-[10px] text-red-500 font-bold uppercase">Local Stream</span>
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-[#272727] p-3 rounded-xl border border-gray-800 space-y-1.5">
              <div className="text-[10px] text-gray-300 font-bold">
                {activeVideo.views} • {activeVideo.uploaded}
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Thank you for tuning in to this privacy-first local video streaming mock. Under the hood, Tosify's Action Generator is directing the phone viewport using the ACTION_VIEW intent.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
