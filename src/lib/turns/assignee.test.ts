import { describe, expect, it } from "vitest";
import {
  assignee,
  InvalidTurnInputError,
  type Completion,
  type OptOut,
  type TurnInput,
} from "./assignee";

// For scenarios where the time of a completion does not change the outcome.
const ANY_TIME = "2026-12-01T08:00Z";

function completion(
  member: string,
  chore: string,
  effort: number,
  at = ANY_TIME,
): Completion {
  return { member, chore, effort, at: new Date(at) };
}

function optOut(member: string, chore: string): OptOut {
  return { member, chore };
}

function household(
  members: string[],
  completions: Completion[] = [],
  optOuts: OptOut[] = [],
): TurnInput {
  return { members, completions, optOuts };
}

describe("Lowest total effort is the assignee", () => {
  it("Member with the lowest total effort is chosen", () => {
    const input = household(
      ["Ana", "Ben", "Cleo"],
      [
        completion("Ana", "dishes", 1),
        completion("Ana", "dishes", 1),
        completion("Ana", "dishes", 1),
        completion("Ben", "bins", 2),
        completion("Cleo", "fridge", 4),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });

  it("Completions of other chores count towards total effort", () => {
    const input = household(
      ["Ana", "Ben"],
      [
        completion("Ana", "dishes", 1),
        completion("Ana", "dishes", 1),
        completion("Ben", "fridge", 4),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ana",
    });
  });

  it("Opting out of another chore does not affect eligibility", () => {
    const input = household(
      ["Ana", "Ben"],
      [completion("Ben", "bins", 2)],
      [optOut("Ana", "fridge")],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ana",
    });
  });
});

describe("Completions count with the effort they were recorded with", () => {
  it("Completions of one chore with different recorded efforts", () => {
    const input = household(
      ["Ana", "Ben"],
      [
        completion("Ana", "fridge", 1, "2026-11-01T08:00Z"),
        completion("Ana", "fridge", 5, "2026-11-15T08:00Z"),
        completion("Ana", "fridge", 1, "2026-12-01T08:00Z"),
        completion("Ben", "bins", 5),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });
});

describe("Opted-out members are never the assignee", () => {
  it("Member with the lowest total effort opted out", () => {
    const input = household(
      ["Ana", "Ben"],
      [completion("Ben", "bins", 2)],
      [optOut("Ana", "dishes")],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });

  it("Opt-out listed twice", () => {
    const input = household(
      ["Ana", "Ben"],
      [completion("Ben", "bins", 2)],
      [optOut("Ana", "dishes"), optOut("Ana", "dishes")],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });
});

describe("Opted-out chores still count towards total effort", () => {
  it("Member did a chore they opted out of", () => {
    const input = household(
      ["Ana", "Ben"],
      [
        completion("Ana", "dishes", 1),
        completion("Ana", "dishes", 1),
        completion("Ana", "dishes", 1),
        completion("Ben", "bins", 2),
      ],
      [optOut("Ana", "dishes")],
    );

    expect(assignee("bins", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });
});

describe("Ties go to whoever did the chore longest ago", () => {
  it("Oldest last completion wins", () => {
    const input = household(
      ["Ben", "Ana"],
      [
        completion("Ana", "dishes", 1, "2026-11-20T08:00Z"),
        completion("Ana", "dishes", 1, "2026-12-01T08:00Z"),
        completion("Ben", "dishes", 1, "2026-11-25T08:00Z"),
        completion("Ben", "dishes", 1, "2026-12-05T08:00Z"),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ana",
    });
  });

  it("Only the last completion of the chore is compared", () => {
    const input = household(
      ["Ana", "Ben"],
      [
        completion("Ana", "dishes", 1, "2026-11-01T08:00Z"),
        completion("Ana", "dishes", 1, "2026-12-06T08:00Z"),
        completion("Ben", "dishes", 1, "2026-12-02T08:00Z"),
        completion("Ben", "dishes", 1, "2026-12-03T08:00Z"),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });

  it("Member who never did the chore comes first", () => {
    const input = household(
      ["Ben", "Ana"],
      [
        completion("Ana", "bins", 2),
        completion("Ben", "dishes", 1, "2026-11-01T08:00Z"),
        completion("Ben", "dishes", 1, "2026-11-02T08:00Z"),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ana",
    });
  });
});

describe("Remaining ties go to whoever joined first", () => {
  it("Nobody has done anything yet", () => {
    const input = household(["Ana", "Ben", "Cleo"]);

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ana",
    });
  });

  it("Join order decides, not names", () => {
    const input = household(
      ["Ben", "Ana"],
      [
        completion("Ben", "dishes", 1, "2026-12-01T08:00Z"),
        completion("Ana", "dishes", 1, "2026-12-01T08:00Z"),
      ],
    );

    expect(assignee("dishes", input)).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });
});

describe("No assignee without an eligible member", () => {
  it("Every member opted out", () => {
    const input = household(
      ["Ana", "Ben"],
      [],
      [optOut("Ana", "dishes"), optOut("Ben", "dishes")],
    );

    expect(assignee("dishes", input)).toEqual({ kind: "none" });
  });

  it("Household without members", () => {
    expect(assignee("dishes", household([]))).toEqual({ kind: "none" });
  });
});

describe("The order of completions does not matter", () => {
  it("Same completions in reverse order", () => {
    const inTimeOrder = [
      completion("Ana", "dishes", 1, "2026-11-01T08:00Z"),
      completion("Ben", "dishes", 1, "2026-12-02T08:00Z"),
      completion("Ben", "dishes", 1, "2026-12-03T08:00Z"),
      completion("Ana", "dishes", 1, "2026-12-06T08:00Z"),
    ];

    expect(assignee("dishes", household(["Ana", "Ben"], inTimeOrder))).toEqual({
      kind: "assignee",
      member: "Ben",
    });
    expect(
      assignee("dishes", household(["Ana", "Ben"], inTimeOrder.toReversed())),
    ).toEqual({
      kind: "assignee",
      member: "Ben",
    });
  });
});

describe("Invalid input is rejected", () => {
  function rejection(input: TurnInput): InvalidTurnInputError {
    try {
      assignee("dishes", input);
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidTurnInputError);
      return error as InvalidTurnInputError;
    }
    throw new Error("Expected the input to be rejected");
  }

  // Matches the number on its own, not inside another one (0 in 2026-12-01, 6 in 16).
  function standalone(number: string): RegExp {
    return new RegExp(`(?<![\\d.])${number.replace(".", "\\.")}(?![\\d.])`);
  }

  it("Completion by someone who is not a member", () => {
    const input = household(["Ana", "Ben"], [completion("Zoe", "dishes", 1)]);

    expect(rejection(input).message).toContain("Zoe");
  });

  it("Opt-out by someone who is not a member", () => {
    const input = household(["Ana", "Ben"], [], [optOut("Zoe", "dishes")]);

    expect(rejection(input).message).toContain("Zoe");
  });

  it("Effort below 1", () => {
    const input = household(["Ana", "Ben"], [completion("Ana", "dishes", 0)]);

    const { message } = rejection(input);
    expect(message).toContain("Ana");
    expect(message).toMatch(standalone("0"));
  });

  it("Effort above 5", () => {
    const input = household(["Ana", "Ben"], [completion("Ana", "dishes", 6)]);

    const { message } = rejection(input);
    expect(message).toContain("Ana");
    expect(message).toMatch(standalone("6"));
  });

  it("Effort that is not a whole number", () => {
    const input = household(["Ana", "Ben"], [completion("Ana", "dishes", 2.5)]);

    const { message } = rejection(input);
    expect(message).toContain("Ana");
    expect(message).toMatch(standalone("2.5"));
  });

  it("Completion time that is not a valid instant", () => {
    const input = household(
      ["Ana", "Ben"],
      [completion("Ana", "dishes", 1, "not a date")],
    );

    expect(rejection(input).message).toContain("Ana");
  });

  it("Member listed twice", () => {
    const input = household(["Ana", "Ben", "Ana"]);

    expect(rejection(input).message).toContain("Ana");
  });
});
