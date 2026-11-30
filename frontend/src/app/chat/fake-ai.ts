// Temporary stand-in for the Node /extract-tasks endpoint.
const TRIGGERS = [
  /remind me to\s+/i,
  /please remind me to\s+/i,
  /i need to\s+/i,
  /i have to\s+/i,
  /i must\s+/i,
  /don't let me forget to\s+/i,
  /don't forget to\s+/i,
  /add (?:a )?(?:task|todo)(?: to)?:?\s+/i,
  /todo:\s*/i,

  // Reminders
  /remind me about\s+/i,
  /can you remind me to\s+/i,
  /could you remind me to\s+/i,
  /set (?:a )?reminder (?:to|for)\s+/i,
  /create (?:a )?reminder (?:to|for)\s+/i,
  /schedule (?:a )?reminder (?:to|for)\s+/i,
  /make sure i remember to\s+/i,
  /help me remember to\s+/i,

  // Tasks and todos
  /add to my (?:tasks|todos|to-do list)\s*/i,
  /put (?:this|that) on my (?:todo|task) list\s*/i,
  /add (?:this|that) to my list\s*/i,
  /create (?:a )?task:?\s*/i,
  /create (?:a )?todo:?\s*/i,
  /new task:?\s*/i,
  /new todo:?\s*/i,
  /i want to remember to\s+/i,
  /i should remember to\s+/i,

  // Future intentions
  /later i need to\s+/i,
  /later i have to\s+/i,
  /tomorrow i need to\s+/i,
  /don't allow me to forget to\s+/i,
  /make a note to\s+/i,
  /note to self:?\s*/i,
  /i've got to\s+/i,
  /i gotta\s+/i,
  /i should\s+/i,
  /i plan to\s+/i,
  /i intend to\s+/i,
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
