# Weeha Full-Stack Tech Challenge

Thanks for taking the time to do this. We've kept it short and focused so it respects your evenings.

## The role

You're applying to be a **Full-Stack Product Engineer** at Weeha - building features end-to-end across our Next.js web app and NestJS backend. This challenge is a small slice of the kind of work you'd do day one.

## Time

**Target: 4–6 hours.** Hard cap at 8. If you hit the cap, stop and submit what you have - we'd rather see clean, finished slices than rushed scope.

## What's in this repo

A minimal monorepo starter so you can focus on the feature, not the boilerplate:

- `apps/api` - NestJS + Prisma + SQLite, with `Service` and `Booking` models and seed data already wired up
- `apps/web` - Next.js + Tailwind + React Query + Formik+Zod, with a typed fetcher and a header user-switcher (no real auth)
- `README` sections below documenting the patterns the codebase already uses

Run it:

```bash
npm install
npm run db:setup   # runs prisma migrate + seeds
npm run dev        # starts api on :3001 and web on :3000
```

### The landing page (`/`)

The screen you land on is a **starter smoke-test**, not a dashboard or part of the feature spec. It exists to confirm the API, React Query, and user-switcher are wired up correctly by listing the seeded services and bookings. Feel free to replace, repurpose, or delete it - we won't grade you on it.

The user-switcher in the top-right of the web app lets you flip between "Business" and a few seeded clients via a `?as=` query param. That's how you simulate the two user perspectives - **no login required, do not build auth**.

## What you'll build: Booking Waitlist

A salon's calendar fills up. When a client tries to book a slot that's already taken, they should be able to **join a waitlist** for that time. The business can review the waitlist and convert an entry into a confirmed booking whenever they decide a slot is available.

Think of how Fresha or Timely handle this.

Your task is to create a few new flows which will:

- Allow a client to book a service for an available timeslot, or select a timeslot to join the waitlist
- Allow a client to view their waitlist items
- Allow a business user to view a list of waitlist items
- Allow a business to convert a waitlist item into a booking

### Client experience

- A "book" page where a client picks a service and a date+time
- If that exact slot is already booked, prompt to **join the waitlist** (name, phone, optional notes)
- A "my waitlist" view - list of their own pending entries with the ability to cancel

### Business experience

- A waitlist dashboard listing pending entries
- Filter or group by date and/or service
- A "convert to booking" action on each entry creates a real `Booking`, marks the entry `fulfilled`
- **Bonus:** highlight entries whose requested slot has since freed up (e.g. the original booking was cancelled)

### What you build

- A Prisma model + migration for `WaitlistEntry` (status: `pending` | `fulfilled` | `cancelled`)
- A NestJS module: controller + service + DTOs (create, list with filters, cancel, convert-to-booking)
- Next.js pages/components for the three flows above (client book, client waitlist, business waitlist)
- Form validation, loading + empty states, basic responsive layout
- At least **one** automated test you think is worth writing - your call on which layer. Explain _why_ you picked it in your README.

### Out of scope

Real auth, payments, email/SMS (use `console.log` where a notification would fire), React Native, staff assignment, recurring bookings, multi-tenant business accounts.

## How we'll evaluate it

| Area                     | What good looks like                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| **Full-stack execution** | The feature works end-to-end. Schema, API, and UI fit together without seams showing.                                   |
| **Code quality**         | Small focused files, sensible naming, types used well, no `any` casts hiding problems.                                  |
| **Product judgement**    | You made sensible UX decisions for gaps in the brief, and the result feels usable.                                      |
| **UI craft**             | Clean, consistent layout. Loading/empty/error states handled. Doesn't need to be beautiful, but should look considered. |
| **AI workflow**          | You used AI tools well - leaned on them for speed, overrode them when they were wrong, can articulate where.            |
| **Communication**        | Your README and AI writeup are short, clear, and honest about tradeoffs.                                                |

We are **not** evaluating: years of experience, exhaustive test coverage, perfect commit history, or whether you finished the bonus.

## AI usage - required

We use **Claude** heavily at Weeha and expect you to as well. Use Claude however you like - autocomplete, agent mode, chat, generating whole files. Other AI tools are fine alongside it, but Claude is what we work with day-to-day.

Submit an `AI_WORKFLOW.md` (~300–500 words) covering:

- Which Claude tools/modes you used and how
- One thing Claude got right that saved you real time
- One thing Claude got wrong and how you noticed / fixed it
- One representative prompt + the output you got back (the more honest, the better - we'd rather see a real example than a polished one)

We're looking for **judgement**, not whether you wrote every character yourself.

## What to submit

1. Push your work to a **private** GitHub repo and add `@leightonkuchel` as a collaborator
2. Reply to the email thread with:
   - The repo link
   - Rough hours spent
   - Anything you want to flag before we read it

## What happens next

We review within 3 business days. Regardless of the outcome, we'll book a **45 min technical walkthrough call** where you take us through:

- Your code and the decisions behind it
- How you used Claude (live demo welcome)
- What you'd build next with more time

That call is the technical interview - relax, it's a conversation, not a quiz.

## Patterns the starter follows

A quick tour so you can match style without guessing:

- **Backend services** wrap Prisma calls; controllers stay thin and only handle HTTP
- **DTOs** use `class-validator` + `class-transformer` and are decorated with `@ApiProperty()` for Swagger
- **Frontend API calls** go through a typed `Fetcher` in `apps/web/src/services/`, wrapped in a `XxxService` namespace
- **React Query** is used for all server state - use `useSafeQuery` / `useSafeMutation` wrappers, not the raw hooks
- **Forms** use Formik + Zod
- **Styling** is Tailwind; conditional classes via `cn()` from `@/utils/cn`

You don't need to follow every convention - but if you deviate, mention why in your README.

## Questions?

Email us. We'd rather answer a clarifying question than have you guess and burn time.

Good luck, and have fun with it.
