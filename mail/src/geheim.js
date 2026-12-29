// SPDX-License-Identifier: AGPL-3.0-or-later
// Zelfstandige ontvangerspagina, zonder de mailapp, telemetrie of externe bronnen.
import { afleiden, codeGeldig, geldigFragment, metBestand, metCode, ontsluit } from './services/geheim.js'

let fragment = location.hash
history.replaceState(null, '', location.pathname)
const element = (id) => document.getElementById(id)
const main = document.querySelector('main')
const titel = document.querySelector('h1')
const sectie = document.querySelector('section')
const inhoud = document.querySelector('textarea')
const uitleg = element('uitleg')
const fout = element('fout')
const code = element('code')
const knop = element('open')
const apart = metCode(fragment)
const bestand = metBestand(fragment)
const download = element('download')
const naam = element('naam')
let downloadUrl = ''
const en = !navigator.language.toLowerCase().startsWith('nl')
const taal = (nl, engels) => en ? engels : nl
let gesloten = false
let timer
let wisOp = 0
document.documentElement.lang = en ? 'en' : 'nl'
document.title = titel.textContent = bestand ? taal('Eenmalig bestand', 'One-time file') : taal('Eenmalig bericht', 'One-time message')
document.querySelector('label').textContent = taal('Aparte code', 'Separate code')
knop.textContent = bestand ? taal('Eenmalig ophalen', 'Retrieve once') : taal('Eenmalig openen', 'Open once')
download.textContent = taal('Bestand downloaden', 'Download file')
download.onclick = () => {
	if (!downloadUrl || gesloten || Date.now() >= wisOp) {
		wis()
		return
	}
	const link = document.createElement('a')
	link.href = downloadUrl
	link.download = naam.textContent
	link.click()
}
element('kopie').textContent = taal('Kopiëren', 'Copy')
element('wis').textContent = taal('Wissen', 'Clear')
inhoud.setAttribute('aria-label', taal('Inhoud', 'Contents'))

/** Wis ook bij weggaan en bij terugkeer uit de navigatiecache. */
function wis() {
	gesloten = true
	clearTimeout(timer)
	fragment = ''
	if (downloadUrl) {
		URL.revokeObjectURL(downloadUrl)
		downloadUrl = ''
	}
	naam.textContent = ''
	naam.hidden = download.hidden = true
	inhoud.value = ''
	code.value = ''
	sectie.hidden = knop.hidden = element('codevak').hidden = true
	fout.textContent = ''
	titel.textContent = taal('Bericht gesloten', 'Message closed')
	uitleg.textContent = taal('De inhoud is van dit scherm gewist. Je kunt dit tabblad sluiten.', 'The contents have been cleared. You can close this tab.')
}

window.addEventListener('pagehide', wis)
document.addEventListener('visibilitychange', () => {
	if (wisOp && Date.now() >= wisOp) {
		wis()
	}
})
element('wis').onclick = wis
element('kopie').onclick = async () => {
	try {
		await navigator.clipboard.writeText(inhoud.value)
		if (!gesloten) {
			element('kopie').textContent = taal('Gekopieerd', 'Copied')
		}
	} catch {
		inhoud.select()
		fout.textContent = taal('Kopieer de geselecteerde tekst zelf.', 'Copy the selected text manually.')
	}
}
if (!window.isSecureContext || !crypto.subtle || window.top !== window.self || !geldigFragment(fragment)) {
	uitleg.textContent = taal('Open de volledige link in een beveiligd browservenster.', 'Open the full link in a secure browser window.')
} else {
	element('codevak').hidden = !apart
	knop.hidden = false
	uitleg.textContent = (apart ? taal('Vul de code in die je apart hebt ontvangen. ', 'Enter the code you received separately. ') : '')
		+ (bestand
			? taal('Na het ophalen werkt deze link niet meer. Je hebt daarna vijf minuten om het bestand op te slaan.', 'Retrieving the file uses up the link. You then have five minutes to save the file.')
			: taal('Na het openen werkt deze link niet meer. De tekst blijft vijf minuten zichtbaar.', 'The link stops working when you open it. The text stays visible for five minutes.'))
}
knop.onclick = async () => {
	if (knop.disabled || knop.hidden || gesloten) {
		return
	}
	if (apart && !codeGeldig(code.value)) {
		fout.textContent = taal('Vul de volledige code in.', 'Enter the full code.')
		code.focus()
		return
	}
	knop.disabled = true
	code.disabled = true
	fout.textContent = ''
	let ontvangen = false
	try {
		const { bewijs, sleutel } = await afleiden(fragment, apart ? code.value : '')
		if (gesloten) {
			return
		}
		const r = await fetch(main.dataset.open, {
			method: 'POST',
			mode: 'same-origin',
			credentials: 'same-origin',
			redirect: 'error',
			cache: 'no-store',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json', requesttoken: main.dataset.token, 'X-Geheim-Open': '1' },
			body: JSON.stringify({ bewijs }),
		})
		if (gesloten) {
			return
		}
		if (r.status === 410) {
			fout.textContent = taal('De link is verlopen, ingetrokken of al gebruikt. Controleer ook de eventuele code.', 'The link expired, was revoked or has been used. Check the code if applicable.')
			return
		}
		if (!r.ok) {
			throw new Error('http')
		}
		ontvangen = true
		const bericht = await ontsluit((await r.json()).pakket, sleutel, bestand)
		if (gesloten) {
			return
		}
		if (bestand) {
			downloadUrl = URL.createObjectURL(bericht.bestand)
		}
		fragment = ''
		code.value = ''
		knop.hidden = element('codevak').hidden = true
		inhoud.value = bestand ? bericht.inhoud : bericht
		inhoud.hidden = element('kopie').hidden = !inhoud.value
		sectie.hidden = false
		if (bestand) {
			naam.textContent = bericht.bestand.name
			naam.hidden = download.hidden = false
			titel.textContent = taal('Bestand opgehaald', 'File retrieved')
			uitleg.textContent = taal('Sla het bestand binnen vijf minuten op. De link is verbruikt. Wissen laat opgeslagen bestanden op je apparaat staan.', 'Save the file within five minutes. This link has been used. Clearing this screen leaves saved files on your device.')
		} else {
			titel.textContent = taal('Bericht geopend', 'Message opened')
			uitleg.textContent = taal('De link is verbruikt. Na vijf minuten wordt dit scherm gewist. Gekopieerde tekst blijft op je klembord.', 'This link has been used. This screen clears in five minutes. Copied text remains on your clipboard.')
		}
		titel.focus()
		wisOp = Date.now() + 300000
		timer = setTimeout(wis, 300000)
	} catch {
		if (!gesloten) {
			fout.textContent = ontvangen
				? taal('Ontsleutelen is mislukt. Vraag om een nieuwe link.', 'Decryption failed. Request a new link.')
				: taal('Openen is niet gelukt. Probeer het later of vraag een nieuwe link.', 'Could not open. Try later or request a new link.')
		}
	} finally {
		knop.disabled = code.disabled = false
	}
}
