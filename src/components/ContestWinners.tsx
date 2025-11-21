import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Medal, Award, Share2, Clock3, BarChart3 } from 'lucide-react';
import {
  ensureActiveContest,
  recordVote,
  saveContest,
  type Contest,
  type ContestEntry,
} from '../lib/contestStorage';

const sortEntries = (list: ContestEntry[]) =>
  [...list].sort((a, b) => (b.votes || 0) - (a.votes || 0));

const formatCountdown = (end?: string) => {
  if (!end) return 'Contest end date TBA';
  const diff = Math.max(0, new Date(end).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return days > 0 ? `${days}d ${hours}h left` : `${hours}h left`;
};

export default function ContestWinners() {
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    try {
      const current = ensureActiveContest();
      setContest(current);
    } catch (err) {
      console.error('Failed to load contest', err);
    }
  }, []);

  const sortedEntries = useMemo(
    () => (contest ? sortEntries(contest.entries) : []),
    [contest],
  );

  const totalVotes = useMemo(
    () => sortedEntries.reduce((sum, entry) => sum + (entry.votes || 0), 0),
    [sortedEntries],
  );

  const leaderVotes = sortedEntries[0]?.votes ?? 1;
  const top3 = sortedEntries.slice(0, 3);

  const handleVote = (entryId: string) => {
    if (!contest) return;
    if (!recordVote(entryId)) {
      setInfoMessage('You already voted for this pet. Share the link to gather more support!');
      return;
    }

    const updatedEntries = contest.entries.map((entry) =>
      entry.id === entryId ? { ...entry, votes: (entry.votes || 0) + 1 } : entry,
    );
    const updatedContest = { ...contest, entries: updatedEntries };
    saveContest(updatedContest);
    setContest(updatedContest);
    setInfoMessage('Vote recorded! Thanks for supporting your favorite pet 🐾');
  };

  const handleShare = async (entry: ContestEntry) => {
    const link = `${window.location.origin}/contest/vote/${entry.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${entry.name} is competing!`,
          text: 'Vote for my pet in the PetWorld contest.',
          url: link,
        });
        return;
      } catch (err) {
        console.error('Share failed', err);
      }
    }
    try {
      await navigator.clipboard?.writeText(link);
      setInfoMessage('Share link copied! Send it to your friends to collect more votes.');
    } catch (err) {
      console.error('Clipboard copy failed', err);
    }
  };

  const progressFor = (votes?: number) => {
    if (!votes) return 0;
    if (leaderVotes === 0) return 0;
    return Math.min(100, Math.round((votes / leaderVotes) * 100));
  };

  const shareHero = sortedEntries.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-900 via-teal-800 to-teal-900 relative overflow-hidden">
      {/* Paw print pattern background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32">
          <svg viewBox="0 0 100 100" className="w-full h-full text-teal-300">
            <path d="M50,20 C40,10 25,15 25,30 C25,40 35,50 50,60 C65,50 75,40 75,30 C75,15 60,10 50,20 Z" fill="currentColor" />
            <circle cx="35" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="30" r="8" fill="currentColor" />
            <circle cx="65" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="50" r="8" fill="currentColor" />
          </svg>
        </div>
        <div className="absolute top-40 right-20 w-24 h-24">
          <svg viewBox="0 0 100 100" className="w-full h-full text-teal-300">
            <path d="M50,20 C40,10 25,15 25,30 C25,40 35,50 50,60 C65,50 75,40 75,30 C75,15 60,10 50,20 Z" fill="currentColor" />
            <circle cx="35" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="30" r="8" fill="currentColor" />
            <circle cx="65" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="50" r="8" fill="currentColor" />
          </svg>
        </div>
        <div className="absolute bottom-20 left-20 w-28 h-28">
          <svg viewBox="0 0 100 100" className="w-full h-full text-teal-300">
            <path d="M50,20 C40,10 25,15 25,30 C25,40 35,50 50,60 C65,50 75,40 75,30 C75,15 60,10 50,20 Z" fill="currentColor" />
            <circle cx="35" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="30" r="8" fill="currentColor" />
            <circle cx="65" cy="35" r="8" fill="currentColor" />
            <circle cx="50" cy="50" r="8" fill="currentColor" />
          </svg>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-10 bg-teal-900/80 backdrop-blur-sm border-b border-teal-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <button onClick={() => navigate('/')} className="text-white hover:text-teal-200 transition-colors">
                Home
              </button>
              <button onClick={() => navigate('/gallery')} className="text-white hover:text-teal-200 transition-colors">
                Gallery
              </button>
              <button className="text-teal-300 font-semibold border-b-2 border-teal-300 pb-1">
                Contest
              </button>
              <button onClick={() => navigate('/contest/join')} className="text-white hover:text-teal-200 transition-colors">
                Join
              </button>
              <button onClick={() => navigate('/contact')} className="text-white hover:text-teal-200 transition-colors">
                Contact
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-800/50 text-sm text-teal-100 border border-teal-600">
            <Clock3 className="w-4 h-4" />
            {contest ? formatCountdown(contest.end) : 'Loading contest...'}
          </p>
          <h1 className="text-5xl md:text-6xl font-bold text-white mt-6 mb-4">
            {contest?.title || 'Pet Contest'}
          </h1>
          <p className="text-xl text-teal-100 max-w-3xl mx-auto">
            {contest?.description || 'Vote daily, share the link, and watch the leaderboard shuffle in real time!'}
          </p>
          <div className="flex flex-wrap gap-4 justify-center mt-8">
            <button
              onClick={() => navigate('/contest/join')}
              className="bg-yellow-400 text-teal-900 px-8 py-3 rounded-full font-semibold hover:bg-yellow-300 transition transform hover:-translate-y-0.5"
            >
              Submit Your Pet
            </button>
            <button
              onClick={() => navigate('/contest/join')}
              className="border border-white/30 text-white px-6 py-3 rounded-full hover:bg-white/10 transition"
            >
              How it works
            </button>
          </div>
          {infoMessage && (
            <div className="mt-6 text-sm text-teal-100 bg-white/10 inline-flex px-4 py-2 rounded-full border border-white/20">
              {infoMessage}
            </div>
          )}
        </div>

        {/* Top 3 */}
        {top3.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-yellow-300 text-center mb-8 flex items-center justify-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-300" />
              Monthly Podium
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[top3[1], top3[0], top3[2]].map((entry, index) =>
                entry ? (
                  <div
                    key={entry.id}
                    className={`rounded-3xl p-6 text-center border ${
                      index === 1 ? 'border-yellow-400 bg-white/10' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="relative mx-auto mb-4 w-40 h-40 rounded-full overflow-hidden border-4 border-white/30 shadow-xl">
                      <img src={entry.image} alt={entry.name} className="w-full h-full object-cover" />
                      <div className="absolute -top-3 -right-3">
                        {index === 0 && <Medal className="w-10 h-10 text-white bg-gray-400 rounded-full p-2" />}
                        {index === 1 && <Trophy className="w-12 h-12 text-teal-900 bg-yellow-300 rounded-full p-3" />}
                        {index === 2 && <Award className="w-10 h-10 text-white bg-amber-600 rounded-full p-2" />}
                      </div>
                    </div>
                    <p className="text-sm uppercase tracking-wide text-teal-100">
                      {index === 1 ? 'Winner' : index === 0 ? '1st Runner-up' : '2nd Runner-up'}
                    </p>
                    <h3 className="text-2xl font-bold text-white mt-2">{entry.name}</h3>
                    <p className="text-teal-100 text-sm mt-1">{entry.caption || 'Community Favorite'}</p>
                    <p className="text-yellow-300 font-semibold mt-4 text-lg">{entry.votes || 0} votes</p>
                  </div>
                ) : (
                  <div key={index} />
                ),
              )}
            </div>
          </section>
        )}

        {/* Leaderboard */}
        <section className="bg-white/5 rounded-3xl border border-white/10 p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
            <div>
              <p className="text-sm uppercase tracking-widest text-teal-200">Live rankings</p>
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-yellow-300" />
                Contest Leaderboard
              </h2>
              <p className="text-teal-100 mt-1">Votes update instantly. Share your link to climb the board.</p>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-yellow-300">{totalVotes}</p>
              <p className="text-sm text-teal-100">Total votes cast this month</p>
            </div>
          </div>
          {sortedEntries.length === 0 ? (
            <div className="text-center py-16 text-teal-100">
              <p className="text-lg">No contestants yet. Be the pioneer and take the top spot immediately!</p>
              <button
                onClick={() => navigate('/contest/join')}
                className="mt-6 bg-yellow-400 text-teal-900 px-6 py-3 rounded-full font-semibold hover:bg-yellow-300 transition"
              >
                Join Contest
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedEntries.map((entry, index) => {
                const votes = entry.votes || 0;
                const percent = progressFor(votes);
                return (
                  <div
                    key={entry.id}
                    className="bg-white/5 border border-white/10 rounded-2xl p-4 md:p-6 flex flex-col gap-4 md:flex-row md:items-center"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="text-2xl font-bold text-white w-8 text-center">{index + 1}</div>
                      <img src={entry.image} alt={entry.name} className="w-20 h-20 rounded-xl object-cover border-2 border-teal-500" />
                      <div>
                        <h3 className="text-xl font-semibold text-white">{entry.name}</h3>
                        <p className="text-teal-100 text-sm">
                          {entry.caption || 'Cheering from home'} • {votes} vote{votes === 1 ? '' : 's'}
                        </p>
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-teal-100">
                            <span>Progress</span>
                            <span>{percent}% of leader</span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-3 mt-1">
                            <div
                              className="h-3 rounded-full bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 w-full md:w-60">
                      <button
                        onClick={() => handleVote(entry.id)}
                        className="bg-gradient-to-r from-teal-400 to-teal-600 text-white py-2 rounded-full font-semibold hover:opacity-90 transition"
                      >
                        Vote for {entry.name.split(' ')[0]}
                      </button>
                      <button
                        onClick={() => handleShare(entry)}
                        className="flex items-center justify-center gap-2 border border-white/20 text-white py-2 rounded-full hover:bg-white/10 transition"
                      >
                        <Share2 className="w-4 h-4" /> Share link
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* CTA */}
        <div className="text-center mt-16">
          <button
            onClick={() => navigate('/contest/join')}
            className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-teal-900 px-10 py-4 rounded-full text-lg font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all transform hover:-translate-y-0.5 shadow-2xl"
          >
            Join Our Monthly Contest
          </button>
          <p className="text-teal-100 mt-4 text-sm">Entries close automatically when the timer hits zero.</p>
        </div>

        {shareHero && (
          <div className="text-center py-16">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-12">
              <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-white mb-4">Be the first headline star!</h3>
              <p className="text-teal-100 mb-6">
                Upload your pet, share the link everywhere, and watch the leaderboard fill with cheering fans.
              </p>
              <button
                onClick={() => navigate('/contest/join')}
                className="bg-yellow-400 text-teal-900 px-10 py-4 rounded-full font-bold hover:bg-yellow-300 transition"
              >
                Submit My Pet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

