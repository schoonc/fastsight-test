import { h, render } from "vue"

export function assertDefined<T>(value: T | undefined | null): asserts value is T {
  if (value === null || value === undefined) {
    throw new Error("Value must be defined")
  }
}

export function vNodeToEl (vNode: ReturnType<typeof h>) {
  const div = document.createElement('div')
  render(vNode, div)
  return div.children[0]
}

export function destroyVNode (vNode: ReturnType<typeof h>) {
  const div = document.createElement('div')
  render(vNode, div)
  render(null, div)
}

export function copySizeAndPos (source: HTMLElement, destination: HTMLElement, exclude: string[] = []) {
  const offsetWidth = source.offsetWidth
  const offsetHeight = source.offsetHeight
  const offsetLeft = source.offsetLeft
  const offsetTop = source.offsetTop
  destination.style.position = 'absolute'
  if (!exclude.includes('width')) {
    destination.style.width = offsetWidth + 'px'
  }
  if (!exclude.includes('height')) {
    destination.style.height = offsetHeight + 'px'
  }
  if (!exclude.includes('left')) {
    destination.style.left = offsetLeft + 'px'
  }
  if (!exclude.includes('top')) {
    destination.style.top = offsetTop + 'px'
  }
}