const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I, O
const NUM = "23456789"; // no 0, 1

function randomInt(maxExclusive: number) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % maxExclusive;
}

function pickFrom(pool: string) {
  return pool[randomInt(pool.length)];
}

export type GeneratedCode = {
  code: string;
  mode: "numeric" | "alphanumeric";
  length: 6 | 7 | 8;
};

export function generateAccessCode(mode?: GeneratedCode["mode"] | "auto"): GeneratedCode {
  const length = (6 + randomInt(3)) as 6 | 7 | 8;
  const chosenMode: GeneratedCode["mode"] =
    !mode || mode === "auto" ? (randomInt(2) === 0 ? "numeric" : "alphanumeric") : mode;
  const pool = chosenMode === "numeric" ? NUM : `${ALPHA}${NUM}`;

  let code = "";
  for (let i = 0; i < length; i++) code += pickFrom(pool);
  return { code, mode: chosenMode, length };
}

