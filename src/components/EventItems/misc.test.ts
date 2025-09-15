import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { assertDefined, destroyVNode, vNodeToEl } from './misc'

describe('misc utilities', () => {
  describe('assertDefined', () => {
    it('should not throw for defined values', () => {
      expect(() => assertDefined('test')).not.toThrow()
      expect(() => assertDefined(0)).not.toThrow()
      expect(() => assertDefined(false)).not.toThrow()
      expect(() => assertDefined([])).not.toThrow()
      expect(() => assertDefined({})).not.toThrow()
    })

    it('should throw for undefined', () => {
      expect(() => assertDefined(undefined)).toThrow('Value must be defined')
    })

    it('should throw for null', () => {
      expect(() => assertDefined(null)).toThrow('Value must be defined')
    })
  })

  describe('vNodeToEl', () => {
    it('should convert vNode to DOM element', () => {
      const vNode = h('div', { class: 'test' }, 'Hello')
      const element = vNodeToEl(vNode)

      expect(element).toBeInstanceOf(HTMLElement)
      expect(element.tagName).toBe('DIV')
      expect(element.className).toBe('test')
      expect(element.textContent).toBe('Hello')
    })

    it('should handle complex vNodes', () => {
      const vNode = h('div', {}, [
        h('span', {}, 'Child 1'),
        h('span', {}, 'Child 2')
      ])
      const element = vNodeToEl(vNode)

      expect(element.children.length).toBe(2)
      expect(element.children[0].tagName).toBe('SPAN')
      expect(element.children[1].textContent).toBe('Child 2')
    })
  })

  describe('destroyVNode', () => {
    it('should destroy vNode without errors', () => {
      const vNode = h('div', {}, 'Test')
      expect(() => destroyVNode(vNode)).not.toThrow()
    })
  })
})