import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {projectId: '7qeyzarh', dataset: 'production'},
  deployment: {autoUpdates: true},
})
