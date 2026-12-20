<script setup>
import { computed } from 'vue'
import { Link2 } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { previewResource } from '../shared/navigate.js'
import { navigation } from '../shared/nextcloud.js'
import { localFileUrl } from './dav.js'

const props = defineProps({ item: Object })
const href = computed(() => localFileUrl(props.item))
function open(event) {
  if (!event.defaultPrevented && navigation.links.files && previewResource(href.value)) event.preventDefault()
}
</script>
<template>
  <a
    v-if="href"
    class="wt-file-shortcut"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    @click.left.exact="open"
    :aria-label="t('Openen in Bestanden · {title}', { title: item.title })"
    :title="t('Openen in Bestanden')"
  >
    <Link2 :size="18" />
  </a>
</template>
