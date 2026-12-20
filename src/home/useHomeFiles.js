// SPDX-License-Identifier: AGPL-3.0-or-later
import { editorFor } from '../shared/editor-types.js'
import { computed, ref, shallowRef, reactive, watch } from 'vue'
import { Clock3, Star, Users } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { appUrl, home, navigation, request } from '../shared/nextcloud.js'
import { navigate, openResource } from '../shared/navigate.js'
import { fileFilter } from './file-filter.js'
import { useHomePreference } from './useHomePreference.js'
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
  const grid = useHomePreference('tiles')
  const filter = ref('')
  const query = ref('')
  const filtering = computed(() => Boolean(query.value.trim() || filter.value))
  function reset() {
    query.value = ''
    filter.value = ''
  }
  const sortBy = ref('mtime')
  const ascending = ref(false)
  const limit = ref(20)
  watch([query, filter], () => {
    limit.value = 20
  })
  const matches = computed(() => fileFilter(query.value))
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })
  const items = computed(() => records[selected.value.id]?.items || [])
  const available = computed(() => new Set(items.value.map(kind)))
  const visible = computed(() =>
    items.value
      .filter((file) => (!filter.value || kind(file) === filter.value) && matches.value(file))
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
    // Only reconcile changes made during this request. A newer list from
    // Files must take precedence over a previous Home favourite action.
    const revision = new Map(starred)
    try {
      const response = await request(appUrl('items/' + id))
      const result = await response.json()
      for (const file of result.items) {
        const change = starred.get(file.id)
        if (change && change !== revision.get(file.id)) file.favorite = change.enabled
      }
      if (id === 'favorites') {
        result.items = result.items.filter((item) => item.favorite)
        for (const [fileId, change] of starred) {
          if (change.enabled && change !== revision.get(fileId) && !result.items.some((item) => item.id === fileId))
            result.items.push(change.file)
        }
      }
      records[id] = result
    } catch {
      delete records[id]
      failed.add(id)
    } finally {
      loading.delete(id)
      if (!loading.size) starred.clear()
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
      if (loading.size) starred.set(file.id, { enabled, file })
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
      const editor = file && !file.folder && editorFor(file.name)
      if (editor && editor !== 'photoeditor') return navigate(editor, id)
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
    query,
    filtering,
    reset,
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
