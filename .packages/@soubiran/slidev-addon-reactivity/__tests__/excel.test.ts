import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Excel from '../components/Excel.vue'

describe('shared spreadsheet', () => {
  it('recomputes the total and toggles its formula accessibly', async () => {
    const wrapper = mount(Excel)
    await wrapper.get('[aria-label="Quantity"]').setValue('3')
    await wrapper.get('[aria-label="Unit price"]').setValue('12')
    const total = wrapper.get('[aria-label="Show total formula"]')
    expect(total.text()).toBe('36')
    expect(total.attributes('aria-pressed')).toBe('false')
    await total.trigger('click')
    expect(total.text()).toContain('B1 * B2')
    expect(total.attributes('aria-pressed')).toBe('true')
    await total.trigger('click')
    expect(total.text()).toBe('36')
    wrapper.unmount()
  })
})
