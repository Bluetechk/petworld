import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ensureActiveContest, saveContest, type Contest } from '../lib/contestStorage';

function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function ContestJoin() {
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [name, setName] = useState('');
  const [petName, setPetName] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const current = ensureActiveContest();
      setContest(current);
    } catch (err) {
      console.error('Failed to load contest', err);
    }
  }, []);

  const handleFile = async (f?: FileList | null) => {
    if (!f || f.length === 0) return;
    const file = f[0];
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }
    setError('');
    setSelectedFile(file);
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contest) {
      setError('No active contest found');
      return;
    }
    if (!selectedFile) {
      setError('Please upload an image');
      return;
    }
    if (!petName.trim()) {
      setError('Please enter your pet\'s name');
      return;
    }

    setUploading(true);
    setError('');

    try {
      let imageUrl = '';

      // Try to upload to Supabase storage first
      try {
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `contest-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('pet-photo')
          .upload(fileName, selectedFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.warn('Storage upload failed, using base64 fallback:', uploadError);
          // Fallback to base64 if storage fails
          const reader = new FileReader();
          imageUrl = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(selectedFile);
          });
        } else {
          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('pet-photo')
            .getPublicUrl(fileName);
          imageUrl = publicUrl;
        }
      } catch (storageError) {
        console.warn('Storage error, using base64 fallback:', storageError);
        // Fallback to base64 if storage is not available
        const reader = new FileReader();
        imageUrl = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(selectedFile);
        });
      }

      const entry = {
        id: uid('e_'),
        name: petName.trim(),
        caption: name.trim() || undefined,
        image: imageUrl,
        created_at: new Date().toISOString(),
        votes: 0,
      };

      const updated: Contest = { ...contest, entries: [...contest.entries, entry] };
      setContest(updated);
      saveContest(updated);

      // Reset form
      setName('');
      setPetName('');
      setSelectedFile(null);
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview(null);
      
      // Show success and redirect
      alert('Your entry has been submitted successfully!');
      navigate('/contest');
    } catch (err: any) {
      console.error('Error submitting entry:', err);
      setError(err.message || 'Failed to submit entry. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!contest) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-xl mb-4">No active contest at the moment</p>
          <button
            onClick={() => navigate('/contest')}
            className="bg-teal-500 text-white px-6 py-3 rounded-full hover:bg-teal-600 transition-colors"
          >
            Back to Contests
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-white to-teal-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/contest')}
              className="flex items-center gap-2 text-gray-600 hover:text-teal-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Contest</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-gray-600 hover:text-teal-600 transition-colors"
            >
              Home
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">Join the Contest</h1>
            <p className="text-gray-600 text-lg">{contest.title}</p>
            {contest.description && (
              <p className="text-gray-500 mt-2">{contest.description}</p>
            )}
          </div>

          <form onSubmit={handleSubmitEntry} className="space-y-6">
            {/* Pet Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Your Pet's Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Enter your pet's name"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-teal-500 focus:outline-none transition-colors"
                required
              />
            </div>

            {/* Your Name (Optional) */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-teal-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Pet Photo <span className="text-red-500">*</span>
              </label>
              {!imagePreview ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(ev) => handleFile(ev.target.files)}
                    className="hidden"
                    id="image-upload"
                    required
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="text-gray-600 font-medium mb-1">
                      Click to upload or drag and drop
                    </span>
                    <span className="text-sm text-gray-500">
                      PNG, JPG, GIF up to 5MB
                    </span>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <div className="rounded-lg overflow-hidden border-2 border-teal-500">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (imagePreview) {
                        URL.revokeObjectURL(imagePreview);
                      }
                      setImagePreview(null);
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={uploading || !imagePreview || !petName.trim()}
                className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-4 rounded-full text-lg font-semibold hover:from-teal-600 hover:to-teal-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
              >
                {uploading ? 'Submitting...' : 'Submit Entry'}
              </button>
            </div>
          </form>

          {/* Contest Info */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="bg-teal-50 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Contest Details</h3>
              <div className="space-y-1 text-sm text-gray-600">
                {contest.start && (
                  <p><span className="font-medium">Start Date:</span> {new Date(contest.start).toLocaleDateString()}</p>
                )}
                {contest.end && (
                  <p><span className="font-medium">End Date:</span> {new Date(contest.end).toLocaleDateString()}</p>
                )}
                <p><span className="font-medium">Total Entries:</span> {contest.entries.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

