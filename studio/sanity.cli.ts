import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: 'tag9nehn', dataset: 'production'},
  deployment: {autoUpdates: true},
})
