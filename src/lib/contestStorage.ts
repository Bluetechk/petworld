export type ContestEntry = {
  id: string;
  name: string;
  caption?: string;
  image: string;
  created_at: string;
  votes?: number;
};

export type Contest = {
  id: string;
  title: string;
  description?: string;
  start?: string;
  end?: string;
  entries: ContestEntry[];
};

const STORAGE_KEY = 'petworld_contests';
const VOTE_KEY = 'petworld_contest_voted';

const uid = (prefix = '') => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const monthFromNow = () => {
  const start = new Date();
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
};

export const createDefaultContest = (): Contest => {
  const { start, end } = monthFromNow();
  return {
    id: uid('c_'),
    title: 'Monthly Pet Spotlight',
    description: 'The cutest pets compete for the crown every single month. Share your pet, share the link, and rally votes!',
    start,
    end,
    entries: [],
  };
};

export const loadContests = (): Contest[] => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr;
  } catch (err) {
    console.error('Failed to parse stored contests', err);
  }
  return [];
};

export const saveContest = (contest: Contest) => {
  const arr = loadContests();
  arr[0] = contest;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
};

export const ensureActiveContest = (): Contest => {
  const arr = loadContests();
  const existing = arr[0];
  if (!existing) {
    const fresh = createDefaultContest();
    saveContest(fresh);
    return fresh;
  }

  if (existing.end && new Date(existing.end).getTime() < Date.now()) {
    const fresh = createDefaultContest();
    saveContest(fresh);
    return fresh;
  }

  return existing;
};

export const recordVote = (entryId: string): boolean => {
  try {
    const raw = localStorage.getItem(VOTE_KEY) || '[]';
    const voted = JSON.parse(raw) as string[];
    if (voted.includes(entryId)) return false;
    voted.push(entryId);
    localStorage.setItem(VOTE_KEY, JSON.stringify(voted));
    return true;
  } catch (err) {
    console.error('Failed to record vote', err);
    return false;
  }
};

export const hasVoted = (entryId: string): boolean => {
  try {
    const raw = localStorage.getItem(VOTE_KEY);
    if (!raw) return false;
    const voted = JSON.parse(raw) as string[];
    return voted.includes(entryId);
  } catch {
    return false;
  }
};

