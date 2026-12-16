[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Booking links

Open **Calendar → Booking links** to let an external contact book a meeting without a Nextcloud account. You decide which hours to offer. Calendar checks busy times, handles confirmation and writes the event.

## Offer times

1. Select **New booking link**. Give the meeting a name and a short description. Choose a duration and location. If Talk is enabled, you can request a video room for a confirmed booking.
2. In **Availability**, choose one date, a date range or a weekly schedule. For a lunch break, add separate morning and afternoon windows.
3. In **Calendar and sharing**, select a writable destination calendar. Include any additional calendars that should block busy times.
4. Set the start interval, minimum notice, booking horizon, buffers and daily limit. For a meeting that can begin at 09:15, choose an interval that includes that start time.
5. Leave listing on the public appointments page off if you only plan to share the link directly. Create the link and check the available times on a specific date.

[![The organiser checks available start times for a 30-minute introduction](screenshots/appointment-links.png)](screenshots/appointment-links.png)

A highlighted day follows your scheduling rules. It may already be fully booked. Select the date to request the actual free slots from Calendar.

## Share a link

Select **Open as visitor** to check the booking page. Use **Copy link** or customise the text under **Invitation**. You can copy that text into an email or a chat message. You choose the recipient and send the invitation yourself.

Anyone who receives the link can forward it. Leaving a page out of the public directory does not restrict it to a particular recipient. Check the organiser name, description, location and calendar settings before sharing.

## What the guest sees

[![A guest can pick a date, time zone and available time](screenshots/guest-booking.png)](screenshots/guest-booking.png)

1. The guest selects a time zone, date and free slot.
2. The guest enters a name and email address and submits the request.
3. Calendar sends a confirmation link. The guest opens it to complete the booking.
4. Calendar checks availability again. On confirmation, the meeting appears on the calendar and the guest receives a calendar file.

The free-slot response provides start and end times. The public page includes the organiser and meeting details, scheduling rules and some technical calendar identifiers. Avoid placing private information in public fields.

## Change or withdraw a link

**Edit** updates the rules at the same address. To create a separate schedule, duplicate the link. To stop new requests, use **More options → Revoke link**. Revoking the link leaves confirmed meetings in the calendar.

## Before inviting external guests

Use an externally reachable HTTPS address, a working sender and a monitored organiser mailbox. Test the confirmation flow and the calendar entry from outside the organisation before sharing widely.

[View the mobile booking page](screenshots/mobile-booking.png) · [Return to the workspace](workspace.md)
