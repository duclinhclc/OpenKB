#!/usr/bin/env node
import { Command } from 'commander'
import chalk from 'chalk'
import ora from 'ora'
import { runPrompts } from './prompts.js'
import { scaffold } from './scaffolder.js'
import { bootstrap } from './bootstrap.js'
import path from 'node:path'
import fs from 'node:fs'
import type { ProjectConfig } from './prompts.js'

const program = new Command()
  .name('create-openkb')
  .description('Create a new OpenKB knowledge base project')
  .version('1.0.0')
  .argument('[name]', 'Project name')
  .option('--demo', 'Include demo content', true)
  .option('--no-demo', 'Skip demo content')
  .action(async (name: string | undefined, opts: { demo: boolean }) => {
    console.log(chalk.bold('\n🧠 Create OpenKB\n'))

    let config: ProjectConfig
    if (name) {
      config = { name, demo: opts.demo }
    } else {
      config = await runPrompts()
    }

    const targetDir = path.resolve(process.cwd(), config.name)

    if (fs.existsSync(targetDir)) {
      console.error(chalk.red(`Directory "${config.name}" already exists`))
      process.exit(1)
    }

    // Scaffold
    const spinner = ora('Creating project...').start()
    await scaffold(targetDir, config)
    spinner.succeed('Project created')

    // Bootstrap
    spinner.start('Installing dependencies...')
    const ok = await bootstrap(targetDir, config)
    if (ok) {
      spinner.succeed('Dependencies installed')
    } else {
      spinner.fail('Bootstrap failed')
      process.exit(1)
    }

    // Success message
    printSuccess(config)
  })

function printSuccess(config: ProjectConfig): void {
  console.log(chalk.green.bold('\n✅ OpenKB is ready!\n'))
  console.log(`  ${chalk.cyan('Web UI:')}         http://localhost:4100`)
  console.log(`  ${chalk.cyan('API:')}            http://localhost:4101`)
  console.log(`  ${chalk.cyan('Knowledge Link:')} http://localhost:4101/kb/default`)
  console.log(`\n  ${chalk.bold('Next steps:')}`)
  console.log(`    cd ${config.name}`)
  console.log(`    npm start`)
  console.log()
}

program.parse()
