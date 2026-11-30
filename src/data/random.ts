const DAY = 24 * 60 * 60 * 1000

export class Random {
  private state: number

  constructor(seed: number) {
    this.state = seed >>> 0
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0
    let t = this.state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min
  }

  bool(chance = 0.5): boolean {
    return this.next() < chance
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)]
  }

  pickSome<T>(items: readonly T[], max: number): T[] {
    const count = this.int(0, max)
    const result: T[] = []
    for (let i = 0; i < count; i++) {
      const item = this.pick(items)
      if (!result.includes(item)) {
        result.push(item)
      }
    }
    return result
  }

  digits(count: number): string {
    let result = ''
    for (let i = 0; i < count; i++) {
      result += this.int(0, 9)
    }
    return result
  }

  date(from: string, to: string): string {
    const start = Date.parse(from)
    const days = Math.round((Date.parse(to) - start) / DAY)
    return new Date(start + this.int(0, Math.max(days, 0)) * DAY).toISOString().slice(0, 10)
  }
}
