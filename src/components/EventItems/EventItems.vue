<template>
  <div :class="$style['root']" :style="{'--duration': duration}">
    <div :class="$style['time']">Minute 1</div>
    <div ref="positioningHelperEl" :class="$style['positioning-helper']">
      <EventItem 
        v-if="activeItem"
        :eventItem="activeItem" 
        :isActive="true"
        ref="activeItemComp"
        :class="$style['active-item']"
        @click="animationController.deactivate(activeItem.id)"
      />
      <div
        v-if="activeItem"
        ref="activeItemSpacerEl"
        :class="$style['active-item-spacer']"
      />
      <TransitionGroup 
        ref="itemsContainerComp"
        name="list-item" 
        tag="div" 
        :class="$style['event-items']" 
        @beforeEnter="(el) => animationController.resolveListItemEl?.(el)"
      >
        <EventItem 
          :data-id="eventItem.id"
          v-for="eventItem of filteredEventItems" 
          ref="listItemComps"
          :key="eventItem.id" 
          :eventItem="eventItem" 
          :isActive="false"
          @click="animationController.activate(eventItem.id)"
        />
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, h, nextTick, ref, toRef, type ComponentPublicInstance } from 'vue'
import EventItem from './EventItem.vue'
import { assertDefined, copySizeAndPos, destroyVNode, vNodeToEl } from './misc'
import type { EventItemType } from './types'

const props = defineProps<{
    items: EventItemType[]
}>()

const duration = '0.5s'
const spacerHeight = 20

const eventItems = toRef(props, 'items')

const filteredEventItems = ref(eventItems.value)

const activeId = ref<number | null>(null)
const activeItem = computed(() => {
  if (activeId.value === null) {
    return null
  }
  return eventItems.value.find((item) => {
    return item.id === activeId.value
  })
})

const activeItemComp = ref<ComponentPublicInstance>()
const activeItemSpacerEl = ref<HTMLDivElement>()
const positioningHelperEl = ref<HTMLDivElement>()
const itemsContainerComp = ref<ComponentPublicInstance>()
const listItemComps = ref<ComponentPublicInstance[]>([])

const getResultActiveItemSizes = (itemId: number) => {
  const eventItem = eventItems.value.find((eventItem) => {
    return eventItem.id === itemId
  })
  assertDefined(eventItem)
  const activeItemVNode = h(EventItem, {
    eventItem,
    isActive: true,
  })
  const activeItemEl = vNodeToEl(activeItemVNode) as HTMLElement
  activeItemEl.style.visibility = 'none'
  activeItemEl.style.position = 'absolute'
  activeItemEl.style.left = '0'
  activeItemEl.style.right = '0'
  assertDefined(positioningHelperEl.value)
  positioningHelperEl.value.prepend(activeItemEl)
  const content = activeItemEl.getElementsByClassName('event-item-active-content')[0] as HTMLElement
  const contentWidth = content.offsetWidth
  const offsetHeight = activeItemEl.offsetHeight
  destroyVNode(activeItemVNode)
  activeItemEl.remove()
  return {
    height: offsetHeight,
    contentWidth
  }
}

const moveActiveItemCopy = async (activeItemCopy: ItemCopy, listItemEl: HTMLElement, swap: boolean) => {
  return new Promise((resolve) => {
    if (activeItemCopy.copyVNode.component) {
      activeItemCopy.copyVNode.component.props.isActive = false
    }
    assertDefined(activeItemCopy)
    activeItemCopy.copyEl.style.transition = `all ${duration} ease`
    const listItemInactiveContentEl = listItemEl.getElementsByClassName('event-item-inactive-content')[0] as HTMLElement
    nextTick(() => {
      const activeItemInactiveContentEl = activeItemCopy.copyEl.getElementsByClassName('event-item-inactive-content')[0] as HTMLElement
      activeItemInactiveContentEl.style.width = listItemInactiveContentEl.offsetWidth + 'px'
    })
    const activeContentEl = activeItemCopy.copyEl.getElementsByClassName('event-item-active-content')[0] as HTMLElement
    activeContentEl.style.width = activeContentEl.offsetWidth + 'px'
    activeItemCopy.copyEl.style.transition = `all ${duration} ease`
    const handle = () => {
      assertDefined(itemsContainerComp.value)
      assertDefined(activeItemCopy)
      assertDefined(listItemEl)
      const resultOffsetTop = swap
        ? listItemEl.offsetTop 
        : listItemEl.offsetTop - itemsContainerComp.value.$el.offsetTop
      if (
        activeItemCopy.copyEl.offsetLeft != listItemEl.offsetLeft ||
        activeItemCopy.copyEl.offsetTop != resultOffsetTop ||
        activeItemCopy.copyEl.offsetWidth != listItemEl.offsetWidth ||
        activeItemCopy.copyEl.offsetHeight != listItemEl.offsetHeight
      ) {
        activeItemCopy.copyEl.style.left = listItemEl.offsetLeft + 'px'
        activeItemCopy.copyEl.style.top = resultOffsetTop + 'px'
        activeItemCopy.copyEl.style.width = listItemEl.offsetWidth + 'px'
        activeItemCopy.copyEl.style.height = listItemEl.offsetHeight + 'px'
        requestAnimationFrame(handle)
      } else {
        setTimeout(() => {
          resolve(true)
        }, 100)
      }
    }
    requestAnimationFrame(handle)
  })
}

const moveListItemCopy = async (itemId: number, listItemCopy: ItemCopy) => {
  return new Promise((resolve) => {
    const {
      height: resultHeight,
      contentWidth
    } = getResultActiveItemSizes(itemId)
    assertDefined(listItemCopy.copyVNode.component)
    listItemCopy.copyVNode.component.props.isActive = true
    listItemCopy.copyEl.style.transition = `all ${duration} ease`
    nextTick(() => {
      ;(listItemCopy.copyEl.getElementsByClassName('event-item-active-content')[0] as HTMLElement).style.width = contentWidth + 'px'
    })
    const handle = () => {
      assertDefined(listItemCopy)
      assertDefined(activeItemComp.value)
      if (
        listItemCopy.copyEl.offsetLeft != activeItemComp.value.$el.offsetLeft ||
        listItemCopy.copyEl.offsetTop != activeItemComp.value.$el.offsetTop ||
        listItemCopy.copyEl.offsetWidth != activeItemComp.value.$el.offsetWidth ||
        listItemCopy.copyEl.offsetHeight != resultHeight
      ) {
        listItemCopy.copyEl.style.left = activeItemComp.value.$el.offsetLeft + 'px'
        listItemCopy.copyEl.style.top = activeItemComp.value.$el.offsetTop + 'px'
        listItemCopy.copyEl.style.width = activeItemComp.value.$el.offsetWidth + 'px'
        listItemCopy.copyEl.style.height = resultHeight + 'px'
        requestAnimationFrame(handle)
      } else {
        resolve(true)
      }
    }
    requestAnimationFrame(handle)
  })
}

class ItemCopy {
  copyVNode: ReturnType<typeof h>
  copyEl: HTMLElement
  constructor(
    eventItemId: number, 
    public sourceEl: HTMLElement,
    isActive: boolean
  ) {
    const eventItem = eventItems.value.find((eventItem) => {
      return eventItem.id === eventItemId
    })
    assertDefined(eventItem)
    const copyVNode = h(EventItem, {
      eventItem,
      isActive,
    })
    const copyEl = vNodeToEl(copyVNode) as HTMLElement
    copySizeAndPos(sourceEl, copyEl)
    assertDefined(positioningHelperEl.value)
    positioningHelperEl.value.prepend(copyEl)
    this.copyVNode = copyVNode
    this.copyEl = copyEl
  }
  destroy () {
    assertDefined(this.copyVNode)
    destroyVNode(this.copyVNode)
    assertDefined(this.copyEl)
    this.copyEl.remove()
  }
}

class ActiveItemController {
  show () {
    assertDefined(activeItemComp.value)
    activeItemComp.value.$el.style.opacity = '1'
    activeItemComp.value.$el.style.height = 'auto'
  }
  async adjust(itemId: number | null) {
    if (itemId !== null) {
      const {height: resultHeight} = getResultActiveItemSizes(itemId)
      if (!activeItemComp.value) {
        activeId.value = itemId
        await nextTick()
        activeItemComp.value!.$el.style.height = resultHeight + 'px'
        activeItemSpacerEl.value!.style.height = spacerHeight + 'px'
      } else {
        activeItemComp.value.$el.style.opacity = '0'
        const height = activeItemComp.value.$el.offsetHeight
        activeItemComp.value.$el.style.height = height + 'px'
        activeId.value = itemId
        await new Promise((resolve) => {
          requestAnimationFrame(resolve)
        })
        activeItemComp.value.$el.style.height = resultHeight + 'px'
      }
    } else {
      if (activeItemComp.value) {
        const height = activeItemComp.value.$el.offsetHeight
        activeItemComp.value.$el.style.height = height + 'px'
        await new Promise((resolve) => {
          requestAnimationFrame(resolve)
        })
        ;(activeItemComp.value.$el as HTMLElement).ontransitionend = () => {
          activeId.value = null
        }
        activeItemComp.value.$el.style.height = '0'
        activeItemComp.value.$el.style.opacity = '0'
        activeItemSpacerEl.value!.style.height = '0'
      }
    }
  }
}

class AnimationController {
  activationProcess: boolean = false
  deactivationProcess: boolean = false
  swappingProcess: boolean = false
  activeItemController: ActiveItemController
  resolveListItemEl: ((el: Element) => void) | null = null
  constructor () {
    this.activeItemController = new ActiveItemController()
  }
  someProcessExists() {
    return this.activationProcess || this.deactivationProcess || this.swappingProcess
  }
  createListItemCopy (itemId: number) {
    const listItemComp = listItemComps.value.find((vNode) => {
      return Number(vNode.$el.dataset.id) === itemId
    })
    assertDefined(listItemComp)
    return new ItemCopy(itemId, listItemComp.$el, false)
  }
  createActiveItemCopy (itemId: number) {
    assertDefined(activeItemComp.value)
    return new ItemCopy(itemId, activeItemComp.value.$el, true)
  }
  async getListItemEl (): Promise<HTMLElement> {
    const [promise, resolve] = (() => {
      let resolve: ((el: HTMLElement) => void) | null = null
      const promise = new Promise<HTMLElement>((r) => {
        resolve = r
      })
      return [promise, resolve]
    })()
    this.resolveListItemEl = resolve
    const listItemEl = await promise
    this.resolveListItemEl = null
    return listItemEl
  }
  async activate (itemId: number) {
    if (this.someProcessExists()) {
      return
    }
    if (activeId.value !== null) {
      this.swap(itemId, activeId.value)
      return
    }
    this.activationProcess = true
    const listItemCopy = this.createListItemCopy(itemId)
    filteredEventItems.value = eventItems.value.filter((item) => {
      return item.id !== itemId
    })
    this.activeItemController.adjust(itemId)
    await moveListItemCopy(itemId, listItemCopy)
    this.activeItemController.show()
    listItemCopy.destroy()
    this.activationProcess = false
  }
  async deactivate(itemId: number) {
    if (this.someProcessExists()) {
      return
    }
    this.deactivationProcess = true
    const activeItemCopy = this.createActiveItemCopy(itemId)
    filteredEventItems.value = eventItems.value
    this.activeItemController.adjust(null)
    const listItemEl = await this.getListItemEl()
    await moveActiveItemCopy(activeItemCopy, listItemEl, false)
    activeItemCopy.destroy()
    this.deactivationProcess = false
  }
  async swap(listItemId: number, activeItemId: number) {
    if (this.someProcessExists()) {
      return
    }
    this.swappingProcess = true
    const listItemCopy = this.createListItemCopy(listItemId)
    const activeItemCopy = this.createActiveItemCopy(activeItemId)
    filteredEventItems.value = eventItems.value.filter((item) => {
      return item.id !== listItemId
    })
    this.activeItemController.adjust(listItemId)
    await Promise.all([
      (async () => {
        await moveListItemCopy(listItemId, listItemCopy)
        this.activeItemController.show()
        listItemCopy.destroy()
      })(),
      (async () => {
        const listItemEl = await this.getListItemEl()
        await moveActiveItemCopy(activeItemCopy, listItemEl, true)
        activeItemCopy.destroy()
      })()
    ])
    this.swappingProcess = false
  }
}

const animationController = new AnimationController()
</script>

<style>
.list-item-move {
  transition: all var(--duration) ease;
}
.list-item-enter-from {
  opacity: 0;
}
.list-item-enter-active {
  transition: all var(--duration) ease;
}
.list-item-enter-to {
  opacity: 0;
}
.list-item-leave-from {
  opacity: 0;
}
.list-item-leave-active {
  transition: all var(--duration) ease;
  position: absolute;
}
.list-item-leave-to {
  opacity: 0;
}
</style>

<style module>
.root {
  max-width: 650px;
  margin: 0 auto;
}
.time {
  font-weight: bold;
  margin-bottom: 20px;
}
.positioning-helper {
  position: relative;
}
.active-item {
  height: 0;
  transition: left var(--duration) ease, top var(--duration) ease, height var(--duration) ease, width var(--duration) ease;
  opacity: 0;
}
.active-item-spacer {
  height: 0;
  transition: height var(--duration) ease;
}
.event-items {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  width: 100%;
}
</style>