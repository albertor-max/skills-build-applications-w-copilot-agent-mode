import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((requestError: Error) => setError(requestError.message));
  }, []);

  return (
    <section className="card">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        {error ? <p role="alert">Unable to load activities: {error}</p> : null}
        {!error && activities === null ? <p role="status">Loading activities...</p> : null}
        {!error && activities !== null && activities.length === 0 ? <p>No activities found.</p> : null}
        {!error && activities ? (
          <ul>
            {activities.map((activity, index) => (
              <li key={index}>{activity.type} - {activity.minutes} minutes ({activity.points} points)</li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
