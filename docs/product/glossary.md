# Glossary

One term per concept. Use these words in specifications, code, tests and reviews; avoid the synonyms.

| Term | Definition | Avoid |
| --- | --- | --- |
| **Household** | The people who share chores; the product's top-level group. | group, home, flat, team |
| **Member** | A person in a household. | user, flatmate, participant |
| **Admin** | A member who may send invites and create and edit chores. | owner, manager |
| **Invite** | A link that lets someone join a household. | invitation code |
| **Chore** | Something that recurs and is done by one member at a time. | task, job, duty |
| **Interval** | How long after its last completion a chore is due again. | frequency, period, recurrence |
| **Effort** | The points, a whole number from 1 to 5, a chore is worth. Set by an admin, the same for every member. | weight, cost, score |
| **Total effort** | The sum of the effort credited to a member, plus absence adjustments, since they joined. | balance, score, karma |
| **Due** | A chore whose interval has elapsed since its last completion. | pending |
| **Overdue** | A chore still not done 24 hours after it became due. | late |
| **Turn** | The duty of one member to do the next occurrence of one chore. | assignment |
| **Assignee** | The member whose turn it is. | owner, responsible |
| **Eligible** | A member who has not opted out of a chore and is not absent. | available |
| **Completion** | The record that a member did a chore, with the chore's effort at that time. | check, log entry, done |
| **Skip** | The assignee declines this turn; it goes to the next eligible member. | pass |
| **Hand over** | The assignee gives this turn to a member of their choice. | swap, transfer |
| **Opt out** | A member asks never to be assigned a given chore. | exclude, unsubscribe |
| **Absence** | A dated period when a member is away: no turns, no reminders, and their total effort is paused. | holiday, vacation, leave |
| **Reminder** | A push notification sent to the assignee when a chore is due, or to the whole household when it is overdue. | alert, notification (in the domain) |
