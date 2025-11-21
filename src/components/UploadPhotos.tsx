import { useState, useRef } from 'react';
import { Upload, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type PhotoFile = {
  id: string;
  file: File;
  preview: string;
  caption: string;
  petName: string;
};

export default function UploadPhotos() {
  const navigate = useNavigate();
  const [uploadMode, setUploadMode] = useState<'single' | 'bulk'>('single');
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [batchPetName, setBatchPetName] = useState('');
  const [batchCaption, setBatchCaption] = useState('');
  const [uploaderName, setUploaderName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newPhotos: PhotoFile[] = [];
    for (let i = 0; i < Math.min(files.length, 5 - photos.length); i++) {
      const file = files[i];
      if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
        const preview = URL.createObjectURL(file);
        newPhotos.push({
          id: Date.now() + i.toString(),
          file,
          preview,
          caption: '',
          petName: '',
        });
      }
    }
    setPhotos([...photos, ...newPhotos]);
  };

  const removePhoto = (id: string) => {
    const photo = photos.find(p => p.id === id);
    if (photo) URL.revokeObjectURL(photo.preview);
    setPhotos(photos.filter(p => p.id !== id));
  };

  const handleUpload = async () => {
    if (photos.length === 0) return;

    setUploading(true);
    try {
      // Upload each photo to Supabase storage and create database record
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];

        // Upload file to Supabase Storage
        const fileExt = photo.file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('pet-photo')
          .upload(fileName, photo.file);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('pet-photo')
          .getPublicUrl(fileName);

        // Get current user (may be null if not authenticated)
        const { data: { user } } = await supabase.auth.getUser();
        
        // For anonymous users, we'll use a guest user_id or allow null
        // First, try to create photo record (pet_id can be null for anonymous uploads)
        let photoInsertData: any = {
          pet_id: null,
          user_id: user?.id || null,
          image_url: publicUrl,
          caption: batchCaption || photo.caption || uploaderName || '',
          is_memorial: false
        };

        // Only create pet record if user is authenticated and pet name is provided
        let petId = null;
        if (user && batchPetName) {
          try {
            // Check if pet exists
            const { data: existingPet } = await supabase
              .from('pets')
              .select('id')
              .eq('name', batchPetName)
              .eq('user_id', user.id)
              .maybeSingle();

            if (!existingPet) {
              // Create new pet
              const { data: newPet, error: petError } = await supabase
                .from('pets')
                .insert({
                  name: batchPetName,
                  type: 'unknown',
                  bio: '',
                  is_memorial: false,
                  user_id: user.id
                })
                .select('id')
                .single();

              if (petError) {
                console.warn('Failed to create pet record:', petError);
                // Continue without pet_id
              } else {
                petId = newPet.id;
                photoInsertData.pet_id = petId;
              }
            } else {
              petId = existingPet.id;
              photoInsertData.pet_id = petId;
            }
          } catch (petErr) {
            console.warn('Error with pet record:', petErr);
            // Continue without pet_id
          }
        }

        // Create photo record
        const { error: photoError } = await supabase
          .from('photos')
          .insert(photoInsertData);

        if (photoError) {
          console.error('Photo insert error:', photoError);
          throw photoError;
        }

        setUploadProgress(Math.round(((i + 1) / photos.length) * 100));
        // small delay so progress UI updates smoothly
        await new Promise((resolve) => setTimeout(resolve, 150));
      }

      setUploadProgress(100);
      
      // Clear the form
      setPhotos([]);
      setBatchPetName('');
      setBatchCaption('');
      setUploaderName('');
      
      // Show success message
      alert(`Successfully uploaded ${photos.length} photo(s)!`);
      
      // Navigate home after a brief delay
      setTimeout(() => {
        navigate('/');
        // Trigger a page refresh to update the gallery
        window.location.reload();
      }, 500);
    } catch (error: any) {
      console.error('Upload failed:', error);
      const errorMessage = error?.message || 'Failed to upload photos. Please try again.';
      alert(`Upload failed: ${errorMessage}\n\nNote: The photo may have been uploaded to storage but not saved to the database.`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-blue-600 mb-4">
            Upload Your Pet Photos
          </h1>
          <p className="text-xl text-gray-600">
            Share up to 5 photos of your furry friends!
          </p>
        </div>

        <div className="flex gap-4 mb-12">
          <button
            onClick={() => setUploadMode('single')}
            className={`flex-1 py-3 px-6 rounded-full font-semibold transition-all ${
              uploadMode === 'single'
                ? 'bg-white text-blue-600 shadow-lg border-2 border-blue-600'
                : 'bg-blue-50 text-gray-600 border-2 border-transparent hover:bg-blue-100'
            }`}
          >
            <Upload className="w-5 h-5 inline mr-2" />
            Single Upload
          </button>
          <button
            onClick={() => setUploadMode('bulk')}
            className={`flex-1 py-3 px-6 rounded-full font-semibold transition-all ${
              uploadMode === 'bulk'
                ? 'bg-white text-blue-600 shadow-lg border-2 border-blue-600'
                : 'bg-blue-50 text-gray-600 border-2 border-transparent hover:bg-blue-100'
            }`}
          >
            <Upload className="w-5 h-5 inline mr-2" />
            Bulk Upload
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Upload className="w-6 h-6 text-gray-800" />
            <h2 className="text-2xl font-bold text-gray-900">
              Photo Upload ({photos.length}/5)
            </h2>
          </div>

          <p className="text-gray-600 mb-8">
            Select multiple photos and fill out details for each one. Images will be automatically optimized for display.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pet Name</label>
              <input
                type="text"
                value={batchPetName}
                onChange={(e) => setBatchPetName(e.target.value)}
                placeholder="Enter pet name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name (Uploader)</label>
              <input
                type="text"
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Caption (applies to all photos)</label>
              <input
                type="text"
                value={batchCaption}
                onChange={(e) => setBatchCaption(e.target.value)}
                placeholder="Add a caption for all photos"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-900 mb-4">
              Select Photos (Max 5)
            </label>

            <div
              className="border-4 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
              }}
              onDragLeave={(e) => {
                e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
                handleFileSelect(e.dataTransfer.files);
              }}
            >
              <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-semibold text-gray-700 mb-2">Click to select photos</p>
              <p className="text-sm text-gray-500">
                Supports: JPG, PNG, GIF (Max 10MB each) • Images auto-optimized for TV display
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </div>

          {photos.length > 0 && (
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Uploaded Photos</label>
              <div className="flex gap-3 overflow-x-auto py-2">
                {photos.map((photo) => (
                  <div key={photo.id} className="relative flex-shrink-0">
                    <img src={photo.preview} alt="preview" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
                    <button
                      onClick={() => removePhoto(photo.id)}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 text-red-600 shadow-md"
                      aria-label="Remove photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-gray-500 text-center mt-1">{(photo.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {uploading && (
            <div className="mb-8 bg-blue-50 rounded-lg p-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">Uploading your photos...</p>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">{uploadProgress}% complete</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={photos.length === 0 || uploading}
            className={`w-full py-4 px-6 rounded-full font-bold text-lg transition-all flex items-center justify-center gap-2 ${
              photos.length === 0 || uploading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl'
            }`}
          >
            {uploading ? (
              <>
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Upload {photos.length} Photo{photos.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
