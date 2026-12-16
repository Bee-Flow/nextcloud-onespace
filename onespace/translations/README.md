# OneSpace vertalen

OneSpace volgt de **taal** van het Nextcloud-account. Kies die bij de persoonlijke instellingen van Nextcloud en laad de pagina opnieuw. Met de afzonderlijke **regio** bepaal je de weergave van datums, tijden en getallen. Zo kun je Engelstalige knoppen combineren met Nederlandse datums.

De Nederlandse teksten staan in de broncode. [en.json](en.json) bevat de Engelse vertalingen. Er is geen externe vertaaldienst nodig. De labels van OneSpace, de afspraakplanner, Mijn taken, Planner en de gedeelde appbalk gebruiken dezelfde catalogus. Andere Nextcloud-apps en de openbare boekingspagina van Agenda beheren hun eigen vertalingen.

## Een taal toevoegen

Voer de opdrachten uit in de hoofdmap van de broncode, waar `package.json` staat. Installeer bij een nieuwe checkout eerst de ontwikkelafhankelijkheden met `npm ci`.

1. Maak het bestand met `npm run i18n -- add de`.
2. Open `onespace/translations/de.json` en vul de lege waarden rechts van de Nederlandse teksten in. Laat de sleutels en groepen staan.
3. Bekijk de voortgang met `npm run i18n -- report de`.
4. Controleer alle ontbrekende teksten, variabelen en meervoudsvormen met `npm run i18n -- check de`.
5. Neem het bestand op in je installatie of bouw het app-pakket met `npm run pakket`. Kies Duits in Nextcloud en laad OneSpace opnieuw.

Een vertaling in de groep `navigation` ziet er bijvoorbeeld zo uit.

```json
{
  "navigation": {
    "Mijn taken": "Meine Aufgaben",
    "{name} openen…": "{name} wird geöffnet…"
  }
}
```

PHP leest de JSON-bestanden bij de volgende paginaweergave. Bij wijzigingen in alleen de vertalingen blijft de bestaande JavaScript-build bruikbaar. De installatie van een nieuwe versie van het pakket verloopt via je normale Nextcloud-procedure.

## Taalvarianten

Gebruik `npm run i18n -- add en-GB` voor een Britse variant. De bestandsnaam wordt `en-gb.json`. Vul alleen de afwijkende teksten in. De volgorde is Brits Engels, algemeen Engels en vervolgens Nederlands. Een lege waarde laat een bestaande vertaling uit de basistaal intact. Zonder ondersteunde taal gebruikt OneSpace Nederlands.

## Teksten bijwerken en importeren

- `npm run i18n -- sync` verwerkt nieuwe en verplaatste bronteksten in alle talen. Geef één taalcode mee om je tot die taal te beperken.
- `npm run i18n -- import de vertalingen.json` neemt vertalingen over uit een bestand met dezelfde groepen of uit een eenvoudige lijst zoals `{"Nieuw":"Neu"}`. Lege waarden worden overgeslagen. Onbekende sleutels en afwijkende variabelen stoppen de import vóór het schrijven.
- `npm run i18n -- check` controleert alle talen. De controle meldt ook zichtbare Vue-teksten en vaste attributen die nog geen vertaalfunctie gebruiken.
- `npm run i18n -- sync de --prune` verwijdert ongebruikte vertalingen. Zonder `--prune` blijven ze bewaard in `unused`, zodat je ze bij een tekstwijziging kunt hergebruiken.

## Variabelen en meervoud

Behoud namen tussen accolades, bijvoorbeeld `{name}` en `{count}`. Je kunt ze binnen de zin verplaatsen. Gebruik gewone tekst. OneSpace vult namen, titels en andere gegevens pas bij het tonen in.

Een enkelvoud en een meervoud hebben elk een eigen sleutel. Voor talen met meer vormen kan de meervoudssleutel een object bevatten. Dit is een voorbeeld voor het Pools.

```json
{
  "{count} kaart": "{count} karta",
  "{count} kaarten": {
    "few": "{count} karty",
    "many": "{count} kart",
    "other": "{count} karty"
  }
}
```

De categorieën van `Intl.PluralRules` zijn `zero`, `one`, `two`, `few`, `many` en `other`. Geef altijd `other` op bij een object. Voor `one` wordt standaard de enkelvoudssleutel gebruikt. Een expliciete `one` in het object kan deze vervangen.

## Een tekst in de broncode toevoegen

Importeer de benodigde functies uit `src/i18n.js`. Schrijf een complete zin met vaste Nederlandse tekst en benoemde variabelen. Laat de Nederlandse bronzin op dezelfde plek staan als de bijbehorende interface.

```vue
<script setup>
import { t, n, locale } from './i18n.js'
defineProps({ name: String, cards: Array, modified: Date })
</script>

<template>
  <button :title="t('{name} openen…', { name })">{{ t('Openen') }}</button>
  <span>{{ n('{count} kaart', '{count} kaarten', cards.length) }}</span>
  <time>{{ modified.toLocaleDateString(locale) }}</time>
</template>
```

De CLI leest vaste tekenreeksen in `t()` en de eerste twee argumenten van `n()` in JavaScript en Vue. Bij dynamische opties krijgt elke optie een eigen aanroep. Geef een bestandsnaam, kaarttitel, bericht of andere invoer uitsluitend als waarde door. Gebruik Vue-interpolatie of `textContent` voor de uitvoer. Technische velden zoals URL's, statuscodes en CalDAV-datums blijven ongewijzigd.

De CLI geeft de gedeelde navigatie voorrang bij dubbele teksten. Op andere Nextcloud-pagina's stuurt OneSpace alleen de groep `navigation` mee. De diensten van Planner gebruiken `LanguageCatalog::t()` voor vaste teksten en vertalen fouten en nieuwe activiteitssjablonen bij het weergeven. Bestaande namen van kolommen, labels, bestanden, kaarten en oude samengestelde activiteiten blijven in hun oorspronkelijke taal.

Voer na een wijziging in de broncode `npm run i18n -- sync`, `npm run i18n -- check`, `node --test tests/i18n.mjs` en `npm run build` uit. De CLI-tests maken een tijdelijke projectmap en wijzigen geen geïnstalleerde talen.
