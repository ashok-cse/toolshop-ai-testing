// The only hosts this project may test (PRD PR02). Overrides exist solely so a
// misconfiguration is detected; anything else stops the run.
export const ALLOWED = Object.freeze({
  ui: 'https://with-bugs.practicesoftwaretesting.com',
  api: 'https://api-with-bugs.practicesoftwaretesting.com',
});

export function resolveTargets(env = process.env) {
  const t = { ui: env.TOOLSHOP_UI ?? ALLOWED.ui, api: env.TOOLSHOP_API ?? ALLOWED.api };
  for (const k of ['ui', 'api']) {
    if (t[k] !== ALLOWED[k]) throw new Error(`Unexpected ${k} target "${t[k]}"; only ${ALLOWED[k]} is permitted.`);
  }
  return t;
}
