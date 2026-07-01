import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.resolve('data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export class JsonModel {
  constructor(name, preSaveHook = null, instanceMethods = {}) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name.toLowerCase()}s.json`);
    this.preSaveHook = preSaveHook;
    this.instanceMethods = instanceMethods;
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]));
    }
  }

  read() {
    try {
      const content = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(content || '[]');
    } catch (err) {
      return [];
    }
  }

  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  createInstance(data) {
    const self = this;
    const instance = {
      ...data,
      _id: data._id || Math.random().toString(36).substring(2, 9),
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      async save() {
        if (self.preSaveHook) {
          await self.preSaveHook(this);
        }
        const items = self.read();
        const index = items.findIndex((item) => item._id === this._id);
        const dataToSave = { ...this };
        delete dataToSave.save;
        delete dataToSave.deleteOne;
        delete dataToSave.matchPassword;
        if (index > -1) {
          items[index] = dataToSave;
        } else {
          items.push(dataToSave);
        }
        self.write(items);
        return this;
      },
      async deleteOne() {
        const items = self.read();
        const updated = items.filter((item) => item._id !== this._id);
        self.write(updated);
        return { deletedCount: 1 };
      },
    };

    // Apply instance methods
    Object.keys(this.instanceMethods).forEach((key) => {
      instance[key] = this.instanceMethods[key].bind(instance);
    });

    return instance;
  }

  matchesQuery(item, query) {
    if (!query) return true;
    for (const key in query) {
      if (key === '$or') {
        const subQueries = query[key];
        const matched = subQueries.some((sub) => this.matchesQuery(item, sub));
        if (!matched) return false;
        continue;
      }
      
      const queryVal = query[key];
      const itemVal = item[key];

      if (queryVal && typeof queryVal === 'object' && queryVal.hasOwnProperty('$or')) {
        // Special nested or query
        return this.matchesQuery(item, queryVal);
      }

      if (itemVal !== queryVal) {
        // handle date matching or ObjectId matching (both as strings in JSON)
        if (itemVal instanceof Date && queryVal instanceof Date) {
          if (itemVal.getTime() !== queryVal.getTime()) return false;
        } else if (typeof itemVal === 'string' && queryVal instanceof Date) {
          if (new Date(itemVal).getTime() !== queryVal.getTime()) return false;
        } else if (itemVal && itemVal.toString() === queryVal.toString()) {
          continue;
        } else {
          return false;
        }
      }
    }
    return true;
  }

  async find(query = {}) {
    const items = this.read();
    let matched = items.filter((item) => this.matchesQuery(item, query));
    return matched.map((item) => this.createInstance(item));
  }

  async findOne(query = {}) {
    const items = this.read();
    const matched = items.find((item) => this.matchesQuery(item, query));
    return matched ? this.createInstance(matched) : null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(data) {
    const instance = this.createInstance(data);
    await instance.save();
    return instance;
  }

  async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }

  async insertMany(array) {
    const instances = [];
    for (const item of array) {
      const inst = await this.create(item);
      instances.push(inst);
    }
    return instances;
  }
}
