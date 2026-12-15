[OneSpace](../README.md) / [Screenshots](screenshots.md)

# Appointment links

> This guide describes the development build. The guest flow uses Nextcloud Calendar. The screenshots use fictional data.

Use **Appointment links (Afspraaklinks)** to let an external contact book a meeting without a Nextcloud account. You decide which hours to offer. Calendar checks busy times, handles confirmation and writes the event. The process uses scheduling rules and does not require an AI service.

## Offer times

1. Select **New booking link (Nieuwe boekingslink)**. Give the meeting a name and a short description. Choose a duration and location. If Talk is enabled, you can request a video room for a confirmed booking.
2. In **Availability (Beschikbaarheid)**, choose one date, a date range or a weekly schedule. For a lunch break, add separate morning and afternoon windows.
3. In **Calendar and sharing (Agenda en delen)**, select a writable destination calendar. Include any additional calendars that should block busy times.
4. Set the start interval, minimum notice, booking horizon, buffers and daily limit. For a meeting that can begin at 09:15, choose an interval that includes that start time.
5. Leave listing on the public appointments page off if you only plan to share the link directly. Create the link and check the available times on a specific date.

[![The organiser checks available start times for a 30-minute introduction](screenshots/appointment-links.png)](screenshots/appointment-links.png)

A highlighted day follows your scheduling rules. It may already be fully booked. Select the date to request the actual free slots from Calendar.

## Share a link

Select **Open as visitor (Open als bezoeker)** to check the booking page. Use **Copy link (Link kopiëren)** or customise the text under **Invitation (Uitnodiging)**. You can copy that text into an email or a chat message. You choose the recipient and send the invitation yourself.

Anyone who receives the link can forward it. Leaving a page out of the public directory does not restrict it to a particular recipient. Check the organiser name, description, location and calendar settings before sharing.

## What the guest sees

[![A guest can pick a date, time zone and available time](screenshots/guest-booking.png)](screenshots/guest-booking.png)

1. The guest selects a time zone, date and free slot.
2. The guest enters a name and email address and submits the request.
3. Calendar sends a confirmation link. The guest opens it to complete the booking.
4. Calendar checks availability again. On confirmation, the meeting appears on the calendar and the guest receives a calendar file.

The free-slot response provides start and end times. The public page includes the organiser and meeting details, scheduling rules and some technical calendar identifiers. Avoid placing private information in public fields.

## Change or withdraw a link

**Edit (Bewerken)** updates the rules at the same address. To create a separate schedule, duplicate the link. To stop new requests, use **More options → Revoke link (Link intrekken)**. Revoking the link leaves confirmed meetings in the calendar.

## Before inviting external guests

The preview was tested with Nextcloud 35.0.3 and Calendar 6.7.1 using a private test mail server. For real guests, use an externally reachable HTTPS address, a working sender and a monitored organiser mailbox. Test the confirmation flow and the calendar entry from outside the organisation before sharing widely.

[View the mobile booking page](screenshots/mobile-booking.png) · [Return to the workspace](workspace.md)
