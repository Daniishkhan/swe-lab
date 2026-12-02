# §01 Data Structures

Open `index.html` in this folder for the interactive chapter view (status tracking, links to concept pages and exercises).

## Topics

- [ ] `01.01` **[P0]** Arrays, strings, hash maps & sets: idiomatic Python dict/set patterns, collision & load-factor intuition
- [ ] `01.02` **[P0]** Linked lists, stacks, queues, deques, monotonic stack/queue
- [ ] `01.03` **[P0]** Trees: BST, balanced trees (red-black, AVL at a conceptual level), traversal orders
- [ ] `01.04` **[P0]** Heaps and priority queues: top-k, k-way merge, scheduling
- [ ] `01.05` **[P0]** Graphs: adjacency list vs matrix, directed/undirected, weighted
- [ ] `01.06` **[P0]** Tries, prefix/radix trees (autocomplete, routing tables)
- [ ] `01.07` **[P0]** Union-find (disjoint sets) with path compression
- [ ] `01.08` **[P1]** LRU & TTL cache design (hash map + doubly linked list / OrderedDict + lazy expiration)
- [ ] `01.09` **[P0]** Interval structures: merge, sweep line, interval tree basics

## Layout

```
01-data-structures/
├── index.html     chapter page (rendered from assets/curriculum.js)
├── concepts/      8 HTML concept page(s) (python3 tools/new.py concept <topic-id> <slug> "Title")
├── exercises/     13 Python exercise stub(s) + pytest suites
└── notes.md       your own scratch notes
```
