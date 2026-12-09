import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import Inspect from '../components/Inspect/BrowserInspector.vue'
import NetworkTab from '../components/Inspect/Tabs/NetworkTab.vue'
import ViteHookPills from '../components/ViteHookPills.vue'

vi.mock('../components/Inspect/Tabs/ConsoleTab.vue', () => ({
  default: {
    props: ['entries'],
    template: '<div data-console>{{ entries.length }}</div>',
  },
}))
vi.mock('../components/Inspect/Tabs/NetworkTab.vue', () => ({
  default: {
    props: [
      'requests',
      'showDetails',
      'selectedRequestId',
      'selectedRequestTab',
    ],
    template: '<div data-network>{{ requests.length }}</div>',
  },
}))

describe('browser Inspector', () => {
  it('passes network options through the shared frame and exposes accessible tabs', async () => {
    const wrapper = mount(Inspect, {
      props: {
        console: { entries: [] },
        network: {
          requests: [
            {
              id: 1,
              name: 'index.html',
              type: 'document',
              time: 6,
            },
          ],
          selectedRequestId: 1,
          selectedRequestTab: 'Response',
          showDetails: false,
        },
      },
    })
    expect(wrapper.getComponent(NetworkTab).props()).toMatchObject({
      selectedRequestId: 1,
      selectedRequestTab: 'Response',
      showDetails: false,
    })
    expect(wrapper.get('[data-network]').text()).toBe('1')
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs.find(tab => tab.text() === 'Elements')!.attributes('disabled')).toBeDefined()
    await tabs.find(tab => tab.text() === 'Console')!.trigger('click')
    expect(wrapper.find('[data-network]').exists()).toBe(false)
    expect(wrapper.get('[data-console]').text()).toBe('0')
    wrapper.unmount()
  })

  it('selects the only available tab and handles tab removal', async () => {
    const wrapper = mount(Inspect, {
      props: {
        console: { entries: [] },
      },
    })
    expect(wrapper.find('[data-console]').exists()).toBe(true)
    await wrapper.setProps({
      console: undefined,
      network: { requests: [] },
    })
    expect(wrapper.find('[data-console]').exists()).toBe(false)
    expect(wrapper.find('[data-network]').exists()).toBe(true)
    wrapper.unmount()
  })
})

it('renders hook objects with and without arguments', () => {
  const wrapper = mount(ViteHookPills, {
    props: {
      hooks: [
        { name: 'load' },
        { name: 'transform', args: 'code, id' },
      ],
    },
  })
  expect(wrapper.text()).toContain('load()')
  expect(wrapper.text()).toContain('transform(code, id)')
  wrapper.unmount()
})
