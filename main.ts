class DoublyNode<K, V> {
  constructor(
    public key: K,
    public value: V,
    public prev: DoublyNode<K, V> | null = null,
    public next: DoublyNode<K, V> | null = null
  ) {}
}

export class LRUCache<K, V> {
  private readonly capacity: number;
  private readonly map: Map<K, DoublyNode<K, V>>;
  // head.next が最も最近使われた要素（MRU）、tail.prev が最も古い要素（LRU）
  private readonly head: DoublyNode<K, V>;
  private readonly tail: DoublyNode<K, V>;

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("容量 C は 1 以上の整数を指定してください。");
    }
    this.capacity = capacity;
    this.map = new Map<K, DoublyNode<K, V>>();

    // 番兵（ダミーノード）の初期化
    this.head = new DoublyNode<K, V>(undefined as K, undefined as V);
    this.tail = new DoublyNode<K, V>(undefined as K, undefined as V);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key: K): V | -1 {
    const node = this.map.get(key);
    if (!node) {
      return -1;
    }
    this.moveToFront(node);
    return node.value;
  }

  put(key: K, value: V): void {
    const existing = this.map.get(key);
    if (existing) {
      existing.value = value;
      this.moveToFront(existing);
      return;
    }

    const newNode = new DoublyNode<K, V>(key, value);
    this.map.set(key, newNode);
    this.addToFront(newNode);

    if (this.map.size > this.capacity) {
      const lruNode = this.removeTail();
      if (lruNode) {
        this.map.delete(lruNode.key);
      }
    }
  }

  /** デバッグ・コンソール確認用：MRU -> LRU の順でキー一覧を返す */
  entries(): Array<[K, V]> {
    const result: Array<[K, V]> = [];
    let current = this.head.next;
    while (current && current !== this.tail) {
      result.push([current.key, current.value]);
      current = current.next;
    }
    return result;
  }

  private addToFront(node: DoublyNode<K, V>): void {
    const first = this.head.next!;
    node.prev = this.head;
    node.next = first;
    this.head.next = node;
    first.prev = node;
  }

  private removeNode(node: DoublyNode<K, V>): void {
    const prevNode = node.prev!;
    const nextNode = node.next!;
    prevNode.next = nextNode;
    nextNode.prev = prevNode;
    node.prev = null;
    node.next = null;
  }

  private moveToFront(node: DoublyNode<K, V>): void {
    this.removeNode(node);
    this.addToFront(node);
  }

  private removeTail(): DoublyNode<K, V> | null {
    const lruNode = this.tail.prev;
    if (!lruNode || lruNode === this.head) {
      return null;
    }
    this.removeNode(lruNode);
    return lruNode;
  }
}

// --- コンソール動作確認 ---
const cache = new LRUCache<number, number>(2);
cache.put(1, 1);
cache.put(2, 2);
console.log("get(1):", cache.get(1), "| MRU->LRU:", cache.entries()); // 1, [[1, 1], [2, 2]]
cache.put(3, 3); // 容量超過のため key=2 が削除される
console.log("get(2):", cache.get(2), "| MRU->LRU:", cache.entries()); // -1, [[3, 3], [1, 1]]
cache.put(4, 4); // 容量超過のため key=1 が削除される
console.log("get(1):", cache.get(1), "| MRU->LRU:", cache.entries()); // -1, [[4, 4], [3, 3]]
console.log("get(3):", cache.get(3), "| MRU->LRU:", cache.entries()); // 3, [[3, 3], [4, 4]]
console.log("get(4):", cache.get(4), "| MRU->LRU:", cache.entries()); // 4, [[4, 4], [3, 3]]
