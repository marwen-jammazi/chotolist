// Temporary stand-in for the Node /extract-tasks endpoint.
const TRIGGERS = [
  /remind me to\s+/i,
  /i need to\s+/i,
  /i have to\s+/i,
  /i must\s+/i,
  /don'?t let me forget to\s+/i,
  /don'?t forget to\s+/i,
  /add (?:a )?(?:task|todo)(?: to)?:?\s+/i,
  /todo:\s*/i,
];

export function extractTasks(message: string): string[] {
  for (const trigger of TRIGGERS) {
    const match = message.match(trigger);
    if (match && match.index !== undefined) {
      const rest = message.slice(match.index + match[0].length);

      return rest
        .split(/\s*(?:,|;|\band\b|\bthen\b)\s*/i)
        .map(t => t.replace(/[.!?]+$/, '').trim())
        .filter(t => t.length > 1)
        .map(t => t.charAt(0).toUpperCase() + t.slice(1));
    }
  }
  return []; // normal conversation: no tasks
}

export function fakeReply(message: string, tasks: string[]): string {
  if (tasks.length === 0) {
    return `You said: "${message}"`;
  }
  const list = tasks.join(', ');
  return tasks.length === 1
    ? `Got it! I added a task: ${list}.`
    : `Got it! I added ${tasks.length} tasks: ${list}.`;
}
