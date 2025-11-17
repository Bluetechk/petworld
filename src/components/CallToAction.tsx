import { useState, useEffect } from 'react';
import { Heart, Camera, Trophy, X, Play, Pause, SkipForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Memorial = Record<string, any>;

export default function CallToAction() {
  const navigate = useNavigate();
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [memorials, setMemorials] = useState<Memorial[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSlideshow(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openSlideshow = () => {
    loadMemorials();
    setShowSlideshow(true);
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const loadMemorials = () => {
    try {
      const raw = localStorage.getItem('petworld_photos');
      if (!raw) {
        setMemorials([]);
        return;
      }
      const parsed = JSON.parse(raw) as Memorial[];
      const filtered = parsed.filter((p) => {
        if (typeof p !== 'object' || p === null) return false;
        if (p.is_memorial === true || p.isMemorial === true) return true;
        if (p.memorial || p.datePassed || p.date_passed) return true;
        return false;
      });
      setMemorials(filtered);
    } catch (err) {
      console.error('Failed to load memorials', err);
      setMemorials([]);
    }
  };

  // Auto-advance slideshow with fixed 15-second timing
  useEffect(() => {
    if (!showSlideshow || memorials.length === 0 || !isPlaying) return;

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % memorials.length);
    }, 15000); // 15 seconds per slide

    return () => clearTimeout(timer);
  }, [showSlideshow, currentIndex, memorials, isPlaying]);

  const handleSkip = () => {
    setCurrentIndex((prev) => (prev + 1) % memorials.length);
  };

  return (
    <div className="bg-gradient-to-br from-teal-500 via-teal-600 to-orange-500 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Share Your Pet's Story?
          </h2>
          <p className="text-xl md:text-2xl mb-12 opacity-95 max-w-3xl mx-auto">
            Join thousands of pet lovers creating beautiful memories and tributes
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <button
              onClick={() => navigate('/upload')}
              className="bg-white text-teal-600 px-10 py-4 rounded-full text-lg font-bold hover:bg-gray-50 transition-all transform hover:scale-105 shadow-xl"
            >
              Get Started Now
            </button>
            <button
              onClick={() => navigate('/tribute')}
              className="bg-transparent text-white border-2 border-white px-10 py-4 rounded-full text-lg font-bold hover:bg-white hover:text-teal-600 transition-all"
            >
              Create a Tribute
            </button>
            <button
              onClick={openSlideshow}
              className="bg-transparent text-white border-2 border-white px-10 py-4 rounded-full text-lg font-bold hover:bg-white hover:text-teal-600 transition-all"
            >
              Memorial Slideshow
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full mb-4">
                <Camera className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Share Photos</h3>
              <p className="text-white/90 text-sm">
                Upload your favorite pet memories with ease
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full mb-4">
                <Heart className="w-8 h-8" fill="white" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Create Tributes</h3>
              <p className="text-white/90 text-sm">
                Keep their memory blooming forever
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full mb-4">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Compete & Vote</h3>
              <p className="text-white/90 text-sm">
                Showcase amazing pets in our community
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Memorial Slideshow Modal */}
      {showSlideshow && memorials.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4"
          onClick={() => setShowSlideshow(false)}
        >
          <div
            className="relative w-full max-w-7xl h-[700px] rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowSlideshow(false)}
              className="absolute top-4 right-4 z-20 bg-white hover:bg-gray-100 rounded-full p-2 transition-colors shadow-lg"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>

            {/* Slide Statistics - Top Left */}
            <div className="absolute top-4 left-4 z-20 bg-black/60 text-white px-4 py-2 rounded-full font-semibold">
              {currentIndex + 1} / {memorials.length}
            </div>

            {/* Slideshow Content */}
            {memorials.map((memorial, idx) => {
              const isActive = idx === currentIndex;
              const petName = memorial.petName || memorial.pet_name || 'Beloved Pet';
              const mainImage = memorial.image_url || (memorial.photos && memorial.photos[0]);
              const memorialText = memorial.memorial || '';
              const specialText = memorial.special || '';

              return (
                <div
                  key={idx}
                  className={`absolute inset-0 flex transition-opacity duration-1000 ${
                    isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {/* Background Image */}
                  {mainImage && (
                    <img
                      src={mainImage}
                      alt={petName}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}

                  {/* Dark Overlay */}
                  <div className="absolute inset-0 bg-black/50" />

                  {/* Content */}
                  <div className="relative flex flex-col justify-end p-8 w-full h-full text-white">
                    <div className="max-w-3xl">
                      <h3 className="text-5xl font-bold mb-6">{petName}</h3>

                      {memorialText && (
                        <div className="mb-6">
                          <p className="text-xl leading-relaxed line-clamp-5">{memorialText}</p>
                        </div>
                      )}

                      {specialText && (
                        <div>
                          <p className="text-lg opacity-90 line-clamp-4">{specialText}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Slide Indicators */}
            <div className="absolute bottom-4 left-4 right-4 flex gap-2 z-10">
              {memorials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex
                      ? 'bg-white w-8'
                      : 'bg-white/50 w-2 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Controls Bar - Below Slideshow */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-white hover:bg-gray-100 rounded-full p-3 transition-colors shadow-lg"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-gray-800" />
              ) : (
                <Play className="w-6 h-6 text-gray-800" />
              )}
            </button>

            <button
              onClick={handleSkip}
              className="bg-white hover:bg-gray-100 rounded-full p-3 transition-colors shadow-lg"
              aria-label="Skip to next"
            >
              <SkipForward className="w-6 h-6 text-gray-800" />
            </button>
          </div>
        </div>
      )}

      {/* No Memorials Message */}
      {showSlideshow && memorials.length === 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setShowSlideshow(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 text-center max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowSlideshow(false)}
              className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Memorials Yet</h3>
            <p className="text-gray-600 mb-6">
              There are no memorials to display. Create one to get started!
            </p>
            <button
              onClick={() => {
                setShowSlideshow(false);
                navigate('/tribute');
              }}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-full font-semibold transition-colors"
            >
              Create Memorial
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
