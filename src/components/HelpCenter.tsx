export default function HelpCenter() {
  return (
    <div className="min-h-screen bg-white py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Help Center</h1>
        <p className="text-gray-600 mb-8">Find answers to common questions about using PetWorld. If you don't find what you're looking for, use the Contact Us link in the footer to reach our support team.</p>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Getting Started</h2>
          <ul className="list-disc pl-5 text-gray-700 space-y-2">
            <li><strong>Creating an account:</strong> You can use the app anonymously; to save data permanently use the upload and Supabase-backed features if configured.</li>
            <li><strong>Uploading photos:</strong> From the Upload page you can add photos, captions, and mark a photo as a memorial when appropriate.</li>
            <li><strong>Viewing the gallery:</strong> Click "Explore Gallery" or the Pet Gallery link in the footer to view the full gallery.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Memorials & Tributes</h2>
          <ul className="list-disc pl-5 text-gray-700 space-y-2">
            <li><strong>Creating a tribute:</strong> Use the Tribute form to submit memorials. You can include photos, dates, and a short remembrance.</li>
            <li><strong>Viewing memorials:</strong> Memorial tributes are displayed on the Memorials page and are excluded from the regular gallery by default.</li>
            <li><strong>Privacy:</strong> Memorial photos you upload are subject to the <a href="/privacy" className="text-teal-600 hover:underline">Privacy Policy</a>.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Managing Your Content</h2>
          <ul className="list-disc pl-5 text-gray-700 space-y-2">
            <li><strong>Edit or remove photos:</strong> Uploaded photos are saved in localStorage and/or your Supabase instance. To remove a photo, use the gallery's delete action if available. You can also clear browser storage, but that affects local data only.</li>
            <li><strong>Comments and interactions:</strong> Users can add comments to memorials; these are stored in localStorage under `petworld_memorial_comments` when using the local UI.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Troubleshooting</h2>
          <ul className="list-disc pl-5 text-gray-700 space-y-2">
            <li><strong>Images not uploading:</strong> Check file size and format; large images may fail. Try resizing or using smaller files (less than 5MB).</li>
            <li><strong>Gallery not updating:</strong> The app listens to `localStorage` updates; if uploads happen in another tab, reload or wait briefly for updates.</li>
            <li><strong>Broken page or errors:</strong> Open the browser console to see error details and share them with support if needed.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Account & Data</h2>
          <p className="text-gray-700">PetWorld may store some data in your browser's localStorage for convenience (galleries, drafts, preferences). If you'd like your data removed from our servers or want assistance, contact support at <strong>support@petworld.example</strong>.</p>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Still need help?</h2>
          <p className="text-gray-700">If the articles above don't resolve your issue, click <strong>Contact Us</strong> in the footer to send a message to our support team. Please include screenshots or console errors where applicable.</p>
        </section>

        <div className="text-sm text-gray-500">© 2025 PetWorld — Help Center</div>
      </div>
    </div>
  );
}
