export interface AllowlistedMemberEvent {
  seq: number;
  eventType: 'logged_in' | 'registered';
  userId: string;
  name: string;
  age: number | null;
  accountStatus: 'active' | 'inactive';
  joinedDate: Date;
  timestamp: string;
}

const MAX_EVENTS = 100;
let nextSeq = 1;
const recentEvents: AllowlistedMemberEvent[] = [];

export function publishMemberEvent(event: Omit<AllowlistedMemberEvent, 'seq' | 'timestamp'>): void {
  recentEvents.push({
    ...event,
    seq: nextSeq++,
    timestamp: new Date().toISOString(),
  });
  if (recentEvents.length > MAX_EVENTS) {
    recentEvents.shift();
  }
}

export function getMemberEventsSince(sinceSeq: number): {
  latestSeq: number;
  events: AllowlistedMemberEvent[];
} {
  const latestSeq = nextSeq - 1;
  if (sinceSeq < 0) {
    return { latestSeq, events: [] };
  }
  return {
    latestSeq,
    events: recentEvents.filter((e) => e.seq > sinceSeq),
  };
}
