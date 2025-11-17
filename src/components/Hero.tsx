import { Heart, PawPrint } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <div className="relative bg-gradient-to-br from-teal-50 via-white to-orange-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="relative scale-in">
              <PawPrint className="w-20 h-20 text-teal-400 bounce-animation" strokeWidth={1.5} />
              <Heart className="w-8 h-8 text-orange-400 absolute -top-2 -right-2 float-heart" fill="currentColor" />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 slide-in-left">
            <span className="text-gray-900">Celebrate Every</span>
            <br />
            <span className="bg-gradient-to-r from-teal-500 to-orange-500 bg-clip-text text-transparent">
              Wag & Purr
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-600 mb-4 max-w-3xl mx-auto leading-relaxed slide-in-right">
            Honor your best friend's journey — from playful moments to cherished memories
          </p>

          <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto slide-in-left">
            Share precious moments, create beautiful tributes, and celebrate the joy our furry friends bring to our lives
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center scale-in">
            <button
              onClick={() => navigate('/upload')}
              className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:from-teal-600 hover:to-teal-700 transition-all transform hover:scale-105 shadow-lg button-lift wiggle-animation"
            >
              Get Started Now
            </button>
            <button
              onClick={() => navigate('/gallery')}
              className="bg-white text-gray-700 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-50 transition-all border-2 border-gray-200 button-lift"
            >
              Explore Gallery
            </button>
          </div>
        </div>
      </div>

      <div className="absolute top-20 left-10 opacity-10 float-paw">
        <PawPrint className="w-32 h-32 text-teal-400" />
      </div>
      <div className="absolute bottom-20 right-10 opacity-10">
        <PawPrint className="w-40 h-40 text-orange-400" />
      </div>
    </div>
  );
}
