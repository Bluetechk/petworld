import { useState, useRef } from 'react';
import { Upload, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
      // convert files to data URLs and save to localStorage so gallery can show them
      const toDataUrl = (file: File) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });

      const existingRaw = localStorage.getItem('petworld_photos');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];

      const newItems: any[] = [];
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const dataUrl = await toDataUrl(photo.file);
        const item = {
          id: `${Date.now()}-${i}`,
          pet_name: batchPetName || '',
          caption: batchCaption || '',
          uploaderName: uploaderName || 'Anonymous',
          image_url: dataUrl,
          is_memorial: false,
          created_at: new Date().toISOString(),
        };
        newItems.push(item);
        setUploadProgress(Math.round(((i + 1) / photos.length) * 100));
        // small delay so progress UI updates smoothly
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        await new Promise((resolve) => setTimeout(resolve, 150));
      }

      const merged = [...newItems, ...existing];
      localStorage.setItem('petworld_photos', JSON.stringify(merged));

      setUploadProgress(100);
      setTimeout(() => {
        navigate('/');
      }, 500);
    } catch (error) {
      console.error('Upload failed:', error);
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
