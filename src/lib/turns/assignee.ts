export interface OptOut {
  readonly member: string;
  readonly chore: string;
}

export interface Completion {
  readonly member: string;
  readonly chore: string;
  readonly effort: number;
  readonly at: Date;
}

export interface TurnInput {
  /** In the order the members joined the household. */
  readonly members: readonly string[];
  readonly optOuts: readonly OptOut[];
  readonly completions: readonly Completion[];
}

export type Assignment =
  | { readonly kind: "assignee"; readonly member: string }
  | { readonly kind: "none" };

export class InvalidTurnInputError extends Error {
  // Stryker disable next-line StringLiteral: the name only labels stack traces and logs; it is not product behaviour.
  override name = "InvalidTurnInputError";
}

interface Candidate {
  readonly member: string;
  readonly totalEffort: number;
  /** Milliseconds since the epoch, or -Infinity if the member never did the chore. */
  readonly lastCompletion: number;
}

const MIN_EFFORT = 1;
const MAX_EFFORT = 5;

export function assignee(chore: string, input: TurnInput): Assignment {
  validate(input);

  const optedOut = new Set(
    input.optOuts
      .filter((optOut) => optOut.chore === chore)
      .map((optOut) => optOut.member),
  );

  const totalEffort = new Map<string, number>();
  const lastCompletion = new Map<string, number>();
  for (const completion of input.completions) {
    const { member, effort } = completion;
    totalEffort.set(member, (totalEffort.get(member) ?? 0) + effort);
    if (completion.chore === chore) {
      const at = completion.at.getTime();
      lastCompletion.set(
        member,
        Math.max(at, lastCompletion.get(member) ?? at),
      );
    }
  }

  // Members are visited in join order and only a strictly better candidate replaces the
  // current one, so a full tie keeps whoever joined first.
  let chosen: Candidate | undefined;
  for (const member of input.members) {
    if (optedOut.has(member)) continue;
    const candidate: Candidate = {
      member,
      totalEffort: totalEffort.get(member) ?? 0,
      lastCompletion: lastCompletion.get(member) ?? -Infinity,
    };
    if (chosen === undefined || isBefore(candidate, chosen)) chosen = candidate;
  }

  return chosen === undefined
    ? { kind: "none" }
    : { kind: "assignee", member: chosen.member };
}

function validate(input: TurnInput): void {
  const members = new Set<string>();
  for (const member of input.members) {
    if (members.has(member)) {
      throw new InvalidTurnInputError(
        `${member} is listed more than once among the members`,
      );
    }
    members.add(member);
  }
  for (const optOut of input.optOuts) {
    if (!members.has(optOut.member)) {
      throw new InvalidTurnInputError(
        `Opt-out by ${optOut.member}, who is not a member`,
      );
    }
  }
  for (const { member, effort, at } of input.completions) {
    if (!members.has(member)) {
      throw new InvalidTurnInputError(
        `Completion by ${member}, who is not a member`,
      );
    }
    if (
      !Number.isInteger(effort) ||
      effort < MIN_EFFORT ||
      effort > MAX_EFFORT
    ) {
      throw new InvalidTurnInputError(
        `Completion by ${member} has effort ${String(effort)}, not a whole number from ${String(MIN_EFFORT)} to ${String(MAX_EFFORT)}`,
      );
    }
    if (Number.isNaN(at.getTime())) {
      throw new InvalidTurnInputError(
        `Completion by ${member} has a time that is not a valid instant`,
      );
    }
  }
}

function isBefore(candidate: Candidate, current: Candidate): boolean {
  if (candidate.totalEffort < current.totalEffort) return true;
  if (candidate.totalEffort > current.totalEffort) return false;
  return candidate.lastCompletion < current.lastCompletion;
}
