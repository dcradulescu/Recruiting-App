/**
 * Temporary JSON-based storage using R2
 * This is a workaround while the SQLite database is being repaired
 */

// Helper functions for raw JSON data storage
export async function getJsonData<T = any>(bucket: R2Bucket, key: string): Promise<T | null> {
  try {
    const object = await bucket.get(key);
    if (!object) return null;
    return await object.json<T>();
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
}

export async function saveJsonData<T = any>(bucket: R2Bucket, key: string, data: T): Promise<void> {
  await bucket.put(key, JSON.stringify(data, null, 2), {
    httpMetadata: { contentType: 'application/json' },
  });
}

export interface StorageRecord {
  id: number;
  created_at: string;
  updated_at: string;
  [key: string]: any;
}

export class JSONStorage {
  constructor(private bucket: R2Bucket) {}

  private getKey(collection: string): string {
    return `json-storage/${collection}.json`;
  }

  async getAll<T extends StorageRecord>(collection: string): Promise<T[]> {
    try {
      const object = await this.bucket.get(this.getKey(collection));
      if (!object) {
        return [];
      }
      const data = await object.json<T[]>();
      return data;
    } catch (error) {
      console.error(`Error reading ${collection}:`, error);
      return [];
    }
  }

  async getById<T extends StorageRecord>(
    collection: string,
    id: number
  ): Promise<T | null> {
    const records = await this.getAll<T>(collection);
    return records.find((r) => r.id === id) || null;
  }

  async create<T extends StorageRecord>(
    collection: string,
    data: Omit<T, 'id' | 'created_at' | 'updated_at'>
  ): Promise<T> {
    const records = await this.getAll<T>(collection);
    const newId = records.length > 0 ? Math.max(...records.map((r) => r.id)) + 1 : 1;
    const timestamp = new Date().toISOString();
    
    const newRecord = {
      ...data,
      id: newId,
      created_at: timestamp,
      updated_at: timestamp,
    } as T;

    records.push(newRecord);
    await this.saveAll(collection, records);
    return newRecord;
  }

  async update<T extends StorageRecord>(
    collection: string,
    id: number,
    data: Partial<Omit<T, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<T | null> {
    const records = await this.getAll<T>(collection);
    const index = records.findIndex((r) => r.id === id);
    
    if (index === -1) {
      return null;
    }

    const updatedRecord = {
      ...records[index],
      ...data,
      updated_at: new Date().toISOString(),
    };

    records[index] = updatedRecord;
    await this.saveAll(collection, records);
    return updatedRecord;
  }

  async delete(collection: string, id: number): Promise<boolean> {
    const records = await this.getAll(collection);
    const filtered = records.filter((r) => r.id !== id);
    
    if (filtered.length === records.length) {
      return false; // Nothing was deleted
    }

    await this.saveAll(collection, filtered);
    return true;
  }

  async query<T extends StorageRecord>(
    collection: string,
    filter: (record: T) => boolean
  ): Promise<T[]> {
    const records = await this.getAll<T>(collection);
    return records.filter(filter);
  }

  private async saveAll<T>(collection: string, records: T[]): Promise<void> {
    await this.bucket.put(
      this.getKey(collection),
      JSON.stringify(records, null, 2),
      {
        httpMetadata: {
          contentType: 'application/json',
        },
      }
    );
  }
}
