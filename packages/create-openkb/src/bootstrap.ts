import { execSync } from 'node:child_process'
import path from 'node:path'
import type { ProjectConfig } from './prompts.js'

export async function bootstrap(targetDir: string, config: ProjectConfig): Promise<boolean> {
  try {
    // Run npm install
    execSync('npm install', {
      cwd: targetDir,
      stdio: 'inherit'
    })

    // Initialize database and optionally seed demo data
    const coreModulePath = path.join(targetDir, 'node_modules/@openkb/core/dist/index.js')
    const { createDb, initDatabase, seedDemoKB } = await import(coreModulePath)

    // Create and initialize DB
    const dbPath = path.join(targetDir, 'data/openkb.db')
    const db = createDb(dbPath)
    await initDatabase(db)

    // Seed demo data if requested
    if (config.demo) {
      await seedDemoKB(db)
    }

    return true
  } catch (error) {
    console.error('Bootstrap error:', error)
    return false
  }
}
