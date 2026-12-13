# turn-assignment Specification

## Purpose

Decides who the assignee of a chore is, so that effort is shared fairly between the members of a household: the eligible member who has contributed the least effort does the next turn.

## Requirements

### Requirement: Lowest total effort is the assignee

The assignee of a chore SHALL be the eligible member with the lowest total effort. A member is eligible for a chore unless they opted out of it. A member's total effort is the sum of the effort of their completions, across all chores of the household.

#### Scenario: Member with the lowest total effort is chosen

- **GIVEN** the members Ana, Ben and Cleo, none of whom opted out of "dishes"
- **AND** Ana has three completions of "dishes" with effort 1 each (total effort 3)
- **AND** Ben has one completion of "bins" with effort 2 (total effort 2)
- **AND** Cleo has one completion of "fridge" with effort 4 (total effort 4)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

#### Scenario: Completions of other chores count towards total effort

- **GIVEN** the members Ana and Ben, neither of whom opted out of "dishes"
- **AND** Ana has two completions of "dishes" with effort 1 each (total effort 2)
- **AND** Ben has one completion of "fridge" with effort 4 (total effort 4)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ana

#### Scenario: Opting out of another chore does not affect eligibility

- **GIVEN** the members Ana and Ben
- **AND** Ana opted out of "fridge" and has no completions (total effort 0)
- **AND** Ben has one completion of "bins" with effort 2 (total effort 2)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ana

### Requirement: Completions count with the effort they were recorded with

Each completion SHALL add to its member's total effort the effort recorded with that completion, even when other completions of the same chore were recorded with a different effort.

#### Scenario: Completions of one chore with different recorded efforts

- **GIVEN** the members Ana and Ben, neither of whom opted out of "dishes"
- **AND** Ana completed "fridge" with effort 1 at 2026-11-01T08:00Z, with effort 5 at 2026-11-15T08:00Z and with effort 1 at 2026-12-01T08:00Z (total effort 7)
- **AND** Ben has one completion of "bins" with effort 5 (total effort 5)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

### Requirement: Opted-out members are never the assignee

A member who opted out of a chore SHALL NOT be its assignee, whatever their total effort.

#### Scenario: Member with the lowest total effort opted out

- **GIVEN** the members Ana and Ben
- **AND** Ana has no completions (total effort 0) and opted out of "dishes"
- **AND** Ben has one completion of "bins" with effort 2 (total effort 2)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

#### Scenario: Opt-out listed twice

- **GIVEN** the members Ana and Ben
- **AND** Ana has no completions, and Ana's opt-out of "dishes" is listed twice
- **AND** Ben has one completion of "bins" with effort 2
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

### Requirement: Opted-out chores still count towards total effort

A completion SHALL count towards its member's total effort even when that member opted out of the completed chore.

#### Scenario: Member did a chore they opted out of

- **GIVEN** the members Ana and Ben, neither of whom opted out of "bins"
- **AND** Ana opted out of "dishes" and has three completions of "dishes" with effort 1 each (total effort 3)
- **AND** Ben has one completion of "bins" with effort 2 (total effort 2)
- **WHEN** the assignee of "bins" is determined
- **THEN** the assignee is Ben

### Requirement: Ties go to whoever did the chore longest ago

When several eligible members share the lowest total effort, the assignee SHALL be the one among them whose last completion of this chore is the oldest. A member who never completed this chore SHALL come before any member who did.

#### Scenario: Oldest last completion wins

- **GIVEN** the members Ben and Ana, who joined in that order, neither of whom opted out of "dishes"
- **AND** Ana completed "dishes" with effort 1 at 2026-11-20T08:00Z and at 2026-12-01T08:00Z (total effort 2)
- **AND** Ben completed "dishes" with effort 1 at 2026-11-25T08:00Z and at 2026-12-05T08:00Z (total effort 2)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ana

#### Scenario: Only the last completion of the chore is compared

- **GIVEN** the members Ana and Ben, who joined in that order, neither of whom opted out of "dishes"
- **AND** Ana completed "dishes" with effort 1 at 2026-11-01T08:00Z and at 2026-12-06T08:00Z (total effort 2)
- **AND** Ben completed "dishes" with effort 1 at 2026-12-02T08:00Z and at 2026-12-03T08:00Z (total effort 2)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

#### Scenario: Member who never did the chore comes first

- **GIVEN** the members Ben and Ana, who joined in that order, neither of whom opted out of "dishes"
- **AND** Ana has one completion of "bins" with effort 2 and none of "dishes" (total effort 2)
- **AND** Ben completed "dishes" with effort 1 at 2026-11-01T08:00Z and at 2026-11-02T08:00Z (total effort 2)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ana

### Requirement: Remaining ties go to whoever joined first

When several eligible members share the lowest total effort and the same last completion of this chore, or all never completed it, the assignee SHALL be the one who joined the household first. Members are given in the order they joined.

#### Scenario: Nobody has done anything yet

- **GIVEN** the members Ana, Ben and Cleo, who joined in that order, none of whom opted out of "dishes"
- **AND** there are no completions
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ana

#### Scenario: Join order decides, not names

- **GIVEN** the members Ben and Ana, who joined in that order, neither of whom opted out of "dishes"
- **AND** Ben and Ana each completed "dishes" with effort 1 at 2026-12-01T08:00Z (total effort 1 each)
- **WHEN** the assignee of "dishes" is determined
- **THEN** the assignee is Ben

### Requirement: No assignee without an eligible member

When no member is eligible for a chore, the result SHALL be "no assignee" rather than an error.

#### Scenario: Every member opted out

- **GIVEN** the members Ana and Ben, who both opted out of "dishes"
- **WHEN** the assignee of "dishes" is determined
- **THEN** the result is "no assignee"

#### Scenario: Household without members

- **GIVEN** a household with no members and no completions
- **WHEN** the assignee of "dishes" is determined
- **THEN** the result is "no assignee"

### Requirement: The order of completions does not matter

The assignee SHALL depend only on the members, their join order, the opt-outs and the set of completions, not on the order in which completions are given.

#### Scenario: Same completions in reverse order

- **GIVEN** the members Ana and Ben, who joined in that order, neither of whom opted out of "dishes"
- **AND** Ana completed "dishes" with effort 1 at 2026-11-01T08:00Z and at 2026-12-06T08:00Z
- **AND** Ben completed "dishes" with effort 1 at 2026-12-02T08:00Z and at 2026-12-03T08:00Z
- **WHEN** the assignee of "dishes" is determined once with the completions given in time order and once in reverse time order
- **THEN** the assignee is Ben both times

### Requirement: Invalid input is rejected

Invalid input SHALL be rejected with an error, and no assignee is returned. Input is invalid when a completion or an opt-out refers to someone who is not a member, when a completion's effort is not a whole number from 1 to 5, when a completion's time is not a valid instant, or when a member is listed more than once. The error message SHALL name the offending member, and the effort when the effort is invalid.

#### Scenario: Completion by someone who is not a member

- **GIVEN** the members Ana and Ben
- **AND** a completion of "dishes" with effort 1 by Zoe, who is not a member
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Zoe"

#### Scenario: Opt-out by someone who is not a member

- **GIVEN** the members Ana and Ben
- **AND** an opt-out of "dishes" by Zoe, who is not a member
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Zoe"

#### Scenario: Effort below 1

- **GIVEN** the members Ana and Ben
- **AND** a completion of "dishes" by Ana with effort 0
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Ana" and the number 0

#### Scenario: Effort above 5

- **GIVEN** the members Ana and Ben
- **AND** a completion of "dishes" by Ana with effort 6
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Ana" and the number 6

#### Scenario: Effort that is not a whole number

- **GIVEN** the members Ana and Ben
- **AND** a completion of "dishes" by Ana with effort 2.5
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Ana" and the number 2.5

#### Scenario: Completion time that is not a valid instant

- **GIVEN** the members Ana and Ben
- **AND** a completion of "dishes" by Ana with effort 1 whose time is not a valid instant
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Ana"

#### Scenario: Member listed twice

- **GIVEN** the members Ana, Ben and Ana again
- **WHEN** the assignee of "dishes" is determined
- **THEN** the input is rejected with an error whose message contains "Ana"
