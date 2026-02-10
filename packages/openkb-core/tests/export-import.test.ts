import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase } from '../src/db/index.js'
import type { DbInstance } from '../src/db/connection.js'
import { exportKB, type ExportedKB } from '../src/services/export-service.js'
import { importKB } from '../src/services/import-service.js'
import { createKB, getKB, getKBMeta } from '../src/services/kb-service.js'
import { upsertSection } from '../src/services/section-service.js'
import { getChanges } from '../src/services/change-tracker.js'

describe('Export and Import', () => {
  let db: DbInstance
  const kbId = 'test-kb'

  const testKBData = {
    company_overview: {
      vision: 'Test vision',
      mission: 'Test mission',
      values: ['Value1', 'Value2'],
      organization: 'Flat org',
    },
    products: [
      {
        name: 'Product A',
        description: 'Test product',
        status: 'active' as const,
        roadmap: 'Q1 2026',
      },
    ],
    technology: {
      architecture: 'Microservices',
      tech_stack: ['Node.js', 'React'],
    },
    operations: {
      sops: ['SOP1'],
      workflows: ['Workflow1'],
    },
    sales_marketing: {
      icp: 'Mid-market',
      pricing: '$499/month',
      strategy: 'Product-led',
    },
    projects: [
      {
        name: 'Project A',
        objective: 'Build feature',
        status: 'active' as const,
        timeline: 'Q1 2026',
      },
    ],
    decisions: {
      log: [
        {
          decision: 'Adopt monorepo',
          date: '2025-11-15',
          owner: 'CTO',
        },
      ],
    },
    ai_notes: {
      usage_guidelines: 'Test guidelines',
    },
  }

  beforeEach(() => {
    db = createInMemoryDb()
    initDatabase(db)
  })

  describe('exportKB', () => {
    it('should export KB as JSON', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')
      expect(json).toBeDefined()
      expect(typeof json).toBe('string')

      const exported: ExportedKB = JSON.parse(json)
      expect(exported.metadata).toBeDefined()
      expect(exported.data).toBeDefined()
    })

    it('should export KB as YAML', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const yaml = exportKB(db, kbId, 'yaml')
      expect(yaml).toBeDefined()
      expect(typeof yaml).toBe('string')
      expect(yaml).toContain('metadata:')
      expect(yaml).toContain('data:')
    })

    it('should include metadata in export', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')
      const exported: ExportedKB = JSON.parse(json)

      expect(exported.metadata.id).toBe(kbId)
      expect(exported.metadata.name).toBe('Test KB')
      expect(exported.metadata.schema_version).toBe('v1')
      expect(exported.metadata.exported_at).toBeDefined()
    })

    it('should include KB data in export', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')
      const exported: ExportedKB = JSON.parse(json)

      expect(exported.data).toEqual(testKBData)
    })

    it('should throw for non-existent KB', async () => {
      expect(() => exportKB(db, 'nonexistent', 'json')).toThrow(
        'Knowledge base not found'
      )
    })

    it('should produce valid JSON format', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')

      expect(() => JSON.parse(json)).not.toThrow()
    })

    it('should format JSON with indentation', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')

      expect(json).toContain('\n')
      expect(json).toMatch(/\s{2}/)
    })
  })

  describe('importKB', () => {
    it('should import JSON data', async () => {
      createKB(db, kbId, 'Test KB')

      await importKB(db, kbId, testKBData, 'json')

      const kb = getKB(db, kbId)
      expect(kb).toEqual(testKBData)
    })

    it('should import YAML string', async () => {
      createKB(db, kbId, 'Test KB')

      const yaml = `
company_overview:
  vision: Test vision
  mission: Test mission
  values:
    - Value1
    - Value2
  organization: Flat org
products:
  - name: Product A
    description: Test product
    status: active
    roadmap: Q1 2026
technology:
  architecture: Microservices
  tech_stack:
    - Node.js
    - React
operations:
  sops:
    - SOP1
  workflows:
    - Workflow1
sales_marketing:
  icp: Mid-market
  pricing: '$499/month'
  strategy: Product-led
projects:
  - name: Project A
    objective: Build feature
    status: active
    timeline: Q1 2026
decisions:
  log:
    - decision: Adopt monorepo
      date: '2025-11-15'
      owner: CTO
ai_notes:
  usage_guidelines: Test guidelines
`

      await importKB(db, kbId, yaml, 'yaml')

      const kb = getKB(db, kbId)
      expect(kb?.company_overview.vision).toBe('Test vision')
      expect(kb?.products[0].name).toBe('Product A')
    })

    it('should import JSON string', async () => {
      createKB(db, kbId, 'Test KB')

      const jsonString = JSON.stringify(testKBData)
      await importKB(db, kbId, jsonString, 'json')

      const kb = getKB(db, kbId)
      expect(kb).toEqual(testKBData)
    })

    it('should import wrapped format with metadata', async () => {
      createKB(db, kbId, 'Test KB')

      const wrapped = {
        metadata: {
          id: 'ignored',
          name: 'ignored',
          schema_version: 'v1',
          exported_at: new Date().toISOString(),
        },
        data: testKBData,
      }

      await importKB(db, kbId, JSON.stringify(wrapped), 'json')

      const kb = getKB(db, kbId)
      expect(kb).toEqual(testKBData)
    })

    it('should validate imported data against schema', async () => {
      createKB(db, kbId, 'Test KB')

      const invalid = {
        company_overview: { vision: 'test' },
      }

      await expect(importKB(db, kbId, invalid, 'json')).rejects.toThrow()
    })

    it('should track import change', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const changes = getChanges(db, kbId)
      const importChange = changes.find((c) => c.type === 'import')

      expect(importChange).toBeDefined()
      expect(importChange?.detail).toContain('json')
    })
  })

  describe('Roundtrip export/import', () => {
    it('should preserve data through export/import cycle', async () => {
      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, testKBData, 'json')

      const json = exportKB(db, kbId, 'json')
      const exported: ExportedKB = JSON.parse(json)

      const db2 = createInMemoryDb()
      initDatabase(db2)
      const kbId2 = 'imported-kb'
      createKB(db2, kbId2, 'Imported KB')

      await importKB(db2, kbId2, exported.data, 'json')

      const kb1 = getKB(db, kbId)
      const kb2 = getKB(db2, kbId2)

      expect(kb2).toEqual(kb1)
    })

    it('should preserve complex nested structures', async () => {
      const complexData = {
        company_overview: {
          vision: 'Vision with special chars: @#$%',
          mission: 'Mission\nwith\nnewlines',
          values: ['Value 1', 'Value with "quotes"', "Value with 'apostrophe'"],
          organization: 'Organization',
        },
        products: [
          {
            name: 'Product "A" <special>',
            description: 'Description with unicode: 你好',
            status: 'active' as const,
            roadmap: 'Roadmap with unicode & special chars',
          },
        ],
        technology: {
          architecture: 'Tech architecture',
          tech_stack: ['Tool 1', 'Tool-2', 'Tool_3', 'Tool.4'],
        },
        operations: {
          sops: ['SOP with "quotes" and\nnewlines'],
          workflows: ['Workflow'],
        },
        sales_marketing: {
          icp: 'ICP',
          pricing: 'Pricing',
          strategy: 'Strategy',
        },
        projects: [
          {
            name: 'Project',
            objective: 'Objective',
            status: 'active' as const,
            timeline: 'Timeline',
          },
        ],
        decisions: {
          log: [
            {
              decision: 'Decision with unicode: 日本語',
              date: '2025-11-15',
              owner: 'Owner',
            },
          ],
        },
        ai_notes: {
          usage_guidelines: 'Guidelines',
        },
      }

      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, complexData, 'json')

      const json = exportKB(db, kbId, 'json')
      const exported: ExportedKB = JSON.parse(json)

      expect(exported.data).toEqual(complexData)
    })

    it('should handle custom sections in roundtrip', async () => {
      const withCustom = {
        ...testKBData,
        custom_legal: { terms: 'Terms of Service' },
        custom_compliance: { certifications: ['SOC2', 'ISO27001'] },
      }

      createKB(db, kbId, 'Test KB')
      await importKB(db, kbId, withCustom, 'json')

      const json = exportKB(db, kbId, 'json')
      const exported: ExportedKB = JSON.parse(json)

      expect((exported.data as any).custom_legal).toBeDefined()
      expect((exported.data as any).custom_compliance).toBeDefined()
    })
  })

  describe('Error handling', () => {
    it('should throw on invalid JSON format', async () => {
      createKB(db, kbId, 'Test KB')

      await expect(importKB(db, kbId, 'not valid json {]', 'json')).rejects.toThrow()
    })

    it('should throw on invalid YAML format', async () => {
      createKB(db, kbId, 'Test KB')

      await expect(importKB(db, kbId, 'invalid:\n  - yaml:\n  broken:', 'yaml')).rejects.toThrow()
    })
  })
})
