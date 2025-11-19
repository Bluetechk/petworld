import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, X } from 'lucide-react';
import { supabase, Photo } from '../lib/supabase';

type AnyPhoto = Record<string, any>;

export default function MemorialGallery() {
  const navigate = useNavigate();
  const [memorials, setMemorials] = useState<AnyPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMemorial, setSelectedMemorial] = useState<AnyPhoto | null>(null);
  const [comments, setComments] = useState<Array<{ name: string; text: string; created_at: string }>>([]);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    loadMemorials();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMemorial(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadMemorials = async () => {
    try {
      // Fetch pets that are memorials with their related photos
      const { data: pets, error: petsError } = await supabase
        .from('pets')
        .select(`
          *,
          photos (*)
        `)
        .eq('is_memorial', true);

      if (petsError) {
        console.error('Failed to load memorials from Supabase', petsError);
        setMemorials([]);
        return;
      }

      // Transform the data to match the expected structure
      const transformedMemorials = (pets || []).map(pet => ({
        id: pet.id,
        petName: pet.name,
        name: pet.name,
        pet_name: pet.name,
        title: pet.name,
        type: pet.type,
        bio: pet.bio,
        is_memorial: pet.is_memorial,
        passed_date: pet.passed_date,
        datePassed: pet.passed_date,
        date_passed: pet.passed_date,
        created_at: pet.created_at,
        photos: pet.photos?.map((photo: Photo) => photo.image_url) || [],
        image_url: pet.photos?.[0]?.image_url,
        imageUrl: pet.photos?.[0]?.image_url,
        preview: pet.photos?.[0]?.image_url,
        photo: pet.photos?.[0]?.image_url,
        src: pet.photos?.[0]?.image_url,
        // Add other fields that might be expected
        memorial: pet.bio, // Using bio as memorial text for now
        special: '', // Could be extended later
        yourName: 'User', // This would need to be fetched from user profile
        uploaderName: 'User',
        uploader: 'User',
        rememberedBy: 'User',
        user: 'User'
      }));

      setMemorials(transformedMemorials);
    } catch (err) {
      console.error('Failed to load memorials from Supabase', err);
      setMemorials([]);
    } finally {
      setLoading(false);
    }
  };
  const formatDates = (item: AnyPhoto) => {
    const born = item.dateBorn || item.date_born || item.pet_date_born || item.born;
    const passed = item.datePassed || item.date_passed || item.pet_date_passed || item.passed;
    if (!born && !passed) return null;
    if (born && passed) return `${born} - ${passed}`;
    return born || passed;
  };

  const openMemorial = (memorial: AnyPhoto) => {
    setSelectedMemorial(memorial);
    loadCommentsFor(memorial.id);
  };

  const closeMemorial = () => {
    setSelectedMemorial(null);
    setComments([]);
    setCommentName('');
    setCommentText('');
  };

  const loadCommentsFor = async (memorialId: string) => {
    try {
      const { data: commentsData, error } = await supabase
        .from('memorial_comments')
        .select('*')
        .eq('pet_id', memorialId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Failed to load comments from Supabase', error);
        setComments([]);
        return;
      }

      // Transform to match expected format
      const transformedComments = (commentsData || []).map(comment => ({
        name: comment.name,
        text: comment.text,
        created_at: comment.created_at
      }));

      setComments(transformedComments);
    } catch (err) {
      console.error('Failed to load comments', err);
      setComments([]);
    }
  };

  const postComment = (memorialId: string) => {
    if (!commentText.trim()) return;
    const newComment = {
      name: commentName.trim() || 'Anonymous',
      text: commentText.trim(),
      created_at: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem('petworld_memorial_comments');
      const parsed = raw ? JSON.parse(raw) : {};
      const arr = parsed[memorialId] || [];
      const updated = [newComment, ...arr];
      parsed[memorialId] = updated;
      localStorage.setItem('petworld_memorial_comments', JSON.stringify(parsed));
      setComments(updated);
      setCommentName('');
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-pink-600 hover:text-pink-700 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
            Back to Home
          </button>

          <div className="mx-auto text-center">
            <h1 className="text-4xl font-bold text-gray-900">Pet Memorial Garden</h1>
            <p className="text-gray-600 mt-2">Celebrating the lives of beloved companions</p>
          </div>

          <div style={{ width: 48 }} />
        </div>

        {loading ? (
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-64 bg-white rounded-2xl shadow-sm"></div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {memorials.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center">
                <p className="text-lg text-gray-600">No memorials yet. Be the first to honor a beloved companion.</p>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/tribute')}
                    className="inline-flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-semibold"
                  >
                    Create Memorial
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {memorials.map((m) => {
                  const img = m.image_url || m.imageUrl || m.preview || m.photo || m.src || (m.photos && m.photos[0]);
                  const petName = m.petName || m.pet_name || m.name || m.title || 'Unnamed';
                  const rememberedBy = m.uploaderName || m.uploader || m.rememberedBy || m.yourName || m.user || 'Anonymous';
                  const dates = formatDates(m);

                  return (
                    <div
                      key={m.id || Math.random()}
                      onClick={() => openMemorial(m)}
                      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-lg hover:border-pink-200 cursor-pointer transition-all card-hover scale-in"
                    >
                      <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden mb-4">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={img} alt={petName} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">No photos yet</div>
                        )}
                      </div>

                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{petName}</h3>
                      {dates && <p className="text-sm text-gray-500 mb-2">{dates}</p>}
                      <p className="text-sm text-gray-500">Remembered by {rememberedBy}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Memorial Detail Modal */}
      {selectedMemorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeMemorial}>
          <div
            className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={closeMemorial}
              className="absolute top-4 right-4 z-20 bg-white hover:bg-gray-100 rounded-full p-2 transition-colors shadow-md"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-6 sm:p-8 space-y-6">
                {/* Photo Gallery at top */}
                {selectedMemorial.photos && selectedMemorial.photos.length > 0 && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {selectedMemorial.photos.map((photo: string, idx: number) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={idx}
                          src={photo}
                          alt={`${selectedMemorial.petName} ${idx}`}
                          className="w-full h-32 sm:h-40 object-cover rounded-xl"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Pet Info */}
                <div className="border-b pb-4">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">{selectedMemorial.petName || 'Unnamed'}</h2>
                  <p className="text-gray-600">
                    {formatDates(selectedMemorial)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Remembered by {selectedMemorial.yourName || selectedMemorial.uploaderName || 'Anonymous'}
                  </p>
                </div>

                {/* Memorial Text */}
                {selectedMemorial.memorial && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Memorial</h3>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedMemorial.memorial}</p>
                  </div>
                )}

                {/* What Made Them Special */}
                {selectedMemorial.special && (
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">What Made Them Special</h3>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedMemorial.special}</p>
                  </div>
                )}

                {/* Comments Section */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Share Your Memories ({comments.length})</h3>

                  {comments.length === 0 ? (
                    <p className="text-center py-4 text-gray-400">No comments yet. Be the first to share a memory.</p>
                  ) : (
                    <div className="space-y-4 mb-6">
                      {comments.map((c, idx) => (
                        <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold text-gray-900">{c.name}</p>
                            <p className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString()}</p>
                          </div>
                          <p className="text-gray-700">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment Form */}
                  <div className="space-y-3 pt-4 border-t">
                    <input
                      type="text"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                    />
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share a memory or leave a message..."
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none"
                    />
                    <div className="text-right">
                      <button
                        onClick={() => postComment(selectedMemorial.id)}
                        disabled={!commentText.trim()}
                        className={`px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 ml-auto ${
                          commentText.trim()
                            ? 'bg-pink-500 hover:bg-pink-600 text-white'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Post Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
