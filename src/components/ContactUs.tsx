import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      return;
    }

    setStatus('sending');

    try {
      const stored = localStorage.getItem('petworld_contacts');
      const arr = stored ? JSON.parse(stored) : [];
      arr.push({ id: Date.now(), name, email, subject, message, created_at: new Date().toISOString() });
      localStorage.setItem('petworld_contacts', JSON.stringify(arr));

      setStatus('sent');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <section className="bg-gradient-to-b from-white to-teal-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900">Contact Us</h2>
            <p className="text-gray-600">
              Have a question, suggestion, or need help? Send us a message and we'll get back to you shortly.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-3 bg-white rounded-lg shadow-sm">
                  <Mail className="w-6 h-6 text-teal-500" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Email</div>
                  <div className="text-gray-600">support@petworld.example</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-3 bg-white rounded-lg shadow-sm">
                  <Phone className="w-6 h-6 text-teal-500" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Phone</div>
                  <div className="text-gray-600">+1 (555) 123-4567</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-3 bg-white rounded-lg shadow-sm">
                  <MapPin className="w-6 h-6 text-teal-500" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Location</div>
                  <div className="text-gray-600">Online / Remote</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Your name"
                  aria-label="Your name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-teal-500 focus:border-teal-500"
                  placeholder="you@example.com"
                  aria-label="Your email"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-teal-500 focus:border-teal-500"
                placeholder="Short subject"
                aria-label="Subject"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="mt-1 block w-full rounded-md border-gray-200 shadow-sm focus:ring-teal-500 focus:border-teal-500"
                placeholder="Write your message here"
                aria-label="Message"
                required
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {status === 'error' && <span className="text-red-500">Please complete required fields.</span>}
                {status === 'sent' && <span className="text-teal-600">Thanks — your message was saved.</span>}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold px-4 py-2 rounded-full shadow transition-transform transform hover:scale-105"
                aria-label="Send message"
                disabled={status === 'sending'}
              >
                <Send className="w-4 h-4" />
                {status === 'sending' ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
