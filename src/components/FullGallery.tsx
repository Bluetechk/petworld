import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { supabase, type Photo } from '../lib/supabase';

type PhotoWithRating = Photo & {
  petName?: string;
  uploaderName?: string;
  rating?: number;
  totalRatings?: number;
  averageRating?: number;
};

export default function FullGallery() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<PhotoWithRating[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoWithRating | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [photoComments, setPhotoComments] = useState<Array<{ name: string; text: string; created_at: string }>>([]);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    loadPhotos();
    loadRatings();
  }, []);

  const loadPhotos = async () => {
    try {
      // Always load from Supabase first (source of truth)
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('is_memorial', false)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading photos from Supabase:', error);
        // Fallback to localStorage if Supabase fails
        const localRaw = localStorage.getItem('petworld_photos');
        if (localRaw) {
          try {
            const localData = JSON.parse(localRaw) as PhotoWithRating[];
            if (Array.isArray(localData)) {
              // Filter out memorial items - only show regular pet photos
              const filtered = localData.filter((p: any) => {
                if (p.is_memorial === true || p.isMemorial === true) return false;
                if (p.memorial || p.datePassed || p.date_passed) return false;
                return true;
              });
              setPhotos(filtered);
              setLoading(false);
              return;
            }
          } catch (err) {
            console.error('Failed parsing local photos:', err);
          }
        }
        setPhotos([]);
      } else {
        // Filter out memorial items and set photos
        const filtered = (data || []).filter((p: any) => {
          if (p.is_memorial === true || p.isMemorial === true) return false;
          if (p.memorial || p.datePassed || p.date_passed) return false;
          return true;
        });
        setPhotos(filtered);
        // Optionally sync to localStorage for offline access
        if (filtered.length > 0) {
          try {
            localStorage.setItem('petworld_photos', JSON.stringify(filtered));
          } catch (e) {
            // Ignore localStorage errors
          }
        }
      }
    } catch (error) {
      console.error('Error loading photos:', error);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  const loadRatings = () => {
    try {
      const ratingsRaw = localStorage.getItem('petworld_ratings');
      if (ratingsRaw) {
        const parsed = JSON.parse(ratingsRaw);
        setRatings(parsed);
      }
    } catch (err) {
      console.error('Failed parsing ratings:', err);
    }
  };

  const handleRating = (photoId: string, rating: number) => {
    const newRatings = { ...ratings, [photoId]: rating };
    setRatings(newRatings);
    localStorage.setItem('petworld_ratings', JSON.stringify(newRatings));
  };

  const openPhoto = (photo: PhotoWithRating) => {
    setSelectedPhoto(photo);
    setShowModal(true);
    loadCommentsFor(photo.id);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPhoto(null);
  };

  // close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadCommentsFor = (photoId: string) => {
    try {
      const raw = localStorage.getItem('petworld_comments');
      if (!raw) {
        setPhotoComments([]);
        return;
      }
      const parsed = JSON.parse(raw || '{}');
      const list = parsed[photoId] || [];
      setPhotoComments(list);
    } catch (err) {
      console.error('Failed to load comments', err);
      setPhotoComments([]);
    }
  };

  const postCommentFor = (photoId: string) => {
    if (!commentText.trim()) return;
    const newComment = {
      name: commentName.trim() || 'Anonymous',
      text: commentText.trim(),
      created_at: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem('petworld_comments');
      const parsed = raw ? JSON.parse(raw) : {};
      const arr = parsed[photoId] || [];
      const updated = [newComment, ...arr];
      parsed[photoId] = updated;
      localStorage.setItem('petworld_comments', JSON.stringify(parsed));
      setPhotoComments(updated);
      setCommentName('');
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  };

  const getAverageRating = (photoId: string) => {
    const rating = ratings[photoId];
    return rating || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-700 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
            Back
          </button>
          <h1 className="text-4xl font-bold text-white">Photo Gallery</h1>
          <button className="ml-auto px-4 py-2 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-800 transition-colors flex items-center gap-2">
            <span>☰</span>
            Carousel View
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {photos.length === 0 ? (
            <div className="col-span-full text-center py-20 text-gray-400">
              <p className="text-lg">No photos yet. Be the first to share your pet's photo!</p>
            </div>
          ) : (
            photos.map((photo) => {
              const avgRating = getAverageRating(photo.id);
              return (
                <div
                  key={photo.id}
                  className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => openPhoto(photo)}
                >
                  {/* Image */}
                  <img
                    src={photo.image_url}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <div className="space-y-3">
                      {/* Pet Name and Uploader */}
                      <div>
                        <h3 className="text-white font-bold text-lg">
                          {(photo as any).pet_name || photo.petName || 'Pet'}
                        </h3>
                        <p className="text-gray-200 text-sm">
                          {(photo as any).uploaderName || 'Anonymous'}
                        </p>
                      </div>

                      {/* Paw Rating */}
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((paw) => (
                            <button
                              key={paw}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRating(photo.id, paw);
                              }}
                              className={`text-2xl transition-transform hover:scale-125 ${
                                paw <= avgRating ? 'text-orange-400' : 'text-gray-500'
                              }`}
                            >
                              🐾
                            </button>
                          ))}
                        </div>

                        {/* Rating Stats */}
                        <div className="text-xs text-gray-300">
                          <p>{avgRating > 0 ? `${avgRating.toFixed(1)}/5 paws` : 'No ratings'}</p>
                          <p className="text-gray-400">{avgRating > 0 ? '1 rating' : '0 ratings'}</p>
                        </div>
                      </div>

                      {/* Caption */}
                      {photo.caption && (
                        <p className="text-xs text-gray-300 line-clamp-2">{photo.caption}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {/* Modal / Lightbox */}
        {showModal && selectedPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
            <div className="relative w-full max-w-5xl max-h-[90vh] bg-gray-900 rounded-lg overflow-hidden flex flex-col">
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 z-20 text-white hover:text-gray-300 bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
              >
                ✕
              </button>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                {/* Image + Details Row */}
                <div className="p-6 flex gap-6">
                  {/* Image */}
                  <div className="flex-shrink-0">
                    <img
                      src={(selectedPhoto as any).image_url}
                      alt={selectedPhoto.caption}
                      className="w-80 h-96 object-cover rounded-lg"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 text-white space-y-4">
                    <div>
                      <h2 className="text-3xl font-bold">{(selectedPhoto as any).pet_name || selectedPhoto.petName || 'Pet'}</h2>
                      <p className="text-gray-300 mt-2">👤 Owner: {(selectedPhoto as any).uploaderName || 'Anonymous'}</p>
                      <p className="text-gray-400 text-sm mt-1">📅 {new Date(selectedPhoto.created_at).toLocaleString()}</p>
                    </div>

                    {selectedPhoto.caption && (
                      <div>
                        <p className="text-gray-300 leading-relaxed">{selectedPhoto.caption}</p>
                      </div>
                    )}

                    {/* Rating */}
                    <div className="pt-4 border-t border-gray-700">
                      <p className="font-semibold text-lg flex items-center gap-2">❤️ Rate this photo</p>
                      <div className="flex gap-2 mt-3">
                        {[1, 2, 3, 4, 5].map((p) => (
                          <button
                            key={p}
                            onClick={() => handleRating(selectedPhoto.id, p)}
                            className={`text-3xl transition-transform hover:scale-125 ${
                              p <= getAverageRating(selectedPhoto.id) ? 'text-orange-400' : 'text-gray-500'
                            }`}
                          >
                            🐾
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 text-sm text-gray-400">
                        <p>{getAverageRating(selectedPhoto.id) > 0 ? `${getAverageRating(selectedPhoto.id).toFixed(1)}/5 paws` : 'No ratings yet'}</p>
                        <p>{getAverageRating(selectedPhoto.id) > 0 ? '1 rating' : '0 ratings'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="border-t border-gray-700 p-6 text-white">
                  <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
                    💬 Comments ({photoComments.length})
                  </h3>

                  {photoComments.length === 0 ? (
                    <div className="py-6 text-center text-gray-400">No comments yet. Be the first to share your thoughts!</div>
                  ) : (
                    <div className="space-y-4 mb-6">
                      {photoComments.map((c, idx) => (
                        <div key={idx} className="bg-gray-800 p-4 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-white">{c.name}</p>
                              <p className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString()}</p>
                            </div>
                          </div>
                          <p className="mt-3 text-gray-200">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Form */}
                  <div className="border-t border-gray-700 pt-6 mt-6">
                    <p className="font-semibold mb-3">Leave a comment</p>
                    <input
                      type="text"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-full px-4 py-2 mb-3 border border-gray-600 rounded-md bg-gray-800 text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                    />
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share your thoughts about this adorable pet..."
                      className="w-full px-4 py-3 mb-3 border border-gray-600 rounded-md bg-gray-800 text-white placeholder:text-gray-500 min-h-[100px] focus:outline-none focus:border-blue-500"
                    />
                    <div className="text-right">
                      <button
                        onClick={() => postCommentFor(selectedPhoto.id)}
                        disabled={!commentText.trim()}
                        className={`px-6 py-2 rounded-md font-semibold flex items-center gap-2 ml-auto transition-colors ${
                          commentText.trim()
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        ➤ Post Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
