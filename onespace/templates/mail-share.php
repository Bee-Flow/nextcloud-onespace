<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
?>
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="referrer" content="no-referrer">
	<meta name="robots" content="noindex,nofollow,noarchive">
	<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'">
	<title>One-time message · OneSpace Mail</title>
	<link rel="stylesheet" href="<?php p($_['stijl']); ?>?v=20261229">
	<script type="module" nonce="<?php p($_['cspNonce']); ?>" src="<?php p($_['script']); ?>?v=20261229"></script>
</head>
<body>
	<main data-token="<?php p($_['requesttoken']); ?>" data-open="<?php p($_['neem']); ?>">
		<header><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v4"/></svg> OneSpace Mail</header>
		<h1 tabindex="-1">One-time message</h1>
		<p id="uitleg" role="status">Open this link in a browser with JavaScript enabled.</p>
		<div id="codevak" hidden>
			<label for="code">Separate code</label>
			<input id="code" type="password" maxlength="64" spellcheck="false" autocomplete="off" autocapitalize="off">
		</div>
		<p id="fout" role="alert"></p>
		<button type="button" id="open" hidden>Open message</button>
		<section hidden>
			<p id="naam" dir="auto" hidden></p>
			<button type="button" id="download" hidden>Download file</button>
			<textarea readonly dir="auto" rows="5" spellcheck="false" autocomplete="off" aria-label="Contents"></textarea>
			<div><button type="button" id="kopie">Copy</button><button type="button" id="wis">Clear</button></div>
		</section>
	</main>
</body>
</html>
