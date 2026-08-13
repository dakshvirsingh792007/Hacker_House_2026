// Simple deterministic hash so the same name always produces the same
// Builder ID number on repeat generations.
function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function generateBuilderId(seed: string): string {
  const h = hash(seed || "builder");
  const num = (h % 9000) + 1000;
  return `HH-GOA-${num}`;
}

// Optional starting suggestion for the "builder class" field — fully
// editable by the user, just saves them typing from a blank box.
const SUGGESTIONS = [
  "THE CIRCUIT ARCHITECT",
  "THE STACK SHIPPER",
  "THE LATENCY WIZARD",
  "THE REGEX MONK",
  "THE ASYNC NAVIGATOR",
  "THE KERNEL WHISPERER",
];

export function suggestBuilderClass(seed: string): string {
  const h = hash(seed || "builder");
  return SUGGESTIONS[h % SUGGESTIONS.length];
}
