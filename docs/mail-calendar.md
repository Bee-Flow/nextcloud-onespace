# Mail and Calendar in OneSpace

OneSpace 2026.1229.1 includes both views in the same Nextcloud app and installation archive. Choose **Mail** or **Calendar** in the app bar. Opening a meeting from **My day** takes you to the matching occurrence in Calendar. An open event editor is protected when navigating. If someone else saves first, copy any unsaved edits and reopen the event before applying them. To split a series, choose a regular occurrence. An extra date outside the recurrence rule can be edited individually. When a series is split, the successor is created before the original is shortened. If a network interruption makes the outcome uncertain, inspect both series before retrying. Only events returned by the user's own CalDAV query can open.

* **Calendar** uses Nextcloud DAV directly. Users can create, edit and delete appointments without installing Mail or the separate Calendar app. When the Calendar app is enabled for specific groups, OneSpace respects those groups. Set `onespace.calendar.enabled` to boolean false to disable the built-in view. Public booking links and features that depend on the Calendar app still need it.
* **Mail** uses the official Nextcloud Mail app for accounts, delivery, mailbox state and access. Keep it enabled for mail users. OneSpace does not keep another copy of IMAP passwords. Calendar-only use does not start inbox polling.
* The app uses the current installation's URL, user, services and permissions. Talk, contacts and writing tools are optional. Leave `onespace.mail.local_writing` off unless an administrator has verified that only local processing providers can handle those requests. Search never uses a writing provider.

## Moving from the separate workspace

On a staging copy, back up the old app and its data first. While the legacy app (`beeflow_mail`) is active for a user, it keeps its views and OneSpace skips its own mail processing for that user. Let outstanding one-time links expire before switching, allowing up to seven days. Disable the old app without deleting its data. Reload OneSpace and verify both views, individual account access and calendar permissions. Existing mail and calendars stay in place.

OneSpace reads existing preferences, signatures and calendar settings when no OneSpace value is present. New settings go to OneSpace. Automatic contact saving defaults to off for new users. Check existing opt-ins before cutover because old contact suppression hashes are not imported. Once the old app is disabled globally, use `php occ onespace:mail-import <uid>` for each selected mail user. The first successful import fills missing sender priority choices and preserves local changes. Further runs for the same user do nothing, even when the user has since cleared a rule. The old search corpus and private links are not copied. Keep the legacy data until users have confirmed their settings and the rollback window has closed.

## Searching

OneSpace uses Nextcloud's unified search. OneSpace Mail supplies the optional provider and its own authenticated POST search endpoint. No changes are required in the official Mail source, an IMAP host or the OneSpace Bee Flow connector. No query or message is sent to an AI service by this feature. OneSpace excludes the stock Mail client from speculative loading. OneSpace Mail waits for a visible mail view before starting periodic work.

The original Mail search remains available when the local index is off. When enabled, typing searches the local database only. If coverage is incomplete, OneSpace Mail shows a warning and a separate action to search the mail server. That action uses the original search syntax and may connect to IMAP. A search result can open a message through ordinary Mail access. Opening a full message or an attachment can still require the mail server. Other providers in global search and independently opened stock clients have their own network behavior.

Use F3, Ctrl+E or / to focus search. Choose the current folder, the current account or all accounts. Change relevance to date order when needed. Use the arrow keys and Enter for address suggestions. Remove a recognized chip to edit the original query. Examples include `from:"Ada Visser" after:2026-01-01`, `van ewoud vorige week`, `offerte met pdf`, `ongelezen support`, `aan tom gisteren`, `contract 2025` and `afgelopen 30 dagen`. The client supplies its time zone. The unified provider uses UTC. Months without a year resolve to the most recent matching month.

Supported fields include `from:`, `to:`, `cc:`, `subject:`, `has:attachment`, `filename:`, `is:unread`, `is:starred`, `before:`, `after:`, `in:`, `label:` and `account:`. Use double quotes for phrases, a leading minus for exclusion, and AND or OR for combinations. AND binds more tightly. There is no parenthesized expression language. Suggestions come from addresses in the authorized matches. No global address directory is copied. The index normalizes case, accents and whitespace. The preview may therefore differ in capitalization from the original message. Search covers attachment names and MIME types, not attachment contents.

## Architecture and compatibility

* The app targets Nextcloud 35. The fast list and grouped fallback adapters recognize Mail 5.13.x and 6.0.0. The optional index uses Mail 6.0.0 internals and fails closed on other versions. Revalidate Mail account, mailbox, delegation, protocol, message and tag interfaces before widening this check. JMAP and uncached folders remain on the ordinary path. No mailbox.org-specific host, user ID, table prefix or Redis address is required.
* Nextcloud Mail owns IMAP synchronization, UIDVALIDITY, account credentials and message identity. Only the local Mail database is queried by the search API. NewMessagesSynchronized queues a deduplicated mailbox job. IndexJob prioritizes new IDs, reserves space for due retries and scans older gaps in bounded windows. Each batch selects up to 24 messages and groups up to 8 per folder fetch. A prompt job selects up to 12. The worker checks MIME structure for encryption before fetching content. It checks the current mailbox, account, owner, UID, message ID and locks again when saving. Stored documents are keyed by Mail's message row ID. A native move retaining the same ID reuses the body after the destination is checked. A move that creates a new Mail ID can require another body fetch. A UIDVALIDITY check precedes the MIME fetch, including for messages with an ID synthesized by Mail. Independent account links stay isolated.
* The search table stores folded sender, recipient and CC names and addresses, subject, body, file names and types. Live Mail tables provide dates, conversation links, read status, flags, priority, viewer-specific labels, account ownership, delegation and mailbox read permissions. Status changes do not force a new body fetch. Local revocation applies to the next query, including previews and suggestions. Remote permission changes have to reach Nextcloud first. User deletion, message removal and cache-reset events invalidate records. A bounded cleanup sweep removes remaining stale and deleted-account rows. Account removal prevents further matches immediately through the join. Keep maintenance running until cleanup completes or purge before retiring the service.
* Web Locks, BroadcastChannel and per-user, per-installation completion timestamps elect an active tab per round. Without Web Locks a renewable local-storage lease provides best-effort coordination. No message content is put on the channel. The server uses Nextcloud transactional locking per owner and mailbox, including delegates on Mail 6. A distributed cache such as Redis also lets automatic OneSpace Mail polls reuse a recent successful sync. A refresh requested by the user bypasses this cooldown. The official web client retains its own response and schedule. Other browsers without a shared server cache can still perform sequential polls. Mail's own background locks remain authoritative. During a conflict a cached list stays readable and retries are staggered.
* The optional CLI poller rotates through up to 32 initialized inboxes. It uses Mail's protocol connectors for new messages, flag changes and vanished UIDs, observes active locks and backs off with jitter after failures. It does not initialize uncached folders. The native Mail schedule continues to cover inactive folders. OneSpace Mail honors the existing background-folder preference. Periodic counter checks and manual refresh can still request IMAP status. The test IMAP server advertised IDLE, CONDSTORE and QRESYNC after login. The worker relies on Mail's negotiated capabilities and recovery logic. It does not run a permanent IDLE session. The [mailbox.org overview](https://kb.mailbox.org/en/business/custom-domains/overview-mailserver/) discusses IMAP IDLE. It does not establish which extensions every endpoint negotiates. No live mailbox.org account was probed. Check actual provider capabilities and the [Nextcloud Mail administration guide](https://docs.nextcloud.com/server/stable/admin_manual/groupware/mail.html) before tuning a different installation.

## Staging procedure

1. Back up the app, configuration and database consistently. Rehearse restore on an isolated instance. Verify encrypted database volumes, database logs, temporary files, replicas and backups. The database must be able to read indexed text. Nextcloud file encryption alone does not encrypt these tables. The encrypted_storage flag records an administrator's confirmation and cannot enable or verify encryption. Keep debug SQL, parameter capture, request-body logs and query-string logging off. Global search is separately opt-in because it uses the standard Nextcloud search URL.
2. Keep the official Mail app enabled. Verify the archive checksum, place the extracted onespace directory under custom_apps and run the site's standard Nextcloud upgrade. Fresh installs use the ordinary app enable operation. The migration adds osm_search and osm_counts with the configured prefix. The migration initializes a missing filter start time, so past mail is not processed as newly received. Existing values are preserved. Check file locking, PHP memory limits, clock sync, database space and cron. Both search flags default to false.
3. Only on a staging installation with suitable storage, run as the Nextcloud service user. The examples assume the Nextcloud root. Pause indexing workers during index creation. PostgreSQL administrators may install pg_trgm beforehand. OneSpace Mail does not install extensions. Allow time for GIN creation and concurrent write blocking.

```sh
php occ config:system:set onespace.mail.search.encrypted_storage --type boolean --value true
php occ config:system:set onespace.mail.search.enabled --type boolean --value true
php occ onespace:mail-search prepare
php occ onespace:mail-search status
php occ onespace:mail-search run --batches=10
php occ onespace:mail-search status
```

4. Repeat small batches while checking backlog and load. A zero selection can mean contention, an inactive retry window or a completed scan. Inspect status and allow the next reconciliation pass. Configure Nextcloud cron for normal periodic work. IndexJob's minimum interval is 30 seconds. Actual frequency depends on the scheduler. For a sub-minute inbox target, schedule `php occ onespace:mail-search poll` every 30 seconds on one worker, measure actual completion time and keep cron running. The poll operation also indexes a batch. It honors `app.mail.background-sync-interval=-1`. Standard five-minute cron alone cannot guarantee a 60-second target. Large installations, slow connections and backlogs need separate sizing.
5. Optionally enable the global provider with `php occ config:system:set onespace.mail.search.unified --type boolean --value true`. Reload clients. Verify search, partial coverage, provider links, revocation and the retention policy. The provider returns subject and sender only. The original Mail provider can also appear.
6. Monitor `php occ onespace:mail-search status`. Documents, skipped rows, failures, eligible pending rows, lock ages in seconds and aggregate metrics contain no message text. Pending counts reflect database eligibility before per-user app checks. Lock ages can include stale timestamps. Samples count events, total and peak summarize values, durations use milliseconds. IMAP counters count instrumented application operations, not individual IMAP protocol commands. The app does not instrument other clients. Retries increase up to a daily recovery interval for persistent message failures. Skipped encrypted messages and estimated or decoded bodies above 8 MB are excluded from search. Signed messages use their complete size for this limit. A chunk is split when the aggregate body estimate exceeds 8 MB. Review skipped counts during rollout.

## Disable and recovery

Stop the dedicated poller and drain indexing jobs. Disable global and local search, then reload clients. The ordinary Mail routes remain available.

```sh
php occ config:system:set onespace.mail.search.unified --type boolean --value false
php occ config:system:set onespace.mail.search.enabled --type boolean --value false
```

To remove all local search documents and reset indexing cursors after disabling search, use `php occ onespace:mail-search purge --confirm`. This deletes the index contents for every user. It leaves original mail untouched. Retained backups and database logs follow the operator's retention policy. To rebuild, verify the storage controls and repeat staging preparation and bounded batches. For a complete application rollback, restore the matching pre-upgrade app and database backup together in a maintenance window. Avoid downgrading an installed Nextcloud app in place.

## Local measurements

All numbers below use synthetic data on this workstation. Pairs are median / p95 in milliseconds. There was no production deployment or indexing. One warm-up was discarded. With 10 samples the nearest-rank p95 is the slowest sample. These short tests are sizing signals.

| Synthetic PostgreSQL 16 corpus | Sequential substring | Simple FTS prefix GIN | pg_trgm GIN | Full search service, warm |
| --- | ---: | ---: | ---: | ---: |
| 20,000 | 7.79 / 25.04 | 0.05 / 0.09 | 0.16 / 3.65 | 25.68 / 28.14 |
| 100,000 | 36.92 / 56.81 | 0.33 / 1.42 | 1.09 / 4.45 | 14.39 / 14.87 |
| 500,000 | 485.16 / 679.20 | 5.89 / 8.10 | 7.27 / 7.48 | 113.88 / 117.41 |


The microbenchmark counts matching documents in three of six accounts across 126 folders, using 20 measured samples. The service test includes authorization, ranking, hydration and a 40-item page with 10 warm samples. It uses session-local synthetic database tables. The cold service samples were 51.47, 89.17 and 643.07 ms. Cold coverage at 500,000 exceeds the 300 ms target. A completed coverage check can be reused for 20 seconds. The key includes the viewer, folder state and highest message ID. Result rows and permissions are checked again on every query.

On PostgreSQL, pg_trgm gives fast infix matching and permits approximate matching after a single unmatched word of at least five characters. Simple FTS is faster for many prefix searches and is the fallback without pg_trgm. Quoted phrases and very long documents use literal matching to avoid vector limits. MySQL and SQLite use portable escaped substring predicates. The PostgreSQL numbers do not predict performance on those systems. Broad searches, short strings, phrases and additional filters can be slower.

The original two-account, 18-folder fixture on Nextcloud 35.0.3 and Mail 6.0.0 took 2,629 / 2,986 ms for the full-body IMAP search and 179 / 235 ms for local HTTP search. The native inbox route took 224 / 247 ms and the cached inbox 160 / 231 ms. These are paired development measurements before embedding the client. The following measurements come from a different stack and include the integrated OneSpace client on Nextcloud 35.0.4 with Mail 6.0.0, PostgreSQL 16, pg_trgm, Redis, APCu and a local IMAP server.

| Operation, 10 samples | Median (ms) | p95 (ms) |
| --- | ---: | ---: |
| Search service | 24 | 25 |
| Signed-in search request | 51 | 56 |
| Input through rendered results, including two animation frames | 116 | 117 |
| Warm inbox paint | 83 | 100 |
| Cached folder paint | 83 | 83 |
| HTTP search including basic authentication on each request | 408 | 476 |

Visible results missed the strict 100 ms goal and repeated basic authentication exceeded 300 ms. The signed-in request, inbox and folder met their respective targets. A synthetic new arrival was searchable after 1,457 ms in a single trial. This is not a delivery percentile or a guarantee. A flag change and a second batch reused the body. Removing the message excluded it from results. Typing against the complete index triggered zero Mail message searches. In a simulated two-round browser test, 1, 3, 5 and 10 tabs requested 2, 6, 10 and 20 polls respectively before coordination and two polls in each configuration afterwards. The test also exercises a slow response, failure, shared backoff and takeover.

In a separate run under higher workstation load, 2,585 documents were indexed with zero pending, failed or skipped. Median / p95 in milliseconds was 61 / 85 for the service, 65 / 85 for the signed-in request, 147 / 233 through visible results, 150 / 385 for inbox paint and 115 / 218 for folder paint. Basic-auth search took 1,204 / 1,941. Both navigation targets were missed at p95 in this run. The same zero remote search check passed. The two runs are observations under different loads and cannot be used to attribute the difference to a code change.

## Validation and release checks

Use disposable data only. Run `npm ci`, `npm run lint`, `npm test` and `npm run package` from the repository root with Node 24 and Playwright Chromium installed. Validate the archive with `sha256sum --check onespace.tar.gz.sha256`. The mail tests cover query interpretation, response ordering, compatibility, keyboard controls, accessibility and coordination. The scripts under `mail/tests/search` include destructive fixture checks and the scale harness. Never point them at a live instance. The optional browser tests `mail/e2e/calendar.mjs` and `mail/e2e/workspace.mjs` require a disposable loopback Nextcloud, a seeded test account and the environment variables `ONESPACE_TEST_URL`, `ONESPACE_TEST_USER` and `ONESPACE_TEST_PASSWORD`.

Local checks included an upgrade from 2026.1228.1, a DAV-only calendar, a legacy preference import, delegated and revoked access, interrupted indexing, mail actions and fresh PostgreSQL, MySQL 8.4 and SQLite installations. PostgreSQL also ran without pg_trgm. The alternate database tests check behavior, not performance parity. Repeat delivery, ACL, lock, recovery, browser and load measurements with representative staging traffic before rollout. Network latency, provider extensions, cache settings, body sizes and cron frequency can materially change these results.
