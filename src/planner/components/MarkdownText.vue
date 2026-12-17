<script setup>
import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { markdownLink } from '../model.js'
const props = defineProps({ text: String })
// Render text only. In particular no remote images, inline styles, embeds or scripts.
const content = computed(() => {
  const html = marked.parse(props.text || '', { async: false, breaks: true, gfm: true })
  const safe = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'a',
      'p',
      'em',
      'strong',
      'del',
      'code',
      'pre',
      'blockquote',
      'ul',
      'ol',
      'li',
      'br',
      'hr',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ],
    ALLOWED_ATTR: ['href', 'title'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    RETURN_DOM_FRAGMENT: true,
  })
  for (const a of safe.querySelectorAll('a')) {
    const href = markdownLink(a.getAttribute('href') || '')
    if (!a.hasAttribute('href') || !href) {
      a.replaceWith(a.textContent)
      continue
    }
    a.href = href
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  const div = document.createElement('div')
  div.append(safe)
  return div.innerHTML
})
</script>
<template><div class="pl-prose" v-html="content" /></template>
