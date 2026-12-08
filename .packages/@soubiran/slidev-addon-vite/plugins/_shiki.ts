import { transformerRemoveComments } from '@shikijs/transformers'

export const shikiOptions = {
  themes: {
    light: 'github-light',
    dark: 'github-dark',
  },
  includeExplanation: true,
  // Keep the scope and color tokenization passes complete under parallel builds.
  tokenizeTimeLimit: 0,
  transformers: [
    transformerRemoveComments(),
  ],
  colorReplacements: {
    '#fff': 'transparent',
  },
}
