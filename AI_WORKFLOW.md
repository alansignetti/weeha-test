# AI workflow

## Tools and modes

I used **Claude Code (agent mode)** inside VS Code for most of this challenge — a single chat session, model was Claude Opus 4.7. The agent was driving file edits and running scripts directly through tool calls (Read, Edit, Write, Bash, Prisma migrate, vitest). I used it for:

- Scaffolding the NestJS module (controller + service + DTOs) by example, matching the patterns from the existing `booking/` module.
- Generating the Formik+Zod form bodies.
- Pulling Weeha's brand palette: I asked it to extract the exact hex codes from the real site. It fetched the Webflow CSS file, grep'd the `--brand--*` custom-property block, and gave me the cream/navy/salmon scale that I dropped into `tailwind.config.ts`.

Before jumping into the implementation, I also asked Claude to ask me questions back about the architecture (data model choices, how the user switcher should work, where to put validation, etc.) instead of just picking an approach. That back-and-forth helped me lock decisions early instead of finding them halfway through the code.

I'm a frontend dev with no prior NestJS experience, so I also used Claude as a tutor to understand how DTOs and prisma work. 

## Where Claude saved me time

The **convert-to-booking transaction**. I described the requirement ("create a booking from the waitlist entry, mark the entry fulfilled, and make sure the two can't drift apart"), and Claude wrote the version that re-checks for a booking conflict at conversion time *and* wraps the two writes in `prisma.$transaction([...])`. The re-check is the part I would have missed on a first pass — between when an entry is created and when the business clicks "convert", someone else could have booked the slot. That extra `findFirst` saved a real bug.

## Design decisions I pushed back on

For the **convert-to-booking action**, Claude originally suggested a confirmation modal before firing the mutation. I decided a toast was a better fit — less friction for the business owner, who is going to do this many times a day, and it keeps the flow on one screen. The toast is also dismissible, so it doesn't block the rest of the UI. A natural follow-up feature would be an "undo" / revert action on the toast itself, so a mis-click can be rolled back without digging through the records.

Another thing I asked for was a way to **highlight conflicts on the business owner view** — for example, when there are two waitlist entries on the same date and time, the rows should stand out (a border, a colored ring, something visual) so the owner can spot the collision at a glance instead of reading the times.

## Where Claude got it wrong

In `waitlist.service.ts`, Claude left the `.filter` / `.map` callbacks un-annotated, relying on Prisma's inferred types. `tsc` was happy, but my IDE flagged every callback param as implicit `any`. I had to add the types by hand.

Claude shipped the toast with sonner's defaults — auto-dismiss only, no way to close it sooner. I had to ask for click-to-dismiss.

On `/book`, the waitlist-join flow redirected to `/my-waitlist` on success but the book-confirm flow didn't. Result: you'd click "Book this slot", get the success toast, the bookings query refetched, the slot was now correctly taken, and the form flipped to "Join waitlist" mode for the same slot you'd just booked. Looked broken. The fix was one line (mirror the redirect).

A smaller miss: on the first `/book` snapshot, the user-provider rendered as "business" before Next.js's router had hydrated `?as=client-amelia`. Claude initially treated this as a bug rather than a known Pages-Router quirk — a second snapshot a moment later showed the correct state. Before shipping for real I'd want it to add a `router.isReady` guard in the user-provider.

## Representative prompt and the response

> "I need a NestJS service method `convertToBooking(id)` that: looks up the waitlist entry; throws if it's not `pending`; throws if there's now a confirmed booking at the same `(serviceId, startTime)`; otherwise creates the booking (endTime derived from service.durationMinutes) and marks the entry `fulfilled`. Wrap the two writes so they can't drift. Style should match the existing `booking.service.ts`."

The output was almost the final version of `convertToBooking` — same shape as the booking service, throwing `NotFoundException` / `BadRequestException` from `@nestjs/common`, computing `endTime` from `service.durationMinutes`, and using `prisma.$transaction([booking.create, waitlistEntry.update])` for the two writes. The only change I asked for was to log a notification stub (`console.log`) inside the method, following the brief's "use console.log where a notification would fire" line. I dropped the result in, ran the test, and moved on.
