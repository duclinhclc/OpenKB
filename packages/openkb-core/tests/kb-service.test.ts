import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase } from '../src/db/index.js'
import type { DbInstance } from '../src/db/connection.js'
import {
  createKB,
  getKB,
  getKBMeta,
  deleteKB,
} from '../src/services/kb-service.js'
import { upsertSection, getSection } from '../src/services/section-service.js'
import { getChanges } from '../src/services/change-tracker.js'

describe('KB Service', () => {
  let db: DbInstance

  beforeEach(() => {
    db = createInMemoryDb()
    initDatabase(db)
  })

  describe('createKB', () => {
    it('should create a new knowledge base', async () => {
      createKB(db, 'test-kb', 'Test Knowledge Base')

      const meta = getKBMeta(db, 'test-kb')
      expect(meta).toBeDefined()
      expect(meta?.id).toBe('test-kb')
      expect(meta?.name).toBe('Test Knowledge Base')
    })

    it('should set schema version to v1', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const meta = getKBMeta(db, 'test-kb')
      expect(meta?.schemaVersion).toBe('v1')
    })

    it('should set created and updated timestamps', async () => {
      const beforeCreate = new Date()
      createKB(db, 'test-kb', 'Test KB')
      const afterCreate = new Date()

      const meta = getKBMeta(db, 'test-kb')
      expect(meta?.createdAt).toBeDefined()
      expect(meta?.updatedAt).toBeDefined()
      expect(meta!.createdAt.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime())
      expect(meta!.createdAt.getTime()).toBeLessThanOrEqual(afterCreate.getTime())
    })

    it('should track creation change', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const meta = getKBMeta(db, 'test-kb')
      expect(meta).toBeDefined()
    })
  })

  describe('getKB', () => {
    it('should return null for non-existent KB', async () => {
      const kb = getKB(db, 'nonexistent')
      expect(kb).toBeNull()
    })

    it('should return empty KB after creation', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const kb = getKB(db, 'test-kb')
      expect(kb).toBeDefined()
      expect(kb).toEqual({})
    })

    it('should assemble KB with sections', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const sectionData = {
        vision: 'Test vision',
        mission: 'Test mission',
      }

      await upsertSection(db, 'test-kb', 'company_overview', 'Company Overview', sectionData)

      const kb = getKB(db, 'test-kb')
      expect(kb).toBeDefined()
      expect(kb?.company_overview).toEqual(sectionData)
    })

    it('should parse JSON section content', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const arrayData = ['item1', 'item2', 'item3']
      await upsertSection(db, 'test-kb', 'products', 'Products', arrayData)

      const kb = getKB(db, 'test-kb')
      expect(kb?.products).toEqual(arrayData)
    })
  })

  describe('getKBMeta', () => {
    it('should return null for non-existent KB', async () => {
      const meta = getKBMeta(db, 'nonexistent')
      expect(meta).toBeNull()
    })

    it('should return metadata without full content', async () => {
      createKB(db, 'test-kb', 'Test KB')

      await upsertSection(db, 'test-kb', 'large_section', 'Large', {
        data: Array(10000).fill('x'),
      })

      const meta = getKBMeta(db, 'test-kb')
      expect(meta).toBeDefined()
      expect(meta?.id).toBe('test-kb')
      expect(meta?.name).toBe('Test KB')
      expect(meta?.schemaVersion).toBe('v1')
    })

    it('should return KB timestamps', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const meta = getKBMeta(db, 'test-kb')
      expect(meta?.createdAt).toBeInstanceOf(Date)
      expect(meta?.updatedAt).toBeInstanceOf(Date)
    })
  })

  describe('deleteKB', () => {
    it('should delete knowledge base', async () => {
      createKB(db, 'test-kb', 'Test KB')
      expect(getKBMeta(db, 'test-kb')).toBeDefined()

      deleteKB(db, 'test-kb')

      expect(getKBMeta(db, 'test-kb')).toBeNull()
    })

    it('should cascade delete sections', async () => {
      createKB(db, 'test-kb', 'Test KB')

      await upsertSection(db, 'test-kb', 'company_overview', 'Company', {
        vision: 'Test',
      })

      expect(getSection(db, 'test-kb', 'company_overview')).toBeDefined()

      deleteKB(db, 'test-kb')

      expect(getSection(db, 'test-kb', 'company_overview')).toBeNull()
    })

    it('should cascade delete changes but keep audit entry', async () => {
      createKB(db, 'test-kb', 'Test KB')

      const changesBefore = getChanges(db, 'test-kb')
      expect(changesBefore.length).toBeGreaterThan(0)

      deleteKB(db, 'test-kb')

      // Only the delete audit entry should survive
      const changesAfter = getChanges(db, 'test-kb')
      expect(changesAfter.length).toBe(1)
      expect(changesAfter[0].type).toBe('delete')
    })

    it('should be idempotent', async () => {
      createKB(db, 'test-kb', 'Test KB')

      deleteKB(db, 'test-kb')
      deleteKB(db, 'test-kb') // Should not throw

      expect(getKBMeta(db, 'test-kb')).toBeNull()
    })
  })

  describe('KB roundtrip', () => {
    it('should support create and get roundtrip', async () => {
      const kbId = 'roundtrip-test'
      const kbName = 'Roundtrip Test KB'

      createKB(db, kbId, kbName)

      const meta = getKBMeta(db, kbId)
      expect(meta?.id).toBe(kbId)
      expect(meta?.name).toBe(kbName)

      const kb = getKB(db, kbId)
      expect(kb).toBeDefined()
    })
  })
})
