import fs from 'node:fs'
import path from 'node:path'
import type { ProjectConfig } from './prompts.js'
import { getPackageJson, getEnvFile, getReadme, getGitignore } from './templates.js'

export async function scaffold(targetDir: string, config: ProjectConfig): Promise<void> {
  // Create project directory
  fs.mkdirSync(targetDir, { recursive: true })

  // Create data subdirectory
  const dataDir = path.join(targetDir, 'data')
  fs.mkdirSync(dataDir, { recursive: true })

  // Write package.json
  const packageJsonPath = path.join(targetDir, 'package.json')
  fs.writeFileSync(packageJsonPath, getPackageJson(config), 'utf-8')

  // Write .env
  const envPath = path.join(targetDir, '.env')
  fs.writeFileSync(envPath, getEnvFile(config), 'utf-8')

  // Write .gitignore
  const gitignorePath = path.join(targetDir, '.gitignore')
  fs.writeFileSync(gitignorePath, getGitignore(), 'utf-8')

  // Write README.md
  const readmePath = path.join(targetDir, 'README.md')
  fs.writeFileSync(readmePath, getReadme(config), 'utf-8')
}
