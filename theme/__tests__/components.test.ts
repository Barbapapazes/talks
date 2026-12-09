import { resetSlideEnterCallbacks, slideEnterCallbacks } from '@slidev/client'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, inject, nextTick, provide } from 'vue'

import BackgroundImage from '../components/BackgroundImage.vue'
import Card from '../components/Card.vue'
import CardLayout from '../components/CardLayout.vue'
import DiagramPanel from '../components/DiagramPanel.vue'
import Footer from '../components/Footer.vue'
import FooterItem from '../components/FooterItem.vue'
import FooterLink from '../components/FooterLink.vue'
import Icon from '../components/Icon.vue'
import LazySlidevGraph from '../components/LazySlidevGraph.vue'
import Modal from '../components/Modal.vue'
import ProgressiveList from '../components/ProgressiveList.vue'
import RecapList from '../components/RecapList.vue'
import Tree from '../components/Tree.vue'
import { useTheme } from '../composables/useTheme'

const slideContext = {
  $frontmatter: {} as Record<string, unknown>,
  $clicks: 0,
  $slidev: {
    configs: {} as Record<string, unknown>,
  },
}

vi.mock('@slidev/client', async () => {
  const actual = await vi.importActual<typeof import('@slidev/client')>('@slidev/client')

  return {
    ...actual,
    useSlideContext: () => slideContext,
    useIsSlideActive: () => false,
  }
})

beforeEach(() => {
  resetSlideEnterCallbacks()
})

afterEach(() => {
  document.body.innerHTML = ''
  slideContext.$clicks = 0

  for (const key of Object.keys(slideContext.$frontmatter))
    delete slideContext.$frontmatter[key]

  for (const key of Object.keys(slideContext.$slidev.configs))
    delete slideContext.$slidev.configs[key]

  useTheme().clearCurrentTheme()
})

const dialogCloseKey = Symbol('dialog-close')

const DialogRootStub = defineComponent({
  props: {
    open: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:open'],
  setup(props, { emit, slots }) {
    const close = () => emit('update:open', false)
    provide(dialogCloseKey, close)

    return () => props.open
      ? h('div', { class: 'dialog-root' }, slots.default?.({ close }))
      : null
  },
})

const DialogPortalStub = defineComponent({
  setup(_, { slots }) {
    return () => h('div', { class: 'dialog-portal' }, slots.default?.())
  },
})

const DialogOverlayStub = defineComponent({
  setup() {
    return () => h('div', { class: 'dialog-overlay' })
  },
})

const DialogContentStub = defineComponent({
  setup(_, { attrs, slots }) {
    return () => h('div', { ...attrs, role: 'dialog' }, slots.default?.())
  },
})

const DialogTitleStub = defineComponent({
  setup(_, { slots }) {
    return () => h('h2', slots.default?.())
  },
})

const DialogDescriptionStub = defineComponent({
  setup(_, { slots }) {
    return () => h('p', slots.default?.())
  },
})

const DialogCloseStub = defineComponent({
  setup(_, { attrs, slots }) {
    const close = inject<() => void>(dialogCloseKey, () => {})

    return () => h('button', {
      'type': 'button',
      'aria-label': attrs['aria-label'] as string | undefined,
      'onClick': close,
    }, slots.default?.())
  },
})

const modalMountOptions = {
  global: {
    stubs: {
      DialogRoot: DialogRootStub,
      DialogPortal: DialogPortalStub,
      DialogOverlay: DialogOverlayStub,
      DialogContent: DialogContentStub,
      DialogTitle: DialogTitleStub,
      DialogDescription: DialogDescriptionStub,
      DialogClose: DialogCloseStub,
    },
  },
}

describe('backgroundImage', () => {
  it('renders nothing when no img is provided', () => {
    const wrapper = mount(BackgroundImage)
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders an img element when img is provided', () => {
    const wrapper = mount(BackgroundImage, {
      props: { img: '/test-image.jpg' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders with a custom alt text', () => {
    const wrapper = mount(BackgroundImage, {
      props: { img: '/test-image.jpg', alt: 'Custom alt text' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders with imgClass applied', () => {
    const wrapper = mount(BackgroundImage, {
      props: { img: '/test-image.jpg', imgClass: 'object-top' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('reads the image for the current theme from frontmatter', () => {
    slideContext.$frontmatter.img = {
      vite: '/vite-theme.jpg',
      webpack: '/webpack-theme.jpg',
    }

    useTheme().setCurrentTheme('webpack')

    const wrapper = mount(BackgroundImage)

    expect(wrapper.get('img').attributes('src')).toBe('/webpack-theme.jpg')
  })

  it('supports themed image props too', () => {
    useTheme().setCurrentTheme('vite')

    const wrapper = mount(BackgroundImage, {
      props: {
        img: {
          vite: '/vite-theme.jpg',
          webpack: '/webpack-theme.jpg',
        },
      },
    })

    expect(wrapper.get('img').attributes('src')).toBe('/vite-theme.jpg')
  })

  it('falls back to the default image when the theme is cleared', () => {
    slideContext.$frontmatter.img = {
      default: '/default-theme.jpg',
      vite: '/vite-theme.jpg',
    }

    const wrapper = mount(BackgroundImage)

    expect(wrapper.get('img').attributes('src')).toBe('/default-theme.jpg')
  })
})

describe('card', () => {
  it('renders correctly with default slot', () => {
    const wrapper = mount(Card, {
      slots: { default: '<p>Card content</p>' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('diagramPanel', () => {
  it('renders its slot and forwards layout classes and accessibility attributes', () => {
    const wrapper = mount(DiagramPanel, {
      props: { 'class': 'p-4', 'aria-label': 'Predictions' },
      slots: { default: '<p>Next token</p>' },
    })
    expect(wrapper.get('p').text()).toBe('Next token')
    expect(wrapper.classes()).toContain('p-4')
    expect(wrapper.attributes('aria-label')).toBe('Predictions')
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('icon', () => {
  it('renders correctly with a name', () => {
    const wrapper = mount(Icon, {
      props: { name: 'i-ph-house-duotone' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders correctly with a name and class', () => {
    const wrapper = mount(Icon, {
      props: { name: 'i-ph-house-duotone', class: 'size-4' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('footer', () => {
  it('renders correctly with default slot', () => {
    const wrapper = mount(Footer, {
      slots: { default: '<span>Footer content</span>' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('footerItem', () => {
  it('renders correctly with default slot', () => {
    const wrapper = mount(FooterItem, {
      slots: { default: '<span>Item content</span>' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders correctly with text prop', () => {
    const wrapper = mount(FooterItem, {
      props: { text: 'Footer item text' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('footerLink', () => {
  it('renders correctly with href and text', () => {
    const wrapper = mount(FooterLink, {
      props: {
        href: 'https://example.com',
        text: 'Example',
      },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders correctly with href, text and icon', () => {
    const wrapper = mount(FooterLink, {
      props: {
        href: 'https://example.com',
        text: 'Example',
        icon: 'i-ph-house-duotone size-4',
      },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('cardLayout', () => {
  it('supports themed images while preserving the outside slot', () => {
    useTheme().setCurrentTheme('vite')
    const wrapper = mount(CardLayout, {
      props: {
        position: 'center',
        img: { default: '/default.jpg', vite: '/vite.jpg' },
        imgClass: 'object-bottom',
      },
      slots: {
        default: '<p>Card content</p>',
        outside: '<div class="outside-content">Outside</div>',
      },
    })

    expect(wrapper.get('img').attributes('src')).toBe('/vite.jpg')
    expect(wrapper.get('img').classes()).toContain('object-bottom')
    expect(wrapper.get('.outside-content').text()).toBe('Outside')
  })

  it.each([
    'top-left',
    'top-center',
    'top-right',
    'center-left',
    'center',
    'center-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ] as const)('renders correctly with position "%s"', (position) => {
    const wrapper = mount(CardLayout, {
      props: {
        position,
        img: '/test-image.jpg',
      },
      slots: { default: '<p>Card content</p>' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders correctly with imgClass', () => {
    const wrapper = mount(CardLayout, {
      props: {
        position: 'center',
        img: '/test-image.jpg',
        imgClass: 'object-top',
      },
      slots: { default: '<p>Card content</p>' },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })

  it('applies custom positionClass to the positioned card container', () => {
    const wrapper = mount(CardLayout, {
      props: {
        position: 'bottom-left',
        img: '/test-image.jpg',
        positionClass: 'right-2/5',
      },
      slots: { default: '<p>Card content</p>' },
    })

    expect(wrapper.find('.absolute.bottom-10.left-14.right-2\\/5').exists()).toBe(true)
  })

  it('renders correctly with outside slot', () => {
    const wrapper = mount(CardLayout, {
      props: {
        position: 'bottom-left',
        img: '/test-image.jpg',
      },
      slots: {
        default: '<p>Card content</p>',
        outside: '<div class="outside-content">Outside</div>',
      },
    })
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('tree', () => {
  const items = [
    {
      title: 'src',
      children: [
        {
          title: 'main.ts',
        },
      ],
    },
    {
      id: 'package-json',
      title: 'package.json',
    },
  ]

  it('renders correctly with the panel variant', () => {
    const wrapper = mount(Tree, {
      props: {
        name: 'Project Files',
        items,
        defaultExpanded: ['src'],
      },
    })

    expect(wrapper.html()).toMatchSnapshot()
  })

  it('renders correctly with the plain variant', () => {
    const wrapper = mount(Tree, {
      props: {
        name: 'Project Files',
        items,
        defaultExpanded: ['src'],
        variant: 'plain',
      },
    })

    expect(wrapper.html()).toMatchSnapshot()
  })

  it('emits the selected item when a row is clicked', async () => {
    const wrapper = mount(Tree, {
      props: {
        items,
        defaultExpanded: ['src'],
      },
    })

    await wrapper.get('[role="treeitem"]').trigger('click')

    expect(wrapper.emitted('select')).toEqual([
      [items[0]],
    ])
  })

  it('infers icons from folder names and file extensions while keeping explicit icons', () => {
    const wrapper = mount(Tree, {
      props: {
        items: [
          {
            title: 'dist',
            children: [
              {
                title: 'assets',
                children: [
                  {
                    title: 'image-BTTwLOJ2.jpg',
                  },
                  {
                    title: 'vite.config.ts',
                  },
                  {
                    title: 'README.md',
                    icon: 'i-custom-readme-icon',
                  },
                ],
              },
            ],
          },
        ],
        defaultExpanded: ['dist', 'assets'],
      },
    })

    const html = wrapper.html()

    expect(html).toContain('i-vscode-icons-folder-type-dist-opened')
    expect(html).toContain('i-vscode-icons-folder-type-asset-opened')
    expect(html).toContain('i-vscode-icons-file-type-image')
    expect(html).toContain('i-vscode-icons-file-type-vite')
    expect(html).toContain('i-custom-readme-icon')
  })
})

describe('modal', () => {
  it('does not render dialog content when closed', () => {
    const wrapper = mount(Modal, {
      ...modalMountOptions,
      props: {
        open: false,
        title: 'Hidden modal',
      },
      slots: {
        default: '<div>Invisible content</div>',
      },
    })

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Invisible content')
  })

  it('renders dialog content, title and footer when open', () => {
    const wrapper = mount(Modal, {
      ...modalMountOptions,
      props: {
        open: true,
        title: 'Shared modal',
        description: 'Reusable dialog wrapper',
      },
      slots: {
        default: '<div class="modal-body">Body content</div>',
        footer: '<button type="button">Done</button>',
      },
    })

    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Shared modal')
    expect(wrapper.text()).toContain('Reusable dialog wrapper')
    expect(wrapper.text()).toContain('Body content')
    expect(wrapper.text()).toContain('Done')
  })

  it('emits update:open when the close button is clicked', async () => {
    const wrapper = mount(Modal, {
      ...modalMountOptions,
      props: {
        open: true,
        title: 'Closable modal',
        description: 'Close me if you can',
      },
      slots: {
        default: '<div>Body content</div>',
      },
    })

    await wrapper.get('[aria-label="Close modal"]').trigger('click')

    expect(wrapper.emitted('update:open')).toEqual([
      [false],
    ])
  })
})

describe('progressiveList', () => {
  it('renders object labels with HTML and inline code', () => {
    const wrapper = mount(ProgressiveList, {
      props: {
        items: [
          { label: '<span>Portfolio</span>' },
          { label: 'Build `apps`' },
        ],
      },
      global: {
        directives: { click: {} },
      },
    })

    const items = wrapper.findAll('[data-progressive-list-item]')
    expect(items).toHaveLength(2)
    expect(items[0].get('span span').text()).toBe('Portfolio')
    expect(items[1].get('code').text()).toBe('apps')
    expect(items[1].get('code').classes()).toContain('font-mono')
    expect(wrapper.findAll('.inline-flex')).toHaveLength(0)
  })

  it('renders items with optional icons and dims them as they are revealed', () => {
    const items = [
      { label: 'Portfolio' },
      { label: 'SaaS `apps`', icon: 'i-ph-cloud-duotone' },
      { label: 'Internal tools' },
    ]
    const mountProgressiveList = ($clicks: number) => {
      slideContext.$clicks = $clicks

      return mount(ProgressiveList, {
        props: { items },
        global: {
          directives: { click: {} },
        },
      })
    }

    const wrapper = mountProgressiveList(2)
    const renderedItems = wrapper.findAll('[data-progressive-list-item]')
    expect(renderedItems.map(item => item.text())).toEqual(['Portfolio', 'SaaS apps', 'Internal tools'])
    expect(renderedItems[1].get('.i-ph-cloud-duotone').classes()).toContain('size-6')
    expect(renderedItems[1].classes()).toContain('flex')
    expect(renderedItems[1].get('code').text()).toBe('apps')
    expect(renderedItems[2].find('.inline-flex').exists()).toBe(false)
    expect(renderedItems[0].classes()).toContain('opacity-20')
    expect(renderedItems[1].classes()).not.toContain('opacity-20')

    const afterThirdClick = mountProgressiveList(3).findAll('[data-progressive-list-item]')
    expect(afterThirdClick[1].classes()).toContain('opacity-20')
    expect(afterThirdClick[2].classes()).not.toContain('opacity-20')

    const afterExtraClick = mountProgressiveList(4).findAll('[data-progressive-list-item]')
    expect(afterExtraClick.every(item => !item.classes().includes('opacity-20'))).toBe(true)
  })

  it('dims previously revealed items until an extra click clears the dimming', () => {
    const mountProgressiveList = ($clicks: number) => {
      slideContext.$clicks = $clicks

      return mount(ProgressiveList, {
        props: {
          items: [
            { label: 'Glitches' },
            { label: 'Cyclic dependencies' },
            { label: 'Mutable state' },
          ],
        },
        global: {
          directives: {
            click: {},
          },
        },
      })
    }

    const afterSecondClick = mountProgressiveList(2).findAll('[data-progressive-list-item]')
    expect(afterSecondClick[0].classes()).toContain('opacity-20')
    expect(afterSecondClick[1].classes()).not.toContain('opacity-20')
    expect(afterSecondClick[2].classes()).not.toContain('opacity-20')

    const afterThirdClick = mountProgressiveList(3).findAll('[data-progressive-list-item]')
    expect(afterThirdClick[0].classes()).toContain('opacity-20')
    expect(afterThirdClick[1].classes()).toContain('opacity-20')
    expect(afterThirdClick[2].classes()).not.toContain('opacity-20')

    const afterExtraClick = mountProgressiveList(4).findAll('[data-progressive-list-item]')
    for (const item of afterExtraClick)
      expect(item.classes()).not.toContain('opacity-20')
  })
})

describe('recapList', () => {
  it('renders recap items without owning the slide title', () => {
    const wrapper = mount(RecapList, {
      props: {
        items: [
          {
            title: 'Un serveur web pour le développement',
            description: 'Il fait transiter des requêtes qu\'on transformera à la volée',
          },
          {
            title: 'Un bundler pour la production',
            description: 'Il transforme notre code pour la production',
          },
          {
            title: 'Un système de plugins',
            description: 'Pour étendre ses fonctionnalités et faire tout ce qu\'on veut',
          },
        ],
      },
      global: {
        directives: {
          click: {},
        },
      },
    })

    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.findAll('[data-recap-list-item]')).toHaveLength(3)
    expect(wrapper.html()).toMatchSnapshot()
  })
})

describe('lazySlidevGraph', () => {
  const slidevGraphStub = {
    name: 'SlidevGraph',
    props: ['id', 'items', 'clicks'],
    template: '<div data-test="slidev-graph" :data-id="id" :data-clicks="clicks" :data-items-count="items.length" />',
  }

  it('does not render the graph before the slide is entered', () => {
    const wrapper = mount(LazySlidevGraph, {
      props: {
        id: 'graph-theory',
        items: [],
      },
      global: {
        stubs: {
          SlidevGraph: slidevGraphStub,
        },
      },
    })

    expect(slideEnterCallbacks).toHaveLength(1)
    expect(wrapper.find('[data-test="slidev-graph"]').exists()).toBe(false)
  })

  it('renders the graph on slide enter and forwards props', async () => {
    const items = [
      {
        name: 'a',
        display: 'A',
        color: '#dc2626',
        clicks: 1,
      },
    ]

    const wrapper = mount(LazySlidevGraph, {
      props: {
        id: 'graph-theory',
        items,
      },
      global: {
        stubs: {
          SlidevGraph: slidevGraphStub,
        },
      },
    })

    slideEnterCallbacks[0]!()
    await nextTick()

    const graph = wrapper.get('[data-test="slidev-graph"]')
    expect(graph.attributes('data-id')).toBe('graph-theory')
    expect(graph.attributes('data-clicks')).toBe('0')
    expect(graph.attributes('data-items-count')).toBe('1')
    expect(wrapper.getComponent({ name: 'SlidevGraph' }).props('items')).toEqual(items)
  })
})
