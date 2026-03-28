import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export interface SearchForm {
  [key: string]: unknown
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useDocumentList<T = any>(options: {
  fetchFn: (client: string) => Promise<T[]>
  editRouteName: string
}) {
  const authStore = useAuthStore()
  const router = useRouter()

  const list = ref<T[]>([])
  const loading = ref(false)
  const searchForm = ref<SearchForm>({})

  const client = computed(() => authStore.client ?? '001')

  async function loadList() {
    loading.value = true
    try {
      list.value = (await options.fetchFn(client.value)) as T[]
    } catch (e) {
      console.error('Failed to load list', e)
    } finally {
      loading.value = false
    }
  }

  function search() {
    loadList()
  }

  function openEditor(uuid?: string) {
    if (uuid) {
      router.push({ name: options.editRouteName, params: { uuid } })
    } else {
      router.push({ name: options.editRouteName, params: { uuid: 'new' } })
    }
  }

  function newModule() {
    openEditor()
  }

  onMounted(() => {
    loadList()
  })

  return {
    list,
    loading,
    searchForm,
    client,
    loadList,
    search,
    newModule,
    openEditor,
  }
}
