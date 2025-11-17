import { useState, useRef } from 'react';
import { Upload, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type TributePhoto = {
  id: string;
  file: File;
  preview: string;
};

export default function CreateTribute() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    petName: '',
    yourName: '',
    dateBorn: '',
    datePassed: '',
    memorial: '',
    special: '',
  });
  const [photos, setPhotos] = useState<TributePhoto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newPhotos: TributePhoto[] = [];
    for (let i = 0; i < Math.min(files.length, 10 - photos.length); i++) {
      const file = files[i];
      if (file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024) {
        const preview = URL.createObjectURL(file);
        newPhotos.push({
          id: Date.now() + i.toString(),
          file,
          preview,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.petName || !formData.yourName || !formData.dateBorn || !formData.datePassed) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      // Convert files to base64 and save memorial to localStorage
      const photoPromises = photos.map(
        (photo) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(photo.file);
          })
      );

      const base64Photos = await Promise.all(photoPromises);

      const memorial = {
        id: Date.now().toString(),
        petName: formData.petName,
        yourName: formData.yourName,
        dateBorn: formData.dateBorn,
        datePassed: formData.datePassed,
        memorial: formData.memorial,
        special: formData.special,
        photos: base64Photos,
        image_url: base64Photos[0] || null,
        created_at: new Date().toISOString(),
        is_memorial: true,
      };

      // Load existing memorials from localStorage
      const existingRaw = localStorage.getItem('petworld_photos') || '[]';
      const existing = JSON.parse(existingRaw) as any[];
      const updated = [memorial, ...existing];
      localStorage.setItem('petworld_photos', JSON.stringify(updated));

      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setSubmitProgress(i);
      }

      setSubmitProgress(100);
      setTimeout(() => {
        navigate('/memorials');
      }, 1000);
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Failed to create memorial. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-pink-600 hover:text-pink-700 font-semibold mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Memorials
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-12">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="text-pink-500">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Create Pet Memorial</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Pet Name <span className="text-pink-500">*</span>
                </label>
                <input
                  type="text"
                  name="petName"
                  value={formData.petName}
                  onChange={handleInputChange}
                  placeholder="Enter your pet's name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="yourName"
                  value={formData.yourName}
                  onChange={handleInputChange}
                  placeholder="Your name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Date Born <span className="text-pink-500">*</span>
                </label>
                <input
                  type="text"
                  name="dateBorn"
                  value={formData.dateBorn}
                  onChange={handleInputChange}
                  placeholder="mm/dd/yyyy"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Date Passed <span className="text-pink-500">*</span>
                </label>
                <input
                  type="text"
                  name="datePassed"
                  value={formData.datePassed}
                  onChange={handleInputChange}
                  placeholder="mm/dd/yyyy"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Memorial
              </label>
              <textarea
                name="memorial"
                value={formData.memorial}
                onChange={handleInputChange}
                placeholder="Share your memories and what made your pet special..."
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                What Made Them Special
              </label>
              <textarea
                name="special"
                value={formData.special}
                onChange={handleInputChange}
                placeholder="Tell us about their unique personality, favorite activities, or special moments..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-4">
                Photos (Optional - up to 10)
              </label>

              <div
                className="border-4 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-pink-500 hover:bg-pink-50 transition-all"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add('border-pink-500', 'bg-pink-50');
                }}
                onDragLeave={(e) => {
                  e.currentTarget.classList.remove('border-pink-500', 'bg-pink-50');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove('border-pink-500', 'bg-pink-50');
                  handleFileSelect(e.dataTransfer.files);
                }}
              >
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700 mb-2">Click to upload photos</p>
                <p className="text-sm text-gray-500">
                  PNG, JPG up to 10MB each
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
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Uploaded Photos ({photos.length}/10)
                </h3>
                <div className="overflow-x-auto pb-4">
                  <div className="flex gap-4 min-w-min">
                    {photos.map((photo) => (
                      <div key={photo.id} className="flex-shrink-0 relative group">
                        <img
                          src={photo.preview}
                          alt="preview"
                          className="h-32 w-32 object-cover rounded-xl border-2 border-pink-200"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          className="absolute -top-3 -right-3 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {submitting && (
              <div className="bg-pink-50 rounded-lg p-6">
                <p className="text-sm font-semibold text-gray-700 mb-4">Creating your memorial...</p>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-pink-500 to-purple-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${submitProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-2">{submitProgress}% complete</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-4 px-6 rounded-full font-bold text-lg transition-all ${
                submitting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600 shadow-lg hover:shadow-xl'
              }`}
            >
              {submitting ? 'Creating Memorial...' : 'Honor Their Memory'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
