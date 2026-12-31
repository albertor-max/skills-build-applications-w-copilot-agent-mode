import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((requestError: Error) => setError(requestError.message));
  }, []);

  return (
    <section className="card">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        {error ? <p role="alert">Unable to load leaderboard: {error}</p> : null}
        {!error && leaderboard === null ? <p role="status">Loading leaderboard...</p> : null}
        {!error && leaderboard !== null && leaderboard.length === 0 ? <p>No rankings found.</p> : null}
        {!error && leaderboard ? (
          <ol>
            {leaderboard.map((entry) => (
              <li key={entry.rank}>{entry.teamName}: {entry.totalPoints} points</li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
