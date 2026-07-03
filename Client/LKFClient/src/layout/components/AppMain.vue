<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition name="fade-transform" mode="out-in">
        <keep-alive :include="cachedViewNames">
          <component v-if="!route.meta.link" :is="resolveCachedComponent(route, Component)" :key="getViewKey(route)"/>
        </keep-alive>
      </transition>
    </router-view>
    <iframe-toggle />
    <copyright />
  </section>
</template>

<script setup>
import copyright from "./Copyright/index"
import iframeToggle from "./IframeToggle/index"
import useTagsViewStore from '@/store/modules/tagsView'

const route = useRoute()
const tagsViewStore = useTagsViewStore()
const componentNameMap = new Map()
const componentCacheNames = ref([])
const devHmrKey = ref(0)
const cachedViewNames = computed(() => {
  return [...new Set([...tagsViewStore.cachedViews, ...componentCacheNames.value])]
})

onMounted(() => {
  addIframe()
})

watchEffect(() => {
  addIframe()
})

function addIframe() {
  if (route.meta.link) {
    useTagsViewStore().addIframeView(route)
  }
}

function syncComponentCacheNames() {
  const visitedPaths = new Set(tagsViewStore.visitedViews.map(item => item.path))
  const names = [...componentNameMap.entries()]
    .filter(([path]) => visitedPaths.has(path))
    .map(([, name]) => name)
  if (names.join('|') !== componentCacheNames.value.join('|')) {
    componentCacheNames.value = names
  }
}

function resolveCachedComponent(route, Component) {
  const componentName = Component?.type?.name || Component?.type?.__name
  if (componentName && !route.meta?.noCache) {
    componentNameMap.set(route.path, componentName)
    syncComponentCacheNames()
  }
  return Component
}

function getViewKey(route) {
  return import.meta.env.DEV ? `${route.path}-${devHmrKey.value}` : route.path
}

watch(() => tagsViewStore.visitedViews.map(item => item.path), () => {
  syncComponentCacheNames()
})

if (import.meta.hot) {
  import.meta.hot.on('vite:afterUpdate', (payload) => {
    const hasViewUpdate = payload?.updates?.some((update) => {
      const updatePath = update.path || update.acceptedPath || ''
      return updatePath.includes('/src/views/')
    })
    if (hasViewUpdate) {
      devHmrKey.value += 1
    }
  })
}
</script>

<style lang="scss" scoped>
.app-main {
  /* 50= navbar  50  */
  min-height: calc(100vh - 50px);
  width: 100%;
  position: relative;
  overflow: hidden;
}

.fixed-header + .app-main {
  overflow-y: auto;
  scrollbar-gutter: auto;
  height: calc(100vh - 50px);
  min-height: 0px;
}

.app-main:has(.copyright) {
  padding-bottom: 36px;
}

.fixed-header + .app-main {
  margin-top: 50px;
}

.hasTagsView {
  .app-main {
    /* 84 = navbar + tags-view = 50 + 34 */
    min-height: calc(100vh - 84px);
  }

  .fixed-header + .app-main {
    margin-top: 140px;
    height: calc(100vh - 140px);
    min-height: 0px;
  }
}

@media (max-width: 768px) {
  .app-main {
    overflow: auto;
  }

  .fixed-header + .app-main {
    height: calc(100vh - 50px);
    overflow: auto;
  }

  .hasTagsView {
    .fixed-header + .app-main {
      margin-top: 118px;
      height: calc(100vh - 118px);
    }
  }
}
</style>

<style lang="scss">
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background-color: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background-color: #c0c0c0;
  border-radius: 3px;
}
</style>
