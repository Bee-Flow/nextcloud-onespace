<?php

declare(strict_types=1);

// SPDX-License-Identifier: AGPL-3.0-or-later

namespace OCA\OneSpace\Mail\Service\Filter;

/** Woordenlijsten van de filters, bij elkaar zodat ze makkelijk bij te stellen zijn. */
class Woorden {
	/** Druk, betaling en lokmiddelen. Per groep telt één treffer. */
	public const DRUK = [
		'account' => '/account (is |wordt |has been |will be |was )?(tijdelijk )?(geblokkeerd|beperkt|opgeschort|gedeactiveerd|blocked|suspended|limited|restricted|deactivated|locked|terminated)|verify your (account|identity|mailbox)|(verifieer|bevestig|valideer|update) (uw|je) (account|identiteit|gegevens|mailbox|betaalgegevens|rekening)|confirm your (account|identity|password|billing)|unusual (sign.?in|activity|login)|ongebruikelijke (activiteit|inlogpoging)|mailbox (is )?(vol|full|bijna vol)|(storage|quota|opslag)\S* (limit|is full|overschreden|exceeded)|wachtwoord (verloopt|is verlopen)|password (expires|has expired|expiration|will expire)|keep (your )?(current|same) password|huidige wachtwoord behouden/iu',
		'dringend' => '/binnen (24|48|72) uur|within (24|48|72) hours|laatste (waarschuwing|herinnering|kans|aanmaning)|final (warning|notice|reminder)|onmiddellijk (actie|handelen|reageren)|immediate action|act now|immediately|urgent action|dringend|zo snel mogelijk anders|to avoid (suspension|interruption|termination|closure)|om (blokkering|afsluiting|opschorting|extra kosten) te voorkomen/iu',
		'betalen' => '/nieuw(e)? (rekeningnummer|bankrekening|bankgegevens|iban)|(rekeningnummer|bankgegevens|iban) (is|zijn) (gewijzigd|veranderd)|new bank(ing)? (details|account)|bank details have changed|overboeking (doen|uitvoeren) vandaag|wire transfer|western union|moneygram|bitcoin|btc wallet|crypto ?(wallet|investment|belegging)|usdt|ethereum/iu',
		'kaarten' => '/gift ?cards?|cadeau ?(kaarten|bonnen|kaart)|itunes cards?|steam cards?|google play cards?/iu',
		'geld' => '/\b(erfenis|inheritance|beneficiary|next of kin|nalatenschap)\b|(million|miljoen) (us )?(dollars?|euro|usd|gbp|pounds)|unclaimed (funds|prize)|lottery|loterij(prijs)?|gewonnen prijs|you (have |\'ve )?won|u heeft gewonnen|je hebt gewonnen|claim your (prize|reward|gift)|claim (uw|je) (prijs|beloning|cadeau)|compensation fund|donation of/iu',
		'chantage' => '/i (have )?(recorded|hacked|infected)|your (webcam|device was|password is)|uw webcam|je webcam|ik heb (je|uw) (apparaat|computer|webcam)|compromising (video|material)|adult (sites?|websites?)/iu',
		'pillen' => '/\b(viagra|cialis|levitra|tramadol|xanax|kamagra)\b|weight loss|afvallen zonder|lose \d+ (pounds|kg|lbs)|penis|male enhancement|\b(casino|free spins|gratis spins|sportsbook)\b|hot (singles|girls)|sexy (singles|vrouwen)|keto gummies|cbd gummies/iu',
		'verdienen' => '/(earn|make) (up to )?[$€£]?\s?\d[\d.,]* ?(\$|€|euro|usd|per|a|daily|weekly)|verdien (tot )?€?\s?\d[\d.,]*|passief inkomen|passive income|work from home|gegarandeerd(e)? (rendement|winst)|guaranteed (profit|returns?|income)|100% (risk|risico)|financial freedom|snel geld|lening zonder bkr|loan (offer|approved)|lage rente lening/iu',
		'seo' => '/(first|1st) page (of|on|in) google|rank(ing)? (your|higher) (site|website|on google)|seo (services|audit|proposal|package)|backlinks?|guest post|web (design|development) (services|company)|app development (company|services)|increase (your )?(website )?traffic|data ?base of|email ?list of|verified leads/iu',
		'pakket' => '/(pakket|zending|parcel|package|shipment) (kon|kan|could|can) ?(niet|not)|(delivery|bezorging) (failed|mislukt)|(invoer|douane|bezorg|verzend)kosten (betalen|openstaand|voldoen)|customs? fee|shipping fee (pending|required)|unpaid (toll|customs|shipping)/iu',
	];

	/** Factuur, inlogcode, levering, reservering: mag nooit vanzelf weg. */
	public const TRANSACTIE = '/\b(factuur|facturen|invoice|rekening|receipt|bon(netje)?|betaling(sbewijs)?|payment|betaald|paid|creditnota|credit note|herinnering|aanmaning|reminder|incasso|direct debit|bestelling|order(bevestiging)?|purchase|aankoop|verzonden|shipped|shipment|zending|pakket|parcel|bezorg\w*|delivery|track ?& ?trace|tracking|retour|refund|terugbetaling|reservering|reservation|booking|boeking|ticket|afspraak|appointment|inlogcode|verificatiecode|bevestigingscode|verification code|security code|beveiligingscode|login code|sign.?in code|one.?time|otp|eenmalige code|toegangscode|2fa|wachtwoord|password|nieuwe login|new (sign.?in|login|device)|abonnement|subscription|verleng\w*|renewal|contract|overeenkomst|offerte|quote|quotation|polis|loonstrook|salaris|payslip|btw|vat|belasting\w*|welkom|welcome|activeer|activate|bevestig|confirm|bevestiging|confirmation|domein\w*|domain|ssl|certificate|betaal\w*|mislukt|failed|storing|incident|alert|security)\b/iu';

	/** Bekende merken: naam in de weergave => domeinen waarvandaan ze echt mailen. */
	public const MERKEN = [
		'rabobank' => ['rabobank.nl', 'rabobank.com'],
		'abn amro' => ['abnamro.nl', 'abnamro.com'],
		'ing bank' => ['ing.nl', 'ing.com'],
		'ing bankieren' => ['ing.nl', 'ing.com'],
		'sns bank' => ['snsbank.nl', 'sns.nl', 'asnbank.nl'],
		'asn bank' => ['asnbank.nl'],
		'knab' => ['knab.nl'],
		'bunq' => ['bunq.com'],
		'postnl' => ['postnl.nl', 'postnl.com'],
		'dhl' => ['dhl.com', 'dhl.nl', 'dhlparcel.nl', 'dhlecommerce.nl', 'dhl.de'],
		'ups' => ['ups.com'],
		'dpd' => ['dpd.nl', 'dpd.com', 'dpd.de'],
		'digid' => ['digid.nl', 'logius.nl'],
		'mijnoverheid' => ['mijnoverheid.nl', 'logius.nl'],
		'belastingdienst' => ['belastingdienst.nl'],
		'cjib' => ['cjib.nl'],
		'paypal' => ['paypal.com', 'paypal.nl', 'paypal.co.uk', 'paypal.de'],
		'microsoft' => ['microsoft.com', 'microsoftonline.com', 'office.com', 'office365.com', 'sharepointonline.com', 'azure.com', 'linkedin.com'],
		'office 365' => ['microsoft.com', 'microsoftonline.com', 'office.com', 'office365.com'],
		'apple' => ['apple.com', 'icloud.com'],
		'icloud' => ['apple.com', 'icloud.com'],
		'netflix' => ['netflix.com'],
		'amazon' => ['amazon.com', 'amazon.nl', 'amazon.de', 'amazon.co.uk', 'amazonaws.com', 'aws.com'],
		'bol com' => ['bol.com'],
		'docusign' => ['docusign.com', 'docusign.net'],
		'dropbox' => ['dropbox.com', 'dropboxmail.com'],
		'google' => ['google.com', 'google.nl', 'youtube.com', 'googlemail.com'],
		'mailbox org' => ['mailbox.org', 'heinlein-support.de'],
		'ics cards' => ['icscards.nl', 'ics.nl'],
		'coinbase' => ['coinbase.com'],
		'binance' => ['binance.com'],
		'klarna' => ['klarna.com', 'klarna.nl'],
		'kvk' => ['kvk.nl'],
		'kamer van koophandel' => ['kvk.nl'],
		'odido' => ['odido.nl'],
		'ziggo' => ['ziggo.nl', 'vodafoneziggo.com'],
	];

	/** Merken waarbij een linktekst naar een ander domein altijd verdacht is. */
	public const GEVOELIG = ['rabobank', 'abn amro', 'ing bank', 'sns bank', 'asn bank', 'knab', 'bunq', 'postnl', 'dhl', 'digid', 'mijnoverheid',
		'belastingdienst', 'cjib', 'paypal', 'netflix', 'docusign', 'ics cards', 'coinbase', 'klarna', 'office 365'];

	public const VERKORTERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'cutt.ly', 'rb.gy', 'rebrand.ly', 't.ly', 'shorturl.at',
		's.id', 'v.gd', 'tiny.cc', 'bl.ink', 'lnkd.in', 'buff.ly', 'qrco.de', 'shorte.st', 'adf.ly', 'urlz.fr', 'u.to', 'short.gy', 'tny.im', 'x.gd'];

	/** Diensten die links in gewone mail omleiden (nieuwsbrieven, beveiliging). */
	public const OMLEIDERS = ['list-manage.com', 'mailchimp.com', 'sendgrid.net', 'mailjet.com', 'mjt.lu', 'hubspotlinks.com', 'hubspotemail.net', 'hs-sites.com',
		'outlook.com', 'urldefense.com', 'proofpoint.com', 'mimecast.com', 'mimecastprotect.com', 'cudasvc.com', 'awstrack.me', 'exacttarget.com', 'sfmc-content.com',
		'mailgun.org', 'mailgun.net', 'sparkpostmail.com', 'rs6.net', 'constantcontact.com', 'klclick.com', 'klaviyomail.com', 'createsend.com', 'cmail19.com',
		'cmail20.com', 'cmail21.com', 'laposta.nl', 'email-provider.nl', 'spotler.com', 'mailplus.nl', 'activehosted.com', 'lt.acemlna.com', 'sendibm1.com',
		'sendinblue.com', 'brevo.com', 'mailerlite.com', 'mlsend.com', 'emarsys.net', 'eloqua.com', 'marketo.com', 'mktoweb.com', 'substack.com', 'beehiiv.com',
		'convertkit-mail.com', 'ck.page', 'customeriomail.com', 'intercom-mail.com', 'zendesk.com', 'google.com', 'linkedin.com', 'salesforce.com', 'postmarkapp.com'];

	public const ENG_BIJLAGE = ['exe', 'scr', 'com', 'pif', 'bat', 'cmd', 'js', 'jse', 'vbs', 'vbe', 'wsf', 'wsh', 'hta', 'ps1', 'msi', 'msp', 'jar', 'lnk', 'iso',
		'img', 'vhd', 'vhdx', 'cab', 'cpl', 'reg', 'scf', 'url', 'ace', 'application', 'appx', 'msix', 'chm', 'xll', 'iqy', 'library-ms', 'search-ms', 'sys', 'dll'];
	public const VREEMDE_BIJLAGE = ['html', 'htm', 'shtml', 'xhtml', 'mht', 'mhtml', 'svg', 'docm', 'xlsm', 'xltm', 'pptm', 'dotm', 'one', 'xlam', 'ppam'];
	public const GEWONE_BIJLAGE = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'gif', 'txt', 'zip', 'mp3', 'mp4', 'csv', 'rtf'];
	public const ARCHIEF = ['zip', 'rar', '7z', 'gz', 'tar', 'arj', 'r00', 'xz'];
	public const WACHTWOORD = '/(wachtwoord|password|passwort|pass ?code|archive pass|zip.?code)\s*(van (de |het )?(zip|bijlage|archief)|for the (zip|attachment|archive)|is|:|=)/iu';
	public const AFMELDEN = '/^\s*(re: ?)?(unsubscribe|afmelden|afmelding|uitschrijven|opt.?out|remove me)\b/iu';
}
