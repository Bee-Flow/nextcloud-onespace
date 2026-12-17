// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, shallowRef, reactive } from 'vue'
import { Clock3, Star, Users } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { appUrl, home, navigation, request } from '../shared/nextcloud.js'
import { navigate, openResource } from '../shared/navigate.js'
import { filesUrl, kind, verifyViewerFile } from './files.js'

export function useHomeFiles(tell) {
  const views = [
    { id: 'recent', title: t('Recent'), icon: Clock3, empty: t('Hier verschijnen je laatst gewijzigde bestanden.') },
    {
      id: 'favorites',
      title: t('Favorieten'),
      icon: Star,
      empty: t('Klik op de ster naast een bestand om het hier terug te vinden.'),
    },
    {
      id: 'shared',
      title: t('Gedeeld met mij'),
      icon: Users,
      empty: t('Hier verschijnen bestanden en mappen die anderen met je delen.'),
    },
  ]
  const selected = shallowRef(views[0])
  const records = reactive({})
  const loading = reactive(new Set())
  const failed = reactive(new Set())
  const pending = reactive(new Set())
  const starred = reactive(new Map())
  const grid = ref(false)
  const filter = ref('')
  const sortBy = ref('mtime')
  const ascending = ref(false)
  const limit = ref(20)
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  const items = computed(() => records[selected.value.id]?.items || [])
  const available = computed(() => new Set(items.value.map(kind)))
  const visible = computed(() =>
    items.value
      .filter((file) => !filter.value || kind(file) === filter.value)
      .sort((a, b) => {
        const val = sortBy.value === 'name' ? collator.compare(a.name, b.name) : a[sortBy.value] - b[sortBy.value]
        return ascending.value ? val : -val
      }),
  )
  const picks = computed(() =>
    (records.recent?.items || [])
      .filter((file) => !file.folder && (!home.templates || !file.path.startsWith('/' + home.templates + '/')))
      .slice(0, 12),
  )
  function sort(field) {
    ascending.value = sortBy.value === field ? !ascending.value : field === 'name'
    sortBy.value = field
  }
  async function load(id) {
    if (loading.has(id)) return
    loading.add(id)
    failed.delete(id)
    try {
      const response = await request(appUrl('items/' + id))
      const result = await response.json()
      for (const file of result.items) {
        if (starred.has(file.id)) file.favorite = starred.get(file.id)
      }
      records[id] = result
    } catch {
      failed.add(id)
    } finally {
      loading.delete(id)
    }
  }
  function choose(view) {
    selected.value = view
    filter.value = ''
    sortBy.value = 'mtime'
    ascending.value = false
    limit.value = 20
    load(view.id)
  }
  async function favorite(file) {
    if (pending.has(file.id)) return
    pending.add(file.id)
    const enabled = !file.favorite
    try {
      await request(appUrl('favorite/' + file.id), 'PUT', { enabled })
      starred.set(file.id, enabled)
      for (const group of Object.values(records)) {
        for (const item of group.items) if (item.id === file.id) item.favorite = enabled
      }
      if (!enabled && records.favorites)
        records.favorites.items = records.favorites.items.filter((item) => item.id !== file.id)
      if (enabled && records.favorites && !records.favorites.items.some((item) => item.id === file.id))
        records.favorites.items.push(file)
      tell(enabled ? t('Toegevoegd aan favorieten') : t('Verwijderd uit favorieten'))
    } catch {
      tell(t('Favoriet wijzigen is niet gelukt. Probeer het opnieuw.'))
    } finally {
      pending.delete(file.id)
    }
  }
  function follow(event) {
    const link = event.target.closest('a[href]')
    if (
      !link ||
      link.target ||
      link.hasAttribute('download') ||
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.defaultPrevented
    )
      return
    event.preventDefault()
    const url = link.getAttribute('href')
    if (url === filesUrl) navigate('files')
    else if (url === navigation.links.office) navigate('office')
    else {
      const id = /\/f\/([0-9]+)\/?$/.exec(url)?.[1]
      const file =
        id &&
        Object.values(records)
          .flatMap((group) => group.items)
          .find((item) => String(item.id) === id)
      const preview = file && !file.folder && /\.(?:md|txt|markdown|pdf|jpe?g|png|gif|webp|avif)$/i.test(file.name)
      openResource(url, preview ? () => verifyViewerFile(file) : null)
    }
  }

  return {
    views,
    selected,
    records,
    loading,
    failed,
    pending,
    grid,
    filter,
    sortBy,
    ascending,
    limit,
    available,
    visible,
    picks,
    sort,
    load,
    choose,
    favorite,
    follow,
  }
}
