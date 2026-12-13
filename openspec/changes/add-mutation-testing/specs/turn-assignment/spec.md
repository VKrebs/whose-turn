# Spec Delta

## MODIFIED Requirements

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
