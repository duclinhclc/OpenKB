import type { Command } from 'commander'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { createDb, importKB, initDatabase, upsertSection } from '@openkb/core'
import { success, error, info } from '../utils/output-formatter.js'

function scanDirectory(dirPath: string): string[] {
  const files: string[] = []
  const entries = readdirSync(dirPath)

  for (const entry of entries) {
    const fullPath = join(dirPath, entry)
    const stat = statSync(fullPath)

    if (stat.isDirectory()) {
      files.push(...scanDirectory(fullPath))
    } else {
      const ext = extname(entry).toLowerCase()
      if (['.json', '.yaml', '.yml'].includes(ext)) {
        files.push(fullPath)
      }
    }
  }

  return files
}

export function registerIngestCommand(program: Command): void {
  program
    .command('ingest')
    .description('Ingest knowledge from files or URLs')
    .argument('[path]', 'Directory path to scan for files')
    .option('--url <url>', 'URL to fetch and ingest')
    .option('--kb <id>', 'Knowledge base ID', 'default')
    .option('--db <path>', 'Database file path', './openkb.db')
    .action(async (path, options) => {
      try {
        const db = createDb(options.db)
        initDatabase(db)

        let filesProcessed = 0
        let sectionsUpdated = 0

        // Ingest from URL
        if (options.url) {
          info(`Fetching content from: ${options.url}`)

          const response = await fetch(options.url)
          if (!response.ok) {
            error(`Failed to fetch URL: ${response.statusText}`)
            process.exit(1)
          }

          const content = await response.text()
          const urlKey = new URL(options.url).pathname.replace(/\//g, '-') || 'url-content'

          await upsertSection(db, options.kb, urlKey, options.url, content)

          sectionsUpdated++
          success(`Ingested content from URL as section: ${urlKey}`)
        }

        // Ingest from directory
        if (path) {
          info(`Scanning directory: ${path}`)

          const files = scanDirectory(path)
          info(`Found ${files.length} files`)

          for (const file of files) {
            try {
              const content = readFileSync(file, 'utf-8')
              const format = extname(file).toLowerCase().slice(1) as 'json' | 'yaml'

              const data = format === 'json' ? content : content

              await importKB(db, options.kb, data, format === 'yaml' ? 'yaml' : 'json')

              filesProcessed++
              info(`Imported: ${file}`)
            } catch (err) {
              error(`Failed to import ${file}: ${err instanceof Error ? err.message : String(err)}`)
            }
          }

          sectionsUpdated = filesProcessed
        }

        if (!options.url && !path) {
          error('Please provide either a path or --url option')
          process.exit(1)
        }

        console.log()
        success(`Ingestion complete!`)
        info(`Files processed: ${filesProcessed}`)
        info(`Sections updated: ${sectionsUpdated}`)

        db.$client.close()
      } catch (err) {
        error(`Ingest failed: ${err instanceof Error ? err.message : String(err)}`)
        process.exit(1)
      }
    })
}
