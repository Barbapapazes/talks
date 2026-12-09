import { defineVitePluginsSetup } from '@slidev/types'
import frontmatterImages from '../plugins/frontmatter-images'
import visualize from '../plugins/visualize'

export default defineVitePluginsSetup(options => [
  frontmatterImages(),
  visualize(options),
])
