import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Share2 } from 'lucide-react';

type ContestEntry = {
  id: string;
  name: string;
  caption?: string;
  image: string; // base64 or url
  created_at: string;
  votes?: number;
};

type Contest = {
  id: string;
  title: string;
  description?: string;
  start?: string;
  end?: string;
  entries: ContestEntry[];
};

function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function Contest() {
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [title, setTitle] = useState('Pet of the Month');
  const [description, setDescription] = useState('Upload your pet photo to join the competition!');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('petworld_contests');
    if (raw) {
      try {
        const arr = JSON.parse(raw) as Contest[];
        setContest(arr[0] ?? null);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveContestToStorage = (c: Contest) => {
    const raw = localStorage.getItem('petworld_contests');
    let arr: Contest[] = [];
    if (raw) {
      try {
        arr = JSON.parse(raw);
      } catch {}
    }
    // put new one at index 0
    arr[0] = c;
    localStorage.setItem('petworld_contests', JSON.stringify(arr));
  };

  const handleCreateContest = (e: React.FormEvent) => {
    e.preventDefault();
    const c: Contest = {
      id: uid('c_'),
      title: title || 'Contest',
      description,
      start: start || undefined,
      end: end || undefined,
      entries: [],
    };
    setContest(c);
    saveContestToStorage(c);
  };

  const toBase64 = (file: File) =>
    new Promise<string | ArrayBuffer | null>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

  const handleFile = async (f?: FileList | null) => {
    if (!f || f.length === 0) return;
    const file = f[0];
    const data = await toBase64(file);
    setImagePreview(String(data));
  };

  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contest || !imagePreview) return;
    setUploading(true);
    const entry: ContestEntry = {
      id: uid('e_'),
      name: name || 'Anonymous',
      caption,
      image: imagePreview,
      created_at: new Date().toISOString(),
      votes: 0,
    };
    const updated: Contest = { ...contest, entries: [...contest.entries, entry] };
    setContest(updated);
    saveContestToStorage(updated);
    setName('');
    setCaption('');
    setImagePreview(null);
    setUploading(false);
  };

  const shareLink = (entryId: string) => {
    return `${window.location.origin}${window.location.pathname.replace(/#.*$/, '')}/contest/vote/${entryId}`.replace('//contest', '/contest');
  };

  const canVote = (entryId: string) => {
    const votedRaw = localStorage.getItem('petworld_contest_voted') || '[]';
    try {
      const arr = JSON.parse(votedRaw) as string[];
      return !arr.includes(entryId);
    } catch {
      return true;
    }
  };

  const castVote = (entryId: string) => {
    if (!contest) return;
    const votedRaw = localStorage.getItem('petworld_contest_voted') || '[]';
    const arr = JSON.parse(votedRaw) as string[];
    if (arr.includes(entryId)) return;
    arr.push(entryId);
    localStorage.setItem('petworld_contest_voted', JSON.stringify(arr));

    const updated = { ...contest, entries: contest.entries.map((en) => (en.id === entryId ? { ...en, votes: (en.votes || 0) + 1 } : en)) };
    setContest(updated);
    saveContestToStorage(updated);
  };

  const entryScore = (entryId: string) => {
    // score = votes + average rating (if available in petworld_ratings)
    const entry = contest?.entries.find((e) => e.id === entryId);
    if (!entry) return 0;
    const votes = entry.votes || 0;
    const ratingsRaw = localStorage.getItem('petworld_ratings');
    let avg = 0;
    if (ratingsRaw) {
      try {
        const ratings = JSON.parse(ratingsRaw) as Array<{ photoId?: string; id?: string; rating?: number }>;
        const matches = ratings.filter((r) => r.photoId === entryId || r.id === entryId);
        if (matches.length > 0) avg = matches.reduce((s, r) => s + (r.rating || 0), 0) / matches.length;
      } catch {}
    }
    return votes + avg;
  };

  return (
    <div className="bg-white py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Contests</h1>
          <div>
            <button onClick={() => navigate('/help')} className="text-sm text-teal-600 hover:underline">Need help?</button>
          </div>
        </div>

        {!contest ? (
          <form onSubmit={handleCreateContest} className="bg-gray-50 p-6 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Start</label>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End</label>
                <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
              </div>
            </div>
            <div className="mt-4">
              <button type="submit" className="bg-teal-500 text-white px-4 py-2 rounded-full">Create Contest</button>
            </div>
          </form>
        ) : (
          <>
            <div className="bg-gradient-to-r from-teal-50 to-white p-6 rounded-lg mb-6">
              <h2 className="text-2xl font-semibold">{contest.title}</h2>
              <p className="text-gray-600 mt-2">{contest.description}</p>
              <div className="mt-3 text-sm text-gray-500">Start: {contest.start || '—'} • End: {contest.end || '—'}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <form onSubmit={handleSubmitEntry} className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold mb-4">Join the Contest</h3>
                <div className="mb-3">
                  <label className="block text-sm text-gray-700">Your name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
                </div>
                <div className="mb-3">
                  <label className="block text-sm text-gray-700">Caption</label>
                  <input value={caption} onChange={(e) => setCaption(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200" />
                </div>
                <div className="mb-3">
                  <label className="block text-sm text-gray-700">Photo</label>
                  <input type="file" accept="image/*" onChange={(ev) => handleFile(ev.target.files)} className="mt-1" />
                </div>
                {imagePreview && <img src={imagePreview} className="w-40 h-40 object-cover rounded-md mb-3" alt="preview" />}
                <div className="flex items-center gap-3">
                  <button type="submit" disabled={uploading || !imagePreview} className="bg-teal-500 text-white px-4 py-2 rounded-full">{uploading ? 'Uploading...' : 'Submit Entry'}</button>
                </div>
              </form>

              <div>
                <h3 className="font-semibold mb-4">Entries</h3>
                {contest.entries.length === 0 ? (
                  <div className="text-gray-500">No entries yet — be the first to join!</div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {contest.entries.map((en) => (
                      <div key={en.id} className="flex items-center gap-4 bg-white p-3 rounded-lg shadow-sm">
                        <img src={en.image} alt={en.caption} className="w-20 h-20 object-cover rounded-md" />
                        <div className="flex-1">
                          <div className="font-semibold">{en.name}</div>
                          <div className="text-sm text-gray-500">{en.caption}</div>
                          <div className="text-xs text-gray-400 mt-1">Votes: {en.votes || 0} • Score: {entryScore(en.id).toFixed(1)}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <button onClick={() => { navigator.clipboard?.writeText(shareLink(en.id)); }} className="text-sm text-teal-600 hover:underline flex items-center gap-1"><Share2 className="w-4 h-4" /> Share</button>
                          <button onClick={() => navigate(`/contest/vote/${en.id}`)} className="text-sm text-gray-700 flex items-center gap-1"><Eye className="w-4 h-4" /> View & Vote</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
