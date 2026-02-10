import type { Command } from 'commander'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { createDb, initDatabase, seedDemoKB, getKB } from '@openkb/core'
import { checkAll } from '../utils/prerequisites-checker.js'
import { startServer } from '../utils/process-manager.js'
import { success, error, info, banner } from '../utils/output-formatter.js'

async function waitForHealthCheck(
  maxAttempts = 30,
  delayMs = 1000
): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await fetch('http://localhost:4101/health')
      if (response.ok) {
        return true
      }
    } catch (err) {
      // Server not ready yet
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }
  return false
}

export function registerStartCommand(program: Command): void {
  program
    .command('start')
    .description('Start OpenKB server')
    .option('--db <path>', 'Database file path', './openkb.db')
    .action(async (options) => {
      banner('OpenKB - Starting Server')

      // Run doctor checks silently
      info('Running system checks...')
      const results = await checkAll()
      const failed = results.filter((r) => !r.passed)

      if (failed.length > 0) {
        error('System checks failed:')
        failed.forEach((r) => error(`  ${r.message}`))
        process.exit(1)
      }

      success('System checks passed')

      // Initialize database
      info('Initializing database...')
      const db = createDb(options.db)
      initDatabase(db)

      // Check if we need to seed demo data
      try {
        const defaultKB = getKB(db, 'default')
        if (!defaultKB) {
          info('Seeding demo data...')
          await seedDemoKB(db)
          success('Demo data seeded')
        }
      } catch (err) {
        info('Seeding demo data...')
        await seedDemoKB(db)
        success('Demo data seeded')
      }

      db.$client.close()
      success('Database ready')

      // Find API entry point
      const apiEntryPath = resolve(
        process.cwd(),
        'packages/openkb-api/dist/index.js'
      )

      if (!existsSync(apiEntryPath)) {
        error(`API entry point not found at: ${apiEntryPath}`)
        error('Please build the API package first: pnpm --filter @openkb/api build')
        process.exit(1)
      }

      // Start server in foreground
      info('Starting API server...')
      const child = startServer(apiEntryPath)

      // Wait for health check
      info('Waiting for server to be ready...')
      const ready = await waitForHealthCheck()

      if (!ready) {
        error('Server failed to start within 30 seconds')
        process.exit(1)
      }

      console.log()
      success('OpenKB is running!')
      console.log()
      info(`  UI:  http://localhost:4100`)
      info(`  API: http://localhost:4101`)
      info(`  KB:  http://localhost:4100/kb/default`)
      console.log()
      info('Press Ctrl+C to stop the server')

      // Handle graceful shutdown
      process.on('SIGINT', () => {
        console.log()
        info('Shutting down...')
        child.kill('SIGTERM')
        process.exit(0)
      })

      process.on('SIGTERM', () => {
        child.kill('SIGTERM')
        process.exit(0)
      })

      // Wait for child process to exit
      child.on('exit', (code) => {
        if (code !== 0 && code !== null) {
          error(`Server exited with code ${code}`)
          process.exit(code)
        }
      })
    })
}
