import { PawPrint, Heart, Facebook, Instagram, Twitter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <PawPrint className="w-8 h-8 text-teal-400" />
              <span className="text-2xl font-bold">PetWorld</span>
            </div>
            <p className="text-gray-400 mb-4 leading-relaxed">
              Celebrating the emotional impact animals have on us and how they make a significant impact in our lives by connecting and uniting us.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => navigate('/gallery')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Pet Gallery
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/memorials')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Memorial Tributes
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/contest')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Contests
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Support</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => navigate('/help')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Help Center
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/privacy')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Privacy Policy
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <button onClick={() => navigate('/contact')} className="hover:text-teal-400 transition-colors cursor-pointer text-left">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            © 2025 PetWorld. Created with{' '}
            <Heart className="inline w-4 h-4 text-red-400" fill="currentColor" /> for pets and their humans
          </p>
          <div className="flex gap-6">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-blue-500 transition-colors transform hover:scale-110 button-lift"
              title="Follow us on Facebook"
            >
              <Facebook className="w-6 h-6" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-pink-500 transition-colors transform hover:scale-110 button-lift"
              title="Follow us on Instagram"
            >
              <Instagram className="w-6 h-6" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-sky-500 transition-colors transform hover:scale-110 button-lift"
              title="Follow us on Twitter"
            >
              <Twitter className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
