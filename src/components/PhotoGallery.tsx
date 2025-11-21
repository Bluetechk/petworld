import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, type Photo } from '../lib/supabase';
import { ChevronRight } from 'lucide-react';

export default function PhotoGallery() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPhotos();
    // also listen to storage events so gallery updates when uploads happen in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'petworld_photos') loadPhotos();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loadPhotos = async () => {
    try {
      // Always load from Supabase first (source of truth)
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('is_memorial', false)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error loading photos from Supabase:', error);
        // Fallback to localStorage if Supabase fails
        const localRaw = localStorage.getItem('petworld_photos');
        if (localRaw) {
          try {
            const localData = JSON.parse(localRaw) as Photo[];
            if (Array.isArray(localData) && localData.length > 0) {
              setPhotos(localData.slice(0, 5));
              setLoading(false);
              return;
            }
          } catch (err) {
            console.error('Failed parsing local photos:', err);
          }
        }
        setPhotos([]);
      } else {
        setPhotos(data || []);
        // Optionally sync to localStorage for offline access
        if (data && data.length > 0) {
          try {
            localStorage.setItem('petworld_photos', JSON.stringify(data));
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

  if (loading) {
    return (
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Pet Gallery</h2>
            <p className="text-gray-600 mt-2">Discover amazing pets from our community</p>
          </div>
          <button
            onClick={() => navigate('/gallery')}
            className="flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold"
          >
            View Gallery
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {photos.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No photos yet. Be the first to share your pet's photo!
            </div>
          ) : (
            photos.map((photo) => (
              <div
                key={photo.id}
                className="aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all cursor-pointer group"
              >
                <img
                  src={photo.image_url}
                  alt={photo.caption}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
