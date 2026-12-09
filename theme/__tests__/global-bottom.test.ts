import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useTheme } from '../composables/useTheme'
import GlobalBottom from '../global-bottom.vue'

vi.mock('@slidev/client', async () => {
  const { ref } = await import('vue')
  return {
    useNav: () => ({
      currentFrontmatter: ref({ name: 'Example', ready: true }),
    }),
    useSlideContext: () => ({
      $slidev: {
        configs: { defaultTheme: 'flowers' },
      },
    }),
  }
})

afterEach(() => {
  useTheme().clearCurrentTheme()
  useTheme().unblockThemeSelection()
  document.documentElement.removeAttribute('data-theme')
})

describe('global theme state', () => {
  it('applies the configured theme without mounting audience voting', async () => {
    const wrapper = mount(GlobalBottom)
    const theme = useTheme()
    expect(document.documentElement.dataset.theme).toBe('flowers')
    expect(wrapper.text()).toContain('Example')
    expect(wrapper.text()).not.toContain('NOT READY')

    theme.setCurrentTheme('brutalism')
    await nextTick()
    expect(document.documentElement.dataset.theme).toBe('brutalism')

    theme.blockThemeSelection()
    await nextTick()
    expect(document.documentElement.dataset.theme).toBe('flowers')

    theme.unblockThemeSelection()
    await nextTick()
    expect(document.documentElement.dataset.theme).toBe('brutalism')
    wrapper.unmount()
  })
})
