import type { Command } from 'commander'
import { checkAll } from '../utils/prerequisites-checker.js'
import { success, error, info, banner } from '../utils/output-formatter.js'

export function registerDoctorCommand(program: Command): void {
  program
    .command('doctor')
    .description('Check system prerequisites')
    .option('--silent', 'Run checks silently (exit code only)')
    .action(async (options) => {
      if (!options.silent) {
        banner('OpenKB Doctor - System Prerequisites Check')
      }

      const results = await checkAll()
      let allPassed = true

      for (const result of results) {
        if (!options.silent) {
          if (result.passed) {
            success(result.message)
          } else {
            error(result.message)
            allPassed = false
          }
        } else {
          if (!result.passed) {
            allPassed = false
          }
        }
      }

      if (!options.silent) {
        console.log()
        if (allPassed) {
          info('All checks passed! System is ready.')
        } else {
          error('Some checks failed. Please fix the issues above.')
        }
      }

      process.exit(allPassed ? 0 : 1)
    })
}
