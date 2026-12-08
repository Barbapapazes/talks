import { shallowMount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import outroBackground from '../assets/outro-background.webp'
import inaliaFavicon from '../assets/projects/inalia.svg'
import mnemorioFavicon from '../assets/projects/mnemorio.png'
import oniraloFavicon from '../assets/projects/oniralo.svg'
import AdditionalContent from '../components/AdditionalContent.vue'
import BackgroundImage from '../components/BackgroundImage.vue'
import Card from '../components/Card.vue'
import Feedback from '../components/Feedback.vue'
import Fireworks from '../components/Fireworks.vue'
import Footer from '../components/Footer.vue'
import Outro2 from '../layouts/outro2.vue'

const slideContext = {
  $frontmatter: {} as Record<string, unknown>,
  $slidev: { configs: { defaultTheme: 'default' } },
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

function mountOutro() {
  return shallowMount(Outro2, { global: { stubs: { Card } } })
}

afterEach(() => {
  for (const key of Object.keys(slideContext.$frontmatter))
    delete slideContext.$frontmatter[key]
})

describe('outro2', () => {
  it('uses the shared photo and speaker profile without any deck configuration', () => {
    const wrapper = mountOutro()

    expect(wrapper.getComponent(BackgroundImage).props('img')).toBe(outroBackground)
    expect(wrapper.get('.speaker-profile').classes()).toContain('speaker-profile-on-photo')
    expect(wrapper.find('.closing-photo-shade').exists()).toBe(true)
    expect(wrapper.text()).toContain('Estéban Soubiran')
    expect(wrapper.text()).toContain('Agent Builder at Takima')
    expect(wrapper.getComponent(Card).exists()).toBe(true)
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Thank you!')
    expect(wrapper.findComponent(Footer).exists()).toBe(false)
    expect(wrapper.findComponent(Fireworks).exists()).toBe(false)
    expect(wrapper.get('img').attributes('src')).toBe('https://github.com/barbapapazes.png')
    expect(wrapper.get('img').attributes('alt')).toBe('')
    expect(wrapper.get('img').classes()).toContain('rounded-2xl')
  })

  it('shows the founder projects and social links in the common profile', () => {
    const wrapper = mountOutro()

    expect(wrapper.text()).toContain('Founder of')
    expect(wrapper.get('a[href="https://inalia.app"]').text()).toContain('Inalia')
    expect(wrapper.get('a[href="https://inalia.app"] img').attributes('src')).toBe(inaliaFavicon)
    expect(wrapper.get('a[href="https://mnemorio.app"]').text()).toContain('Mnemorio')
    expect(wrapper.get('a[href="https://mnemorio.app"] img').attributes('src')).toBe(mnemorioFavicon)
    expect(wrapper.get('a[href="https://oniralo.app/"]').text()).toContain('Oniralo')
    expect(wrapper.get('a[href="https://oniralo.app/"] img').attributes('src')).toBe(oniraloFavicon)
    expect(wrapper.findAll('.project-badge').map(link => link.text())).toEqual(['Inalia', 'Mnemorio', 'Oniralo'])
    expect(wrapper.get('a[href="https://soubiran.dev"]').text()).toContain('soubiran.dev')
    expect(wrapper.get('a[href="https://github.com/barbapapazes"]').text()).toBe('@barbapapazes')
    expect(wrapper.get('a[href="https://linkedin.com/in/esteban25"]').text()).toBe('@esteban25')
    expect(wrapper.get('a[href="https://soubiran.dev"] span').classes()).toContain('i-ph-house-duotone')
    expect(wrapper.get('a[href="https://soubiran.dev"]').classes()).toContain('!font-normal')
  })

  it('provides the newsletter default without mutating slide frontmatter', () => {
    const wrapper = mountOutro()

    expect(wrapper.getComponent(AdditionalContent).props()).toMatchObject({
      url: 'https://beta.soubiran.dev/newsletter',
      label: 'Subscribe to the newsletter',
    })
    expect(wrapper.getComponent(Feedback).props('label')).toBe('Share your feedback')
    expect(slideContext.$frontmatter).toEqual({})
  })

  it('allows a deck to override the shared background', () => {
    slideContext.$frontmatter.img = '/custom-background.webp'
    const wrapper = mountOutro()

    expect(wrapper.getComponent(BackgroundImage).props('img')).toBe('/custom-background.webp')
    expect(wrapper.get('.speaker-profile').classes()).toContain('speaker-profile-on-photo')
  })

  it('resolves a themed background override', () => {
    slideContext.$frontmatter.img = { default: '/sea.webp', flowers: '/flowers.webp' }
    const wrapper = mountOutro()

    expect(wrapper.getComponent(BackgroundImage).props('img')).toBe('/sea.webp')
  })

  it('can explicitly disable the photo for a theme without leaving white text on a blank slide', () => {
    slideContext.$frontmatter.img = { default: false }
    const wrapper = mountOutro()

    expect(wrapper.findComponent(BackgroundImage).exists()).toBe(false)
    expect(wrapper.find('.closing-photo-shade').exists()).toBe(false)
    expect(wrapper.get('.speaker-profile').classes()).not.toContain('speaker-profile-on-photo')
    expect(wrapper.getComponent(Card).exists()).toBe(true)
  })

  it.each([true, false])('uses the common design even with the legacy speakerProfile flag set to %s', (value) => {
    slideContext.$frontmatter.speakerProfile = value
    const wrapper = mountOutro()

    expect(wrapper.find('.speaker-closing').exists()).toBe(true)
    expect(wrapper.getComponent(BackgroundImage).props('img')).toBe(outroBackground)
    expect(wrapper.find('h1').exists()).toBe(false)
  })

  it('preserves talk-specific action URLs and labels', () => {
    slideContext.$frontmatter.additionalContentUrl = 'https://example.com/resources'
    slideContext.$frontmatter.additionalContentLabel = 'Read the resources'
    slideContext.$frontmatter.customFeedbackLabel = 'How was this talk?'
    slideContext.$frontmatter.customFeedbackUrl = 'https://example.com/feedback'
    slideContext.$frontmatter.feedbackPlaceholder = false
    const wrapper = mountOutro()

    expect(wrapper.getComponent(AdditionalContent).props()).toMatchObject({
      url: 'https://example.com/resources',
      label: 'Read the resources',
    })
    expect(wrapper.getComponent(Feedback).props()).toMatchObject({
      label: 'How was this talk?',
      customFeedbackUrl: 'https://example.com/feedback',
      enablePlaceholder: false,
    })
  })

  it('allows a deck to hide the placeholder feedback QR until Inalia is connected', () => {
    slideContext.$frontmatter.feedbackPlaceholder = false
    const wrapper = mountOutro()

    expect(wrapper.getComponent(Feedback).props('enablePlaceholder')).toBe(false)
  })

  it('preserves the default feedback placeholder behavior', () => {
    const wrapper = mountOutro()

    expect(wrapper.getComponent(Feedback).props('enablePlaceholder')).toBe(true)
  })

  it('allows a slide to hide feedback while keeping the newsletter', () => {
    slideContext.$frontmatter.feedback = false
    const wrapper = mountOutro()

    expect(wrapper.findComponent(Feedback).exists()).toBe(false)
    expect(wrapper.findComponent(AdditionalContent).exists()).toBe(true)
  })
})
