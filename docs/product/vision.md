# Vision

whose-turn keeps track of whose turn it is for the chores a household shares, and shares the effort fairly between its members.

Terms in **bold** are defined in the [glossary](glossary.md).

## Problem

People who share a home (flatmates, couples, families) argue about or forget whose turn it is to do a **chore**. Nobody remembers who did it last, so the same people end up doing more, which causes friction. **Chores** that come round rarely, such as deep-cleaning the fridge or changing a filter, are simply forgotten.

Today this is handled from memory only.

## Users and roles

A **household** is a small group of people, typically 2 to 6, who share chores.

| Role | May |
| --- | --- |
| **Member** | See every chore, who the **assignee** is and when it is **due**; record a **completion** for themselves or for another member; **skip** or **hand over** their **turn**; **opt out** of a chore; declare an **absence**. |
| **Admin** | Everything a member may do, plus create the household, send **invites**, and create and edit chores (name, **interval**, **effort**). |

The first users are the maintainer's own household. Opening the product to other households is a later concern.

## How turns are shared

1. Each chore has an **effort** in points, a whole number from 1 to 5, set by an admin. It is the same for every member.
2. Each chore has an **interval**. It becomes **due** that long after its last **completion**.
3. The next **turn** of a chore goes to the **eligible** member with the lowest **total effort** across all chores. On a tie, it goes to the member who did this chore longest ago, or never.
4. A **completion** credits the member who actually did the chore with the chore's effort at that time. Changing a chore's effort later does not change past completions.
5. A **skip** credits nobody and gives the turn to the next eligible member. A **hand over** gives the turn to a member the assignee chooses. Whoever then does the chore is credited.
6. A member may **opt out** of any chore without an admin's approval, and the household sees it. A chore must always keep at least one member who has not opted out.
7. Total effort counts from the day a member joins, and nothing expires. A new member starts at the household's lowest total effort.
8. During an **absence** a member is not given turns and receives no **reminders**. When it ends, their total effort rises by the average effort the present members were credited with during the absence, so they come back neither behind nor ahead.

## Outcomes

- Chores, including infrequent ones, are no longer forgotten.
- Nobody feels they do more than their share, including members who opted out of some chores and make up for it with others.

We would notice it through:

- few **overdue** chores;
- balanced total effort across members.

## Scope

In:

- households, members, admins and invites;
- recurring chores with an interval and an effort;
- assigning turns by total effort, with skip, hand over, opt out and absences;
- recording completions, for oneself or for another member;
- a **reminder** to the assignee when a chore is due, and to the whole household when it is overdue (24 hours after it was due).

## Non-goals

- Splitting expenses.
- Shopping lists.
- Points, rewards or other gamification beyond effort.
- Calendar integration.
- One-off chores without an interval.
- Native mobile apps.

## Constraints

- **Platform**: a mobile-friendly web app installable on a phone (PWA), mainly for Android. Reminders are Web Push notifications.
- **Sign-in**: a link sent by email, with no passwords. Joining a household works only through an invite.
- **Data and privacy**: the maintainer hosts the product. It stores only members' names, email addresses and chore history. There are no ads or tracking.
- **Budget**: hosting fits a free or near-free tier.
- **Stack** (to be recorded in an ADR by the first change): TypeScript; SvelteKit; Cloudflare Workers, D1 and Cron Triggers; Web Push; Resend for sign-in emails; Vitest and Playwright.
- **Way of working**: Fonderie's conventions, with every check run by `just ci`.

## Open questions

- Must the receiving member accept a hand over, and can a turn be handed over to a member who opted out of that chore?
- What happens when a chore has no eligible member, because everyone left is absent or opted out?
- Can a member belong to more than one household?
- How does a member leave a household, and how do an admin remove a member? What happens to their completions?
- How long is data kept, and how can a member delete their data? (The maintainer is in the EU, so the GDPR applies once other households join.)
- Can there be several admins, and can admin rights be passed on?
