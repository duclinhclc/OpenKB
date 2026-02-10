import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase } from '../src/db/index.js'
import type { DbInstance } from '../src/db/connection.js'
import {
  upsertSection,
  getSection,
  deleteSection,
} from '../src/services/section-service.js'
import { createKB } from '../src/services/kb-service.js'
import { getChanges } from '../src/services/change-tracker.js'

describe('Section Service', () => {
  let db: DbInstance
  const kbId = 'test-kb'

  beforeEach(() => {
    db = createInMemoryDb()
    initDatabase(db)
    createKB(db, kbId, 'Test KB')
  })

  describe('upsertSection - create', () => {
    it('should create a new section', async () => {
      const sectionData = {
        vision: 'Test vision',
        mission: 'Test mission',
      }

      await upsertSection(db, kbId, 'company_overview', 'Company Overview', sectionData)

      const section = getSection(db, kbId, 'company_overview')
      expect(section).toBeDefined()
      expect(section?.key).toBe('company_overview')
      expect(section?.title).toBe('Company Overview')
      expect(section?.content).toEqual(sectionData)
    })

    it('should create section with array content', async () => {
      const products = [
        { name: 'ProductA', status: 'active' },
        { name: 'ProductB', status: 'planned' },
      ]

      await upsertSection(db, kbId, 'products', 'Products', products)

      const section = getSection(db, kbId, 'products')
      expect(section?.content).toEqual(products)
    })

    it('should create section with string content', async () => {
      const content = 'Simple string content'

      await upsertSection(db, kbId, 'notes', 'Notes', content)

      const section = getSection(db, kbId, 'notes')
      expect(section?.content).toBe(content)
    })

    it('should generate unique ID for section', async () => {
      await upsertSection(db, kbId, 'section1', 'Section 1', { data: 'test' })
      await upsertSection(db, kbId, 'section2', 'Section 2', { data: 'test' })

      const section1 = getSection(db, kbId, 'section1')
      const section2 = getSection(db, kbId, 'section2')

      expect(section1?.id).toBeDefined()
      expect(section2?.id).toBeDefined()
      expect(section1?.id).not.toBe(section2?.id)
    })

    it('should set created and updated timestamps', async () => {
      const beforeCreate = new Date()
      await upsertSection(db, kbId, 'test', 'Test', { data: 'test' })
      const afterCreate = new Date()

      const section = getSection(db, kbId, 'test')
      expect(section?.createdAt).toBeDefined()
      expect(section?.updatedAt).toBeDefined()
      expect(section!.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime())
      expect(section!.createdAt.getTime()).toBeLessThanOrEqual(afterCreate.getTime())
    })
  })

  describe('upsertSection - update', () => {
    it('should update existing section', async () => {
      const originalData = { vision: 'Original vision' }
      await upsertSection(db, kbId, 'company_overview', 'Company', originalData)

      const originalSection = getSection(db, kbId, 'company_overview')
      const originalId = originalSection?.id

      const updatedData = { vision: 'Updated vision', mission: 'New mission' }
      await upsertSection(db, kbId, 'company_overview', 'Company Overview', updatedData)

      const updatedSection = getSection(db, kbId, 'company_overview')
      expect(updatedSection?.id).toBe(originalId)
      expect(updatedSection?.content).toEqual(updatedData)
    })

    it('should update title on upsert', async () => {
      await upsertSection(db, kbId, 'section', 'Old Title', { data: 'test' })

      await upsertSection(db, kbId, 'section', 'New Title', { data: 'test' })

      const section = getSection(db, kbId, 'section')
      expect(section?.title).toBe('New Title')
    })

    it('should update timestamp on upsert', async () => {
      await upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      const originalSection = getSection(db, kbId, 'section')

      // Small delay to ensure timestamp difference
      await new Promise((resolve) => setTimeout(resolve, 10))

      await upsertSection(db, kbId, 'section', 'Section', { data: 'updated' })
      const updatedSection = getSection(db, kbId, 'section')

      expect(updatedSection!.updatedAt.getTime()).toBeGreaterThanOrEqual(
        originalSection!.updatedAt.getTime()
      )
    })

    it('should preserve created timestamp on update', async () => {
      await upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      const originalSection = getSection(db, kbId, 'section')

      await upsertSection(db, kbId, 'section', 'Section', { data: 'updated' })
      const updatedSection = getSection(db, kbId, 'section')

      expect(updatedSection?.createdAt).toEqual(originalSection?.createdAt)
    })
  })

  describe('getSection', () => {
    it('should return null for non-existent section', async () => {
      const section = getSection(db, kbId, 'nonexistent')
      expect(section).toBeNull()
    })

    it('should return section by key', async () => {
      const data = { test: 'value' }
      await upsertSection(db, kbId, 'test-key', 'Test', data)

      const section = getSection(db, kbId, 'test-key')
      expect(section).toBeDefined()
      expect(section?.key).toBe('test-key')
    })

    it('should parse JSON content', async () => {
      const complexData = {
        nested: { value: 123 },
        array: [1, 2, 3],
        string: 'test',
      }
      await upsertSection(db, kbId, 'complex', 'Complex', complexData)

      const section = getSection(db, kbId, 'complex')
      expect(section?.content).toEqual(complexData)
    })

    it('should return section for specific KB only', async () => {
      const other = 'other-kb'
      createKB(db, other, 'Other KB')

      await upsertSection(db, kbId, 'section', 'Section', { data: 'test-kb' })
      await upsertSection(db, other, 'section', 'Section', { data: 'other-kb' })

      const testSection = getSection(db, kbId, 'section')
      const otherSection = getSection(db, other, 'section')

      expect(testSection?.content).toEqual({ data: 'test-kb' })
      expect(otherSection?.content).toEqual({ data: 'other-kb' })
    })
  })

  describe('deleteSection', () => {
    it('should delete section', async () => {
      await upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      expect(getSection(db, kbId, 'section')).toBeDefined()

      await deleteSection(db, kbId, 'section')

      expect(getSection(db, kbId, 'section')).toBeNull()
    })

    it('should be idempotent', async () => {
      await upsertSection(db, kbId, 'section', 'Section', { data: 'test' })

      await deleteSection(db, kbId, 'section')
      await deleteSection(db, kbId, 'section') // Should not throw

      expect(getSection(db, kbId, 'section')).toBeNull()
    })

    it('should only delete specified section', async () => {
      await upsertSection(db, kbId, 'section1', 'Section 1', { data: 'test1' })
      await upsertSection(db, kbId, 'section2', 'Section 2', { data: 'test2' })

      await deleteSection(db, kbId, 'section1')

      expect(getSection(db, kbId, 'section1')).toBeNull()
      expect(getSection(db, kbId, 'section2')).toBeDefined()
    })

    it('should not delete sections from other KBs', async () => {
      const other = 'other-kb'
      createKB(db, other, 'Other KB')

      await upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      await upsertSection(db, other, 'section', 'Section', { data: 'other' })

      await deleteSection(db, kbId, 'section')

      expect(getSection(db, kbId, 'section')).toBeNull()
      expect(getSection(db, other, 'section')).toBeDefined()
    })

    it('should track deletion change', async () => {
      await upsertSection(db, kbId, 'section', 'Test Section', { data: 'test' })

      await deleteSection(db, kbId, 'section')

      const changes = getChanges(db, kbId)
      const deletionChange = changes.find((c) => c.type === 'delete' && c.section === 'section')
      expect(deletionChange).toBeDefined()
    })
  })

  describe('Multiple sections', () => {
    it('should support multiple sections in same KB', async () => {
      await upsertSection(db, kbId, 'company_overview', 'Company', { vision: 'test' })
      await upsertSection(db, kbId, 'products', 'Products', [{ name: 'ProductA' }])
      await upsertSection(db, kbId, 'technology', 'Tech', { stack: ['Node'] })

      expect(getSection(db, kbId, 'company_overview')).toBeDefined()
      expect(getSection(db, kbId, 'products')).toBeDefined()
      expect(getSection(db, kbId, 'technology')).toBeDefined()
    })
  })
})
