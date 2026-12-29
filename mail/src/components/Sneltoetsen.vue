<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<template>
	<Dialoog :titel="t('Sneltoetsen')" breed @sluit="$emit('sluit')">
		<div class="st">
			<section v-for="g in groepen" :key="g.titel">
				<h3>{{ g.titel }}</h3>
				<dl>
					<template v-for="r in g.rijen" :key="r.wat">
						<dt>
							<template v-for="(k, i) in r.toetsen" :key="k">
								<span v-if="i" class="st__of">{{ t('of') }}</span><kbd>{{ k }}</kbd>
							</template>
						</dt>
						<dd>{{ r.wat }}</dd>
					</template>
				</dl>
			</section>
		</div>
		<p class="st__noot">
			{{ t('Let op: een paar combinaties (zoals Ctrl+N en Ctrl+Q) houdt de browser soms voor zichzelf. Gebruik dan de losse letter die erachter staat.') }}
		</p>
	</Dialoog>
</template>

<script>
import Dialoog from './Dialoog.vue'

export default {
	name: 'Sneltoetsen',
	components: { Dialoog },
	emits: ['sluit'],
	computed: {
		groepen() {
			const t = this.t
			return [
				{
					titel: t('Weergave'),
					rijen: [
						{ toetsen: ['Ctrl+1'], wat: t('Naar Mail') },
						{ toetsen: ['Ctrl+2'], wat: t('Naar Agenda') },
					],
				},
				{
					titel: t('Schrijven'),
					rijen: [
						{ toetsen: ['Ctrl+N', 'N'], wat: t('Nieuw bericht') },
						{ toetsen: ['Ctrl+R', 'R'], wat: t('Beantwoorden') },
						{ toetsen: ['Ctrl+Shift+R', 'A'], wat: t('Allen beantwoorden') },
						{ toetsen: ['Ctrl+F', 'F'], wat: t('Doorsturen') },
						{ toetsen: ['Ctrl+Enter'], wat: t('Verzenden') },
					],
				},
				{
					titel: t('Berichten'),
					rijen: [
						{ toetsen: ['Delete'], wat: t('Verwijderen') },
						{ toetsen: ['Ctrl+Q', 'Q'], wat: t('Markeren als gelezen') },
						{ toetsen: ['Ctrl+U', 'U'], wat: t('Markeren als ongelezen') },
						{ toetsen: ['Insert', 'V'], wat: t('Vlag zetten of wissen') },
						{ toetsen: ['Ctrl+Shift+V', 'M'], wat: t('Verplaatsen naar map') },
						{ toetsen: ['E'], wat: t('Archiveren') },
					],
				},
				{
					titel: t('Lijst'),
					rijen: [
						{ toetsen: ['↑', '↓'], wat: t('Vorige of volgende bericht') },
						{ toetsen: ['Enter'], wat: t('Bericht openen') },
						{ toetsen: ['Shift+↑', 'Shift+↓'], wat: t('Selectie uitbreiden') },
						{ toetsen: ['Spatie'], wat: t('Bericht aan- of uitvinken') },
						{ toetsen: ['Ctrl+A'], wat: t('Alles selecteren') },
						{ toetsen: ['Home', 'End'], wat: t('Naar het begin of einde') },
					],
				},
				{
					titel: t('Overig'),
					rijen: [
						{ toetsen: ['F3', 'Ctrl+E', '/'], wat: t('Zoeken') },
						{ toetsen: ['F9'], wat: t('Nieuwe berichten ophalen') },
						{ toetsen: ['Esc'], wat: t('Venster sluiten, selectie of zoekopdracht wissen') },
						{ toetsen: ['?'], wat: t('Dit overzicht') },
					],
				},
			]
		},
	},
}
</script>

<style scoped>
.st {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	gap: 8px 32px;
}

.st h3 {
	margin: 8px 0 6px;
	font-size: 14px;
	font-weight: 700;
	color: var(--color-text-maxcontrast);
	text-transform: uppercase;
	letter-spacing: .04em;
}

.st dl {
	display: grid;
	grid-template-columns: auto 1fr;
	gap: 6px 14px;
	margin: 0;
	align-items: center;
}

.st dt {
	white-space: nowrap;
}

.st dd {
	margin: 0;
}

.st kbd {
	display: inline-block;
	min-width: 22px;
	padding: 1px 7px;
	border: 1px solid var(--color-border-dark);
	border-bottom-width: 2px;
	border-radius: 5px;
	background: var(--color-background-hover);
	font: inherit;
	font-size: 13px;
	text-align: center;
}

.st__of {
	margin: 0 5px;
	color: var(--color-text-maxcontrast);
	font-size: 12px;
}

.st__noot {
	margin: 16px 0 0;
	color: var(--color-text-maxcontrast);
	font-size: 13px;
}
</style>
