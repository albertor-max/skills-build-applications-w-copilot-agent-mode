import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError('Invalid activity input', 400);
  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (!isObjectId(userId) || !isObjectId(teamId)) throw httpError('Invalid user or team ID', 400);
  if (typeof type !== 'string' || !type.trim()) throw httpError('Activity type is required', 400);
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) throw httpError('Minutes must be a positive number', 400);

  const [user, team] = await Promise.all([
    User.findById(userId),
    Team.findById(teamId),
  ]);
  if (!user || !team) throw httpError('User or team does not exist', 404);

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError('Invalid team input', 400);
  const { name, mascot, members = [] } = input as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim()) throw httpError('Team name is required', 400);
  if (typeof mascot !== 'string' || !mascot.trim()) throw httpError('Team mascot is required', 400);
  if (!Array.isArray(members) || members.some((member) => !isObjectId(member))) {
    throw httpError('Team members must contain valid user IDs', 400);
  }
  if (members.length) {
    const count = await User.countDocuments({ _id: { $in: members } });
    if (count !== members.length) throw httpError('One or more team members do not exist', 404);
  }
  const team = await Team.create({ name: name.trim(), mascot: mascot.trim(), members });
  await User.updateMany({ _id: { $in: members } }, { $set: { team: team._id } });
  return team.toObject();
}

export async function getLeaderboard() {
  const activities = await Activity.find().lean();
  const teams = await Team.find().lean();
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const normalizedEmail = decodeURIComponent(userEmail).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw httpError('User not found', 404);

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focus = recentActivity?.type === 'run'
    ? 'endurance'
    : user.fitnessGoal;
  let suggestions = await Workout.find({ focus }).lean();
  if (!suggestions.length) suggestions = await Workout.find().lean();

  return suggestions.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Matches ${recentActivity.type} activity and the ${focus} focus`
      : `Matches the user's ${focus} fitness goal`,
  }));
}

export { User };
