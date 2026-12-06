import { shallowMount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import inaliaFavicon from '../assets/projects/inalia.svg'
import mnemorioFavicon from '../assets/projects/mnemorio.png'
import AdditionalContent from '../components/AdditionalContent.vue'
import BackgroundImage from '../components/BackgroundImage.vue'
import Card from '../components/Card.vue'
import Feedback from '../components/Feedback.vue'
import Fireworks from '../components/Fireworks.vue'
import Footer from '../components/Footer.vue'
import Outro2 from '../layouts/outro2.vue'

const slideContext = {
  $frontmatter: {} as Record<string, unknown>,
}

vi.mock('@slidev/client', async () => {
  const actual = await vi.importActual<typeof import('@slidev/client')>('@slidev/client')
  return { ...actual, useSlideContext: () => slideContext }
})

vi.mock('slidev-addon-inalia', () => ({
  InaliaQR: { template: '<div />' },
  InaliaShortUrl: { template: '<div />' },
  useInaliaTalk: () => ({ talk: undefined }),
}))

afterEach(() => {
  for (const key of Object.keys(slideContext.$frontmatter))
    delete slideContext.$frontmatter[key]
})

describe('outro2', () => {
  it('shows a simple closing with the speaker and two actions', () => {
    const wrapper = shallowMount(Outro2)

    expect(wrapper.get('h1').text()).toBe('Thank you!')
    expect(wrapper.text()).toContain('Estéban Soubiran')
    expect(wrapper.text()).toContain('Agent Builder at Takima')
    expect(wrapper.getComponent(Feedback).props('label')).toBe('Share your feedback')
    expect(wrapper.getComponent(AdditionalContent).props('label')).toBe('Get the next episodes')
    expect(wrapper.findComponent(Fireworks).exists()).toBe(false)
    const avatar = wrapper.get('img')
    expect(avatar.attributes('src')).toBe('https://github.com/barbapapazes.png')
    expect(avatar.attributes('alt')).toBe('')
    expect(avatar.classes()).toContain('rounded-full')
    expect(avatar.element.nextSibling?.textContent).toContain('Estéban Soubiran')
    expect(wrapper.text()).not.toContain('Presented by')
  })

  it('shows only the website link in the footer', () => {
    const wrapper = shallowMount(Outro2, { global: { stubs: { Footer } } })
    const links = wrapper.findAll('a')

    expect(links).toHaveLength(1)
    expect(links[0].text()).toBe('soubiran.dev')
    expect(links[0].attributes('href')).toBe('https://soubiran.dev')
  })

  it('shows the founder profile when enabled', () => {
    slideContext.$frontmatter.speakerProfile = true
    const wrapper = shallowMount(Outro2, { global: { stubs: { Card } } })

    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Thank you!')
    expect(wrapper.text()).toContain('Estéban Soubiran')
    expect(wrapper.text()).toContain('Agent Builder at Takima')
    expect(wrapper.text()).toContain('Founder of')
    expect(wrapper.text()).toContain('Inalia')
    expect(wrapper.text()).toContain('Mnemorio')
    expect(wrapper.getComponent(Card).exists()).toBe(true)
    expect(wrapper.get('a[href="https://inalia.app"]').text()).toContain('Inalia')
    expect(wrapper.get('a[href="https://inalia.app"] img').attributes('src')).toBe(inaliaFavicon)
    expect(wrapper.get('a[href="https://mnemorio.app"]').text()).toContain('Mnemorio')
    expect(wrapper.get('a[href="https://mnemorio.app"] img').attributes('src')).toBe(mnemorioFavicon)
    expect(wrapper.findComponent(BackgroundImage).exists()).toBe(false)
    expect(wrapper.get('a[href="https://soubiran.dev"]').text()).toContain('soubiran.dev')
    expect(wrapper.get('a[href="https://github.com/barbapapazes"]').text()).toBe('@barbapapazes')
    expect(wrapper.get('a[href="https://linkedin.com/in/esteban25"]').text()).toBe('@esteban25')
    expect(wrapper.get('a[href="https://soubiran.dev"] span').classes()).toContain('i-ph-house-duotone')
    expect(wrapper.get('a[href="https://soubiran.dev"]').element.parentElement?.classList.contains('theme-muted-text')).toBe(true)
    expect(wrapper.get('a[href="https://soubiran.dev"]').classes()).toContain('!font-normal')
    expect(wrapper.getComponent(AdditionalContent).props('label')).toBe('Subscribe to the newsletter')
    expect(wrapper.getComponent(Feedback).props('label')).toBe('Share your feedback')
    expect(wrapper.findComponent(Footer).exists()).toBe(false)
    expect(wrapper.findComponent(Fireworks).exists()).toBe(false)
    expect(wrapper.get('img').attributes('alt')).toBe('')
  })

  it('uses the deck photo behind the profile and theme card', () => {
    slideContext.$frontmatter.speakerProfile = true
    slideContext.$frontmatter.img = './assets/outro-background.webp'
    const wrapper = shallowMount(Outro2, { global: { stubs: { Card } } })

    expect(wrapper.getComponent(BackgroundImage).props('img')).toBe('./assets/outro-background.webp')
    expect(wrapper.get('.speaker-profile').classes()).toContain('speaker-profile-on-photo')
    expect(wrapper.find('.closing-photo-shade').exists()).toBe(true)
    expect(wrapper.getComponent(Card).exists()).toBe(true)
  })

  it('keeps the profile actions configurable', () => {
    slideContext.$frontmatter.speakerProfile = true
    slideContext.$frontmatter.additionalContentLabel = 'Read the newsletter'
    slideContext.$frontmatter.customFeedbackLabel = 'How was this talk?'
    slideContext.$frontmatter.customFeedbackUrl = 'https://example.com/feedback'
    slideContext.$frontmatter.feedbackPlaceholder = false
    const wrapper = shallowMount(Outro2, { global: { stubs: { Card } } })

    expect(wrapper.getComponent(AdditionalContent).props('label')).toBe('Read the newsletter')
    expect(wrapper.getComponent(Feedback).props()).toMatchObject({
      label: 'How was this talk?',
      customFeedbackUrl: 'https://example.com/feedback',
      enablePlaceholder: false,
    })
  })

  it('allows the profile to hide feedback', () => {
    slideContext.$frontmatter.speakerProfile = true
    slideContext.$frontmatter.feedback = false
    const wrapper = shallowMount(Outro2, { global: { stubs: { Card } } })

    expect(wrapper.findComponent(Feedback).exists()).toBe(false)
    expect(wrapper.findComponent(AdditionalContent).exists()).toBe(true)
  })

  it('allows custom action labels and a feedback URL', () => {
    slideContext.$frontmatter.customFeedbackLabel = 'How was this talk?'
    slideContext.$frontmatter.customFeedbackUrl = 'https://example.com/feedback'
    slideContext.$frontmatter.additionalContentLabel = 'Subscribe to the newsletter'
    const wrapper = shallowMount(Outro2)

    expect(wrapper.getComponent(Feedback).props('label')).toBe('How was this talk?')
    expect(wrapper.getComponent(Feedback).props('customFeedbackUrl')).toBe('https://example.com/feedback')
    expect(wrapper.getComponent(AdditionalContent).props('label')).toBe('Subscribe to the newsletter')
  })

  it('allows a deck to hide the placeholder feedback QR until Inalia is connected', () => {
    slideContext.$frontmatter.feedbackPlaceholder = false
    const wrapper = shallowMount(Outro2)

    expect(wrapper.getComponent(Feedback).props('enablePlaceholder')).toBe(false)
  })

  it('enables the placeholder by default', () => {
    const wrapper = shallowMount(Outro2)

    expect(wrapper.getComponent(Feedback).props('enablePlaceholder')).toBe(true)
  })

  it('allows a slide to hide feedback', () => {
    slideContext.$frontmatter.feedback = false
    const wrapper = shallowMount(Outro2)

    expect(wrapper.findComponent(Feedback).exists()).toBe(false)
  })
})
