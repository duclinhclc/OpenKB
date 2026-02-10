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
    it('should create a new section', () => {
      const sectionData = {
        vision: 'Test vision',
        mission: 'Test mission',
      }

      upsertSection(db, kbId, 'company_overview', 'Company Overview', sectionData)

      const section = getSection(db, kbId, 'company_overview')
      expect(section).toBeDefined()
      expect(section?.key).toBe('company_overview')
      expect(section?.title).toBe('Company Overview')
      expect(section?.content).toEqual(sectionData)
    })

    it('should create section with array content', () => {
      const products = [
        { name: 'ProductA', status: 'active' },
        { name: 'ProductB', status: 'planned' },
      ]

      upsertSection(db, kbId, 'products', 'Products', products)

      const section = getSection(db, kbId, 'products')
      expect(section?.content).toEqual(products)
    })

    it('should create section with string content', () => {
      const content = 'Simple string content'

      upsertSection(db, kbId, 'notes', 'Notes', content)

      const section = getSection(db, kbId, 'notes')
      expect(section?.content).toBe(content)
    })

    it('should generate unique ID for section', () => {
      upsertSection(db, kbId, 'section1', 'Section 1', { data: 'test' })
      upsertSection(db, kbId, 'section2', 'Section 2', { data: 'test' })

      const section1 = getSection(db, kbId, 'section1')
      const section2 = getSection(db, kbId, 'section2')

      expect(section1?.id).toBeDefined()
      expect(section2?.id).toBeDefined()
      expect(section1?.id).not.toBe(section2?.id)
    })

    it('should set created and updated timestamps', () => {
      const beforeCreate = new Date()
      upsertSection(db, kbId, 'test', 'Test', { data: 'test' })
      const afterCreate = new Date()

      const section = getSection(db, kbId, 'test')
      expect(section?.createdAt).toBeDefined()
      expect(section?.updatedAt).toBeDefined()
      expect(section!.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime())
      expect(section!.createdAt.getTime()).toBeLessThanOrEqual(afterCreate.getTime())
    })
  })

  describe('upsertSection - update', () => {
    it('should update existing section', () => {
      const originalData = { vision: 'Original vision' }
      upsertSection(db, kbId, 'company_overview', 'Company', originalData)

      const originalSection = getSection(db, kbId, 'company_overview')
      const originalId = originalSection?.id

      const updatedData = { vision: 'Updated vision', mission: 'New mission' }
      upsertSection(db, kbId, 'company_overview', 'Company Overview', updatedData)

      const updatedSection = getSection(db, kbId, 'company_overview')
      expect(updatedSection?.id).toBe(originalId)
      expect(updatedSection?.content).toEqual(updatedData)
    })

    it('should update title on upsert', () => {
      upsertSection(db, kbId, 'section', 'Old Title', { data: 'test' })

      upsertSection(db, kbId, 'section', 'New Title', { data: 'test' })

      const section = getSection(db, kbId, 'section')
      expect(section?.title).toBe('New Title')
    })

    it('should update timestamp on upsert', async () => {
      upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      const originalSection = getSection(db, kbId, 'section')

      // Small delay to ensure timestamp difference
      await new Promise((resolve) => setTimeout(resolve, 10))

      upsertSection(db, kbId, 'section', 'Section', { data: 'updated' })
      const updatedSection = getSection(db, kbId, 'section')

      expect(updatedSection!.updatedAt.getTime()).toBeGreaterThanOrEqual(
        originalSection!.updatedAt.getTime()
      )
    })

    it('should preserve created timestamp on update', () => {
      upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      const originalSection = getSection(db, kbId, 'section')

      upsertSection(db, kbId, 'section', 'Section', { data: 'updated' })
      const updatedSection = getSection(db, kbId, 'section')

      expect(updatedSection?.createdAt).toEqual(originalSection?.createdAt)
    })
  })

  describe('getSection', () => {
    it('should return null for non-existent section', () => {
      const section = getSection(db, kbId, 'nonexistent')
      expect(section).toBeNull()
    })

    it('should return section by key', () => {
      const data = { test: 'value' }
      upsertSection(db, kbId, 'test-key', 'Test', data)

      const section = getSection(db, kbId, 'test-key')
      expect(section).toBeDefined()
      expect(section?.key).toBe('test-key')
    })

    it('should parse JSON content', () => {
      const complexData = {
        nested: { value: 123 },
        array: [1, 2, 3],
        string: 'test',
      }
      upsertSection(db, kbId, 'complex', 'Complex', complexData)

      const section = getSection(db, kbId, 'complex')
      expect(section?.content).toEqual(complexData)
    })

    it('should return section for specific KB only', () => {
      const other = 'other-kb'
      createKB(db, other, 'Other KB')

      upsertSection(db, kbId, 'section', 'Section', { data: 'test-kb' })
      upsertSection(db, other, 'section', 'Section', { data: 'other-kb' })

      const testSection = getSection(db, kbId, 'section')
      const otherSection = getSection(db, other, 'section')

      expect(testSection?.content).toEqual({ data: 'test-kb' })
      expect(otherSection?.content).toEqual({ data: 'other-kb' })
    })
  })

  describe('deleteSection', () => {
    it('should delete section', () => {
      upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      expect(getSection(db, kbId, 'section')).toBeDefined()

      deleteSection(db, kbId, 'section')

      expect(getSection(db, kbId, 'section')).toBeNull()
    })

    it('should be idempotent', () => {
      upsertSection(db, kbId, 'section', 'Section', { data: 'test' })

      deleteSection(db, kbId, 'section')
      deleteSection(db, kbId, 'section') // Should not throw

      expect(getSection(db, kbId, 'section')).toBeNull()
    })

    it('should only delete specified section', () => {
      upsertSection(db, kbId, 'section1', 'Section 1', { data: 'test1' })
      upsertSection(db, kbId, 'section2', 'Section 2', { data: 'test2' })

      deleteSection(db, kbId, 'section1')

      expect(getSection(db, kbId, 'section1')).toBeNull()
      expect(getSection(db, kbId, 'section2')).toBeDefined()
    })

    it('should not delete sections from other KBs', () => {
      const other = 'other-kb'
      createKB(db, other, 'Other KB')

      upsertSection(db, kbId, 'section', 'Section', { data: 'test' })
      upsertSection(db, other, 'section', 'Section', { data: 'other' })

      deleteSection(db, kbId, 'section')

      expect(getSection(db, kbId, 'section')).toBeNull()
      expect(getSection(db, other, 'section')).toBeDefined()
    })

    it('should track deletion change', () => {
      upsertSection(db, kbId, 'section', 'Test Section', { data: 'test' })

      deleteSection(db, kbId, 'section')

      const changes = getChanges(db, kbId)
      const deletionChange = changes.find((c) => c.type === 'delete' && c.section === 'section')
      expect(deletionChange).toBeDefined()
    })
  })

  describe('Multiple sections', () => {
    it('should support multiple sections in same KB', () => {
      upsertSection(db, kbId, 'company_overview', 'Company', { vision: 'test' })
      upsertSection(db, kbId, 'products', 'Products', [{ name: 'ProductA' }])
      upsertSection(db, kbId, 'technology', 'Tech', { stack: ['Node'] })

      expect(getSection(db, kbId, 'company_overview')).toBeDefined()
      expect(getSection(db, kbId, 'products')).toBeDefined()
      expect(getSection(db, kbId, 'technology')).toBeDefined()
    })
  })
})
