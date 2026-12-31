import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason: string; focus?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch((requestError: Error) => setError(requestError.message));
  }, []);

  return (
    <section className="card">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        {error ? <p role="alert">Unable to load workout suggestions: {error}</p> : null}
        {!error && suggestions === null ? <p role="status">Loading workout suggestions...</p> : null}
        {!error && suggestions !== null && suggestions.length === 0 ? <p>No workout suggestions found.</p> : null}
        {!error && suggestions ? (
          <ul>
            {suggestions.map((workout, index) => (
              <li key={index}><strong>{workout.title}</strong>{workout.reason ? ` - ${workout.reason}` : ''}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
