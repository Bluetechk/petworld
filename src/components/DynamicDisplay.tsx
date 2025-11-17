import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Pause, Play } from 'lucide-react';

type Photo = Record<string, any>;

export default function DynamicDisplay() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [displayedPhotos, setDisplayedPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [photoDelay, setPhotoDelay] = useState(3000); // 3 seconds per photo

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = () => {
    try {
      const raw = localStorage.getItem('petworld_photos');
      if (!raw) {
        setPhotos([]);
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(raw) as Photo[];
      const filtered = parsed.filter((p: any) => {
        if (p.is_memorial === true || p.isMemorial === true) return false;
        if (p.memorial || p.datePassed || p.date_passed) return false;
        return true;
      });

      // Shuffle photos for variety
      const shuffled = filtered.sort(() => Math.random() - 0.5);
      setPhotos(shuffled);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load photos', err);
      setPhotos([]);
      setLoading(false);
    }
  };

  // Auto-add photos one by one
  useEffect(() => {
    if (!isPlaying || photos.length === 0 || displayedPhotos.length >= photos.length) {
      return;
    }

    const timer = setTimeout(() => {
      const newPhoto = photos[displayedPhotos.length];
      setDisplayedPhotos([...displayedPhotos, newPhoto]);
    }, photoDelay);

    return () => clearTimeout(timer);
  }, [isPlaying, displayedPhotos, photos, photoDelay]);

  const calculateGridLayout = (count: number) => {
    if (count === 0) return 'grid-cols-1';
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    if (count === 3) return 'grid-cols-3';
    if (count === 4) return 'grid-cols-2 lg:grid-cols-2';
    if (count === 5) return 'grid-cols-3 lg:grid-cols-3';
    if (count === 6) return 'grid-cols-3';
    return 'grid-cols-3 lg:grid-cols-4';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading photos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors button-lift"
          >
            <ChevronLeft className="w-6 h-6" />
            Back to Home
          </button>

          <h1 className="text-4xl font-bold text-gray-900">Dynamic Display</h1>

          <div className="w-32"></div>
        </div>

        {/* Controls */}
        <div className="mb-8 bg-white rounded-2xl p-6 shadow-md">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-gray-700 font-semibold mb-2">
                {photos.length === 0
                  ? 'No photos available'
                  : `Photos displayed: ${displayedPhotos.length} / ${photos.length}`}
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${photos.length > 0 ? (displayedPhotos.length / photos.length) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 button-lift"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Play
                  </>
                )}
              </button>

              <select
                value={photoDelay}
                onChange={(e) => setPhotoDelay(parseInt(e.target.value))}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full font-semibold transition-colors border border-gray-300"
              >
                <option value={1000}>1 sec</option>
                <option value={2000}>2 sec</option>
                <option value={3000}>3 sec</option>
                <option value={5000}>5 sec</option>
                <option value={10000}>10 sec</option>
              </select>
            </div>
          </div>
        </div>

        {/* Display Grid */}
        {displayedPhotos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
            <div className="animate-spin w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Photos are loading...</p>
            <p className="text-gray-400 mt-2">Sit back and watch photos appear one by one</p>
          </div>
        ) : (
          <div
            className={`grid ${calculateGridLayout(displayedPhotos.length)} gap-6 auto-rows-max`}
          >
            {displayedPhotos.map((photo, idx) => {
              const petName = photo.petName || photo.pet_name || 'Pet';
              const uploaderName = photo.uploaderName || photo.uploader || 'Anonymous';
              const caption = photo.caption || '';
              const image = photo.image_url || photo.imageUrl || '';

              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform scale-in card-hover"
                >
                  {/* Image Container */}
                  <div className="relative h-64 bg-gray-200 overflow-hidden group">
                    {image ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt={petName}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        {/* Overlay on Hover */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                          <div className="text-white">
                            <p className="font-bold text-lg">{petName}</p>
                            <p className="text-sm opacity-90">By {uploaderName}</p>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No image available
                      </div>
                    )}
                  </div>

                  {/* Card Info */}
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{petName}</h3>
                    <p className="text-sm text-gray-600 mb-3">By {uploaderName}</p>
                    {caption && (
                      <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
                        {caption}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Completion Message */}
        {displayedPhotos.length === photos.length && photos.length > 0 && (
          <div className="mt-8 text-center">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 scale-in">
              <p className="text-green-700 font-semibold text-lg">
                ✓ Display Complete!
              </p>
              <p className="text-green-600 mt-2">
                All {displayedPhotos.length} photos are now displayed
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
