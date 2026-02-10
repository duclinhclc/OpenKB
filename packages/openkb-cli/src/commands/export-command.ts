import type { Command } from 'commander'
import { writeFileSync } from 'node:fs'
import { createDb, exportKB } from '@openkb/core'
import { success, error, info } from '../utils/output-formatter.js'

export function registerExportCommand(program: Command): void {
  program
    .command('export')
    .description('Export knowledge base')
    .option('--kb <id>', 'Knowledge base ID', 'default')
    .option('--format <format>', 'Export format (json|yaml)', 'json')
    .option('--output <path>', 'Output file path (default: stdout)')
    .option('--db <path>', 'Database file path', './openkb.db')
    .action((options) => {
      try {
        const db = createDb(options.db)

        info(`Exporting KB: ${options.kb}`)

        const format = options.format.toLowerCase()
        if (format !== 'json' && format !== 'yaml') {
          error('Invalid format. Use "json" or "yaml"')
          process.exit(1)
        }

        const exported = exportKB(db, options.kb, format as 'json' | 'yaml')

        if (options.output) {
          writeFileSync(options.output, exported, 'utf-8')
          success(`Exported to: ${options.output}`)
        } else {
          console.log(exported)
        }

        db.$client.close()
      } catch (err) {
        error(`Export failed: ${err instanceof Error ? err.message : String(err)}`)
        process.exit(1)
      }
    })
}
