import chalk from 'chalk'
import Table from 'cli-table3'

export function success(msg: string): void {
  console.log(chalk.green('✓'), msg)
}

export function error(msg: string): void {
  console.error(chalk.red('✗'), msg)
}

export function info(msg: string): void {
  console.log(chalk.blue('ℹ'), msg)
}

export function warn(msg: string): void {
  console.warn(chalk.yellow('⚠'), msg)
}

export function table(headers: string[], rows: string[][]): void {
  const tbl = new Table({
    head: headers.map(h => chalk.cyan(h)),
    style: { head: [], border: [] },
  })

  rows.forEach(row => tbl.push(row))
  console.log(tbl.toString())
}

export function banner(text: string): void {
  console.log(chalk.bold.cyan(`\n${text}\n`))
}
