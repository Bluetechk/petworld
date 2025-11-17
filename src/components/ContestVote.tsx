import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function ContestVote() {
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<any | null>(null);
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('petworld_contests');
    if (!raw || !id) return;
    try {
      const arr = JSON.parse(raw) as any[];
      const contest = arr[0];
      if (!contest) return;
      const en = contest.entries.find((e: any) => e.id === id);
      setEntry(en || null);
      const votedRaw = localStorage.getItem('petworld_contest_voted') || '[]';
      const votedArr = JSON.parse(votedRaw) as string[];
      setVoted(votedArr.includes(id));
    } catch (e) {
      console.error(e);
    }
  }, [id]);

  const castVote = () => {
    if (!entry || !id) return;
    const votedRaw = localStorage.getItem('petworld_contest_voted') || '[]';
    const arr = JSON.parse(votedRaw) as string[];
    if (arr.includes(id)) return setVoted(true);
    arr.push(id);
    localStorage.setItem('petworld_contest_voted', JSON.stringify(arr));

    // increment stored contest entry
    const raw = localStorage.getItem('petworld_contests');
    if (!raw) return;
    try {
      const contests = JSON.parse(raw) as any[];
      const contest = contests[0];
      contest.entries = contest.entries.map((e: any) => (e.id === id ? { ...e, votes: (e.votes || 0) + 1 } : e));
      localStorage.setItem('petworld_contests', JSON.stringify(contests));
      setVoted(true);
      setEntry((prev: any) => ({ ...prev, votes: (prev.votes || 0) + 1 }));
    } catch (e) {
      console.error(e);
    }
  };

  if (!entry) {
    return (
      <div className="min-h-screen flex items-center justify-center"> 
        <div className="text-center text-gray-600">Entry not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-lg shadow-sm text-center">
          <img src={entry.image} alt={entry.caption} className="mx-auto w-64 h-64 object-cover rounded-md mb-4" />
          <h2 className="text-xl font-semibold">{entry.name}</h2>
          <p className="text-gray-500 mb-4">{entry.caption}</p>
          <div className="text-sm text-gray-400 mb-4">Votes: {entry.votes || 0}</div>
          <button onClick={castVote} disabled={voted} className="bg-teal-500 text-white px-4 py-2 rounded-full">{voted ? 'Thanks for voting' : 'Vote for this pet'}</button>
        </div>
      </div>
    </div>
  );
}
