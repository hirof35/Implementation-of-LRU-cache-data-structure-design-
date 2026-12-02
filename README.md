# LRUCache (TypeScript)
​容量 C の LRU（Least Recently Used）キャッシュ を実現する TypeScript 実装です。ハッシュマップ（Map）と双方向連結リスト（Doubly Linked List）を組み合わせることで、get および put の両操作を平均時間計算量 O(1) で実行します。
​特徴
​平均時間計算量 O(1): Map によるノード検索と、双方向連結リストのポインタ付け替えによる順序更新・末尾削除を実装。
​番兵（ダミーノード）採用: head と tail にダミーノードを配置し、先頭・末尾の挿入・削除時の境界条件を簡潔化。
​ジェネリクス対応: LRUCache<K, V> により任意のキー・値型に対応。
​データ構造の設計
​双方向連結リストの順序:
​head.next 側：MRU（Most Recently Used / 最も最近使われた要素）
​tail.prev 側：LRU（Least Recently Used / 最も長く使われていない要素）
​get(key):
​キーが存在すれば該当ノードをリスト先頭へ移動し、値を返します。
​存在しなければ -1 を返します。
​put(key, value):
​既存キーの場合は値を更新し、リスト先頭へ移動します。
​新規キーの場合は先頭へ挿入し、要素数が容量 C を超えた場合は末尾（LRU）ノードを削除して Map からも除外します。
​計算量
項目 計算量 備考
get(key) 平均 O(1) Map.get + ノード移動
put(key, value) 平均 O(1) Map 更新/挿入 + 必要時に末尾削除
空間計算量 O(C) キャッシュ容量 C に比例
使い方（コンソール実行）
​TypeScript 実行環境（例: tsx、ts-node、bun など）で実行できます。
npx tsx lru-cache.ts
実行例
const cache = new LRUCache<number, number>(2);
cache.put(1, 1);
cache.put(2, 2);
cache.get(1);    // -> 1（キー 1 が最新になる）
cache.put(3, 3); // 容量超過のため、最も古いキー 2 が削除される
cache.get(2);    // -> -1
cache.put(4, 4); // 容量超過のため、最も古いキー 1 が削除される
cache.get(1);    // -> -1
cache.get(3);    // -> 3
cache.get(4);    // -> 4
API
​new LRUCache<K, V>(capacity: number): 1 以上の整数容量を指定してインスタンスを生成します（不正な容量の場合はエラーを送出）。
​get(key: K): V | -1: キーに対応する値を取得し、最近使用済みとして扱います。未登録時は -1 を返します。
​put(key: K, value: V): void: キーと値を登録または更新し、必要に応じて LRU エントリを削除します。
​entries(): Array<[K, V]>: MRU から LRU の順で現在のエントリ一覧を返します（デバッグ・確認用）。
