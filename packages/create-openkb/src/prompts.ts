import { input, confirm } from '@inquirer/prompts'

export interface ProjectConfig {
  name: string
  demo: boolean
}

export async function runPrompts(): Promise<ProjectConfig> {
  const name = await input({
    message: 'Project name:',
    default: 'my-openkb'
  })
  const demo = await confirm({
    message: 'Load demo content?',
    default: true
  })
  return { name, demo }
}
