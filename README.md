# List

Small, mutable, double-linked, iterable list for JavaScript and TypeScript.

### Why use `@toolbuilder/list`?

* **$O(1)$ operations at both ends**: `push`, `pop`, `shift`, and `unshift` all execute in constant time. In standard JavaScript arrays, `shift()` and `unshift()` are $O(n)$ operations because elements must be shifted in memory.
* **$O(1)$ arbitrary insertion and removal**: Insert before or after any known node, or remove it in constant time—no array splicing or element shifting required.
* **Safe in-place mutation during iteration**: Safely remove nodes while traversing via `list.nodes()` or `list.nodesReversed()` without index drift or skipped elements.
* **Native Iterator Helpers**: `List` iterators seamlessly support standard JavaScript [Iterator helpers](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Iterator) (`map`, `filter`, `take`, `drop`, `toArray`, etc.) without requiring external utility or observable libraries.
* **Zero dependencies & TypeScript ready**: Lightweight footprint with complete TypeScript definitions (`List<Type>`, `Node<Type>`) included.

For LLM-assisted development and agent tooling, structured context is available in [llms.txt](./llms.txt).

## Installation

```bash
npm install --save @toolbuilder/list
```

## Examples

### Priority Queue

A naive insertion-sorted priority queue demonstrates searching, inserting relative to nodes, pushing, peeking, and fast $O(1)$ removals from either end:

```javascript
import { List } from '@toolbuilder/list'

// Sort items into priority order: ['A', 'B', 'C', 'D']
const queue = new List()

for (const item of ['D', 'A', 'C', 'B']) {
  // Find the first node with a higher value (lower priority)
  const next = queue.find(value => value > item)
  if (next) {
    queue.insertBefore(next, item) // O(1) insert before node
  } else {
    queue.push(item) // O(1) append to end
  }
}

console.log(queue.length)  // prints 4
console.log(queue.first()) // prints 'A' (peek highest priority)
console.log(queue.last())  // prints 'D' (peek lowest priority)

console.log(queue.shift()) // prints 'A' (O(1) remove highest priority from front)
console.log(queue.pop())   // prints 'D' (O(1) remove lowest priority from back)
console.log(queue.values().toArray())    // prints ['B', 'C']

// Find an arbitrary node (O(n))
const nodeB = queue.find(value => value === 'B')
// Remove an arbitrary node in O(1)
if (nodeB) queue.remove(nodeB)
console.log([...queue])    // prints ['C']
```

### Iterator Helpers

`List` iterators work out of the box with modern JavaScript Iterator helpers (`map`, `filter`, `take`, `drop`, `toArray`, etc.):

```javascript
import { List } from '@toolbuilder/list'

const numbers = List.of(1, 2, 3, 4, 5, 6)

// Filter and map values directly from list.values()
const doubledEvens = numbers
  .values()
  .filter(n => n % 2 === 0)
  .map(n => n * 2)
  .toArray()

console.log(doubledEvens) // prints [4, 8, 12]
```

## Getting Started

Import the library:

```javascript
import { List } from '@toolbuilder/list'
```

> **TypeScript**: You can also import `Node` for explicit type annotations: `import { List, Node } from '@toolbuilder/list'`.

### Construction

There are four ways to construct a list:

```javascript
import { List } from '@toolbuilder/list'

const list1 = new List(['A', 'B', 'C']) // parameter optional
const list2 = List.from(['A', 'B', 'C']) // parameter optional
const list3 = List.of('A', 'B', 'C') // parameters optional
const list4 = list1.slice() // optional parameters will produce subset
```

### Insertion and Removal

`List` provides fast $O(1)$ methods to insert and remove elements at either end, or at any position where you have a `Node` reference:

```javascript
import { List } from '@toolbuilder/list'

const list = new List()

// Add to ends (O(1)) - returns the newly created Node
list.push('C')    // appends to tail: ['C']
list.unshift('A') // prepends to head: ['A', 'C']

// Insert relative to an existing Node (O(1))
const nodeA = list.firstNode()
if (nodeA) {
  list.insertAfter(nodeA, 'B') // ['A', 'B', 'C']
}

// Remove from ends (O(1)) - returns the removed value
console.log(list.shift()) // prints 'A' (list is now ['B', 'C'])
console.log(list.pop())   // prints 'C' (list is now ['B'])

// Remove an arbitrary node (O(1))
const nodeB = list.firstNode()
if (nodeB) {
  list.remove(nodeB) // list is now empty
}
console.log(list.length) // prints 0
```

### Iteration

There are four methods for iterating over the contents of a list:

* [`values`](#values) - iterator provides values of the list
* [`Symbol.iterator`](#symboliterator) - default iterable protocol over values of the list
* [`nodes`](#nodes) - iterator provides Nodes of the list
* [`nodesReversed`](#nodesreversed) - iterator provides Nodes of the list in reverse

```javascript
// Filter and transform values using standard Iterator helpers
const numbers = List.of(1, 2, 3, 4, 5, 6)
const evens = numbers.values().filter(n => n % 2 === 0).toArray()
console.log(evens) // prints [2, 4, 6]

// Reverse iteration
const letters = List.of('A', 'B', 'C')
const reversed = letters.nodesReversed().map(node => node.value).toArray()
console.log(reversed) // prints ['C', 'B', 'A']

// Safely remove nodes during iteration
const digits = List.from([1, 2, 3, 4])
for (const node of digits.nodes()) {
  if (node.value % 2 === 0) {
    digits.remove(node) // safe to mutate list during traversal
  }
}
console.log([...digits]) // prints [1, 3]
```

### Value Methods vs. Node Methods

Some methods work with `Node` objects to change the structure of the list. For convenience, other methods work with list values directly. For example, `list.first()` returns the value of the first element, and `list.firstNode()` returns the first `Node`. `Node` objects are required for operations such as `list.insertBefore(node, value)`, `list.remove(node)`, and `list.includes(node)`.

These methods use values, not Nodes:

* [`first`](#first)
* [`last`](#last)
* [`push`](#push) - returns a Node, but accepts a value
* [`pop`](#pop)
* [`shift`](#shift)
* [`unshift`](#unshift) - returns a Node, but accepts a value
* [`from`](#from) - static constructor from `Iterable`
* [`of`](#of) - static constructor from argument list
* [`values`](#values)
* [`Symbol.iterator`](#symboliterator)

These methods work with `Node` references:

* [`firstNode`](#firstnode) / [`lastNode`](#lastnode) - retrieve boundary nodes
* [`previousNode`](#previousnode) / [`nextNode`](#nextnode) - navigate adjacent nodes
* [`insertAfter`](#insertafter) / [`insertBefore`](#insertbefore) - insert values relative to a node
* [`remove`](#remove) - detach a node ($O(1)$)
* [`includes`](#includes) - verify node membership
* [`slice`](#slice) - shallow copy of list or range
* [`nodes`](#nodes) / [`nodesReversed`](#nodesreversed) - iterate over node references
* [`find`](#find) - bridges values and nodes: tests values via predicate and returns the matching `Node` reference

---

## API Reference

The `List` class is generic (`List<Type>`).
* Elements contained in the list are of type `Type`.
* `Node` instances wrapping list elements are of type `Node<Type>`.
* Objects implementing the iterable protocol are represented by `Iterable<Type>`.
* Generator functions return `IterableIterator<Type>` or `IterableIterator<Node<Type>>`.

### Quick Reference

| Method / Property | Signature | Returns | Description |
| :--- | :--- | :--- | :--- |
| [`new List([iterable])`](#new-list) | `new List(iterable?)` | `List<Type>` | Constructs a new List instance |
| [`List.from(iterable)`](#from) | `List.from(iterable?)` | `List<Type>` | Factory method constructing a List from an iterable |
| [`List.of(...values)`](#of) | `List.of(...values)` | `List<Type>` | Factory method constructing a List from argument values |
| [`list.length`](#length) | `length: number` | `number` | Number of elements currently in the list |
| [`list.first()`](#first) | `first(): Type \| undefined` | `Type \| undefined` | Value of first element, or `undefined` |
| [`list.last()`](#last) | `last(): Type \| undefined` | `Type \| undefined` | Value of last element, or `undefined` |
| [`list.firstNode()`](#firstnode) | `firstNode(): Node<Type> \| undefined` | `Node<Type> \| undefined` | First `Node` in the list, or `undefined` |
| [`list.lastNode()`](#lastnode) | `lastNode(): Node<Type> \| undefined` | `Node<Type> \| undefined` | Last `Node` in the list, or `undefined` |
| [`list.previousNode(node)`](#previousnode) | `previousNode(node?): Node<Type> \| undefined` | `Node<Type> \| undefined` | Node preceding the specified node |
| [`list.nextNode(node)`](#nextnode) | `nextNode(node?): Node<Type> \| undefined` | `Node<Type> \| undefined` | Node following the specified node |
| [`list.push(value)`](#push) | `push(value): Node<Type>` | `Node<Type>` | Appends value to end of list ($O(1)$) |
| [`list.pop()`](#pop) | `pop(): Type \| undefined` | `Type \| undefined` | Removes and returns last value ($O(1)$) |
| [`list.shift()`](#shift) | `shift(): Type \| undefined` | `Type \| undefined` | Removes and returns first value ($O(1)$) |
| [`list.unshift(value)`](#unshift) | `unshift(value): Node<Type>` | `Node<Type>` | Prepends value to start of list ($O(1)$) |
| [`list.insertAfter(prevNode, value)`](#insertafter) | `insertAfter(prevNode, value): Node<Type>` | `Node<Type>` | Inserts value after `prevNode` ($O(1)$) |
| [`list.insertBefore(nextNode, value)`](#insertbefore) | `insertBefore(nextNode, value): Node<Type>` | `Node<Type>` | Inserts value before `nextNode` ($O(1)$) |
| [`list.remove(node)`](#remove) | `remove(node): void` | `void` | Removes node from list ($O(1)$) |
| [`list.find(callback, [thisArg])`](#find) | `find(callback, thisArg?): Node<Type> \| undefined` | `Node<Type> \| undefined` | Finds first node matching predicate ($O(n)$) |
| [`list.includes(node)`](#includes) | `includes(node?): boolean` | `boolean` | Checks if node belongs to this list ($O(n)$) |
| [`list.slice([firstNode], [lastNode])`](#slice) | `slice(firstNode?, lastNode?): List<Type>` | `List<Type>` | Shallow copy of list or range |
| [`list.nodes([firstNode], [lastNode])`](#nodes) | `nodes(firstNode?, lastNode?): IterableIterator<Node<Type>>` | `IterableIterator<Node<Type>>` | Generator yielding Nodes (safe removal) |
| [`list.nodesReversed()`](#nodesreversed) | `nodesReversed(): IterableIterator<Node<Type>>` | `IterableIterator<Node<Type>>` | Generator yielding Nodes in reverse (safe removal) |
| [`list.values([firstNode], [lastNode])`](#values) | `values(firstNode?, lastNode?): IterableIterator<Type>` | `IterableIterator<Type>` | Generator yielding values |
| [`list[Symbol.iterator]([firstNode], [lastNode])`](#symboliterator) | `[Symbol.iterator](firstNode?, lastNode?): IterableIterator<Type>` | `IterableIterator<Type>` | Default iterable protocol over values |
| [`node.value`](#node-value) | `node.value: Type` | `Type` | Value stored in the node |
| [`node.inList()`](#inlist) | `node.inList(): boolean` | `boolean` | Whether node is currently in a list |

---

## Class: `List<Type>`

Double-linked list container.

---

### `new List([iterable])`
<a id="new-list"></a>

Constructs a new `List` instance.

- **Parameters**:
  - `iterable` (`Iterable<Type> | null`, optional, default `null`): Initial values to populate the list.
- **Returns**: `List<Type>` — A new List instance.

```javascript
const list = new List([1, 2, 3])
console.log([...list]) // prints [1, 2, 3]
```

---

### `List.from(iterable)`
<a id="from"></a>

Static factory method to build a `List` from an iterable.

- **Parameters**:
  - `iterable` (`Iterable<Type> | null`, optional, default `null`): Source iterable.
- **Returns**: `List<Type>` — A new List populated with elements from the iterable.

```javascript
const list = List.from(['A', 'B'])
console.log([...list]) // prints ['A', 'B']
```

---

### `List.of(...values)`
<a id="of"></a>

Static factory method to build a `List` from parameter arguments.

- **Parameters**:
  - `...values` (`Type[]`): Values to append to the list in the order provided.
- **Returns**: `List<Type>` — A new List containing the specified values.

```javascript
const list = List.of(1, 2, 'B')
console.log([...list]) // prints [1, 2, 'B']
```

---

### `list.length`
<a id="length"></a>

Property representing the number of elements currently in the list.

- **Type**: `number`

```javascript
const list = List.of('A', 'B', 'C')
console.log(list.length) // prints 3
```

---

### `list.first()`
<a id="first"></a>

Provides the first value in the list. Returns `undefined` if the list is empty.

- **Returns**: `Type | undefined` — The first value in the list, or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['a', 'b', 'c'])
console.log(list.first()) // prints 'a'
```

---

### `list.last()`
<a id="last"></a>

Provides the last value in the list. Returns `undefined` if the list is empty.

- **Returns**: `Type | undefined` — The last value in the list, or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['A', 'B', 'C'])
console.log(list.last()) // prints 'C'
```

---

### `list.firstNode()`
<a id="firstnode"></a>

Provides the first `Node` in the list. Returns `undefined` if the list is empty.

- **Returns**: `Node<Type> | undefined` — The first node in the list, or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['a', 'b', 'c'])
const node = list.firstNode()
console.log(node?.value) // prints 'a'
```

---

### `list.lastNode()`
<a id="lastnode"></a>

Provides the last `Node` in the list. Returns `undefined` if the list is empty.

- **Returns**: `Node<Type> | undefined` — The last node in the list, or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['A', 'B', 'C'])
const node = list.lastNode()
console.log(node?.value) // prints 'C'
```

---

### `list.previousNode(node)`
<a id="previousnode"></a>

Provides the `Node` that comes before the provided node.

- **Precondition**: `node == null || this.includes(node)`
- **Parameters**:
  - `node` (`Node<Type> | undefined`, optional): An active node from this list.
- **Returns**: `Node<Type> | undefined` — The preceding node, or `undefined` if `node` is the first node or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['A', 'B', 'C'])
const node = list.lastNode()
const prevNode = list.previousNode(node)
console.log(prevNode?.value) // prints 'B'
```

---

### `list.nextNode(node)`
<a id="nextnode"></a>

Provides the `Node` that comes after the provided node.

- **Precondition**: `node == null || this.includes(node)`
- **Parameters**:
  - `node` (`Node<Type> | undefined`, optional): An active node from this list.
- **Returns**: `Node<Type> | undefined` — The following node, or `undefined` if `node` is the last node or `undefined`.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['A', 'B', 'C'])
const node = list.firstNode()
const nextNode = list.nextNode(node)
console.log(nextNode?.value) // prints 'B'
```

---

### `list.insertAfter(prevNode, value)`
<a id="insertafter"></a>

Inserts a value immediately after the specified node.

- **Precondition**: `this.includes(prevNode)`
- **Parameters**:
  - `prevNode` (`Node<Type>`): An active node from this list to insert after.
  - `value` (`Type`): The value to insert.
- **Returns**: `Node<Type>` — The newly created node.
- **Complexity**: $O(1)$

```javascript
const list = new List(['A', 'B', 'D'])
const prevNode = list.find(value => value === 'B')
if (prevNode) list.insertAfter(prevNode, 'C')
console.log([...list]) // prints ['A', 'B', 'C', 'D']
```

---

### `list.insertBefore(nextNode, value)`
<a id="insertbefore"></a>

Inserts a value immediately before the specified node.

- **Precondition**: `this.includes(nextNode)`
- **Parameters**:
  - `nextNode` (`Node<Type>`): An active node from this list to insert before.
  - `value` (`Type`): The value to insert.
- **Returns**: `Node<Type>` — The newly created node.
- **Complexity**: $O(1)$

```javascript
const list = new List(['A', 'C', 'D'])
const nextNode = list.find(value => value === 'C')
if (nextNode) list.insertBefore(nextNode, 'B')
console.log([...list]) // prints ['A', 'B', 'C', 'D']
```

---

### `list.remove(node)`
<a id="remove"></a>

Removes a node from the list. The node is no longer usable after this call, its value becomes `null`, and `node.inList()` returns `false`.

- **Precondition**: `this.includes(node)`
- **Parameters**:
  - `node` (`Node<Type>`): The node to remove from the list.
- **Returns**: `void`
- **Complexity**: $O(1)$

```javascript
const list = new List(['A', 'B', 'C', 'D'])
const node = list.find(value => value === 'C')
if (node) list.remove(node)
// The variable 'node' is no longer usable, and node.value is null.
console.log([...list]) // prints ['A', 'B', 'D']
```

---

### `list.push(value)`
<a id="push"></a>

Adds a value to the end of the list.

- **Parameters**:
  - `value` (`Type`): The value to add to the end of the list.
- **Returns**: `Node<Type>` — The newly created node.
- **Complexity**: $O(1)$

```javascript
const list = new List(['A', 'B', 'C'])
const node = list.push('D')
console.log([...list]) // prints ['A', 'B', 'C', 'D']
console.log(node.value) // prints 'D'
```

---

### `list.pop()`
<a id="pop"></a>

Removes the last value in the list and returns it.

- **Returns**: `Type | undefined` — The value of the removed node, or `undefined` if the list was empty.
- **Complexity**: $O(1)$

```javascript
const list = new List(['A', 'B', 'C'])
const value = list.pop()
console.log([...list]) // prints ['A', 'B']
console.log(value) // prints 'C'
```

---

### `list.shift()`
<a id="shift"></a>

Removes the first value in the list and returns it. When combined with `push`, enables `List` to work as an efficient FIFO queue.

- **Returns**: `Type | undefined` — The value of the first node before removal, or `undefined` if the list was empty.
- **Complexity**: $O(1)$

```javascript
const list = List.from(['A', 'B', 'C'])
const value = list.shift()
console.log(value) // prints 'A'
console.log([...list]) // prints ['B', 'C']
```

---

### `list.unshift(value)`
<a id="unshift"></a>

Pushes a value onto the front of the list.

- **Parameters**:
  - `value` (`Type`): The value to add to the front of the list.
- **Returns**: `Node<Type>` — The newly created node.
- **Complexity**: $O(1)$

```javascript
const list = new List(['B', 'C', 'D'])
const node = list.unshift('A')
console.log([...list]) // prints ['A', 'B', 'C', 'D']
console.log(node.value) // prints 'A'
```

---

### `list.find(callback, [thisArg])`
<a id="find"></a>

Finds the first node in the list where `callback(value, list)` returns truthy.

- **Parameters**:
  - `callback` (`FindFunction<Type>`): Function called with `(value, list)` for each value in the list until it returns truthy.
  - `thisArg` (`any`, optional, default `undefined`): Value to use as `this` when invoking `callback`.
- **Returns**: `Node<Type> | undefined` — The matching node, or `undefined` if no match was found.
- **Complexity**: $O(n)$

```javascript
const list = new List(['A', 'B', 'C', 'D'])
const node = list.find(value => value === 'C')
console.log(node?.value) // prints 'C'
```

---

### `list.includes(node)`
<a id="includes"></a>

Determines if a node is currently within this list.

- **Parameters**:
  - `node` (`Node<Type> | undefined`, optional): Candidate node to check.
- **Returns**: `boolean` — `true` if the node belongs to this list, `false` otherwise.
- **Complexity**: $O(n)$

```javascript
const list = List.from(['A', 'B', 'C'])
const node = list.firstNode()
console.log(list.includes(node)) // prints true
list.remove(node)
console.log(list.includes(node)) // prints false
```

---

### `list.slice([firstNode], [lastNode])`
<a id="slice"></a>

Creates a shallow copy of the list, with optional parameters to produce a subset. The `Node` objects in the copy are new instances distinct from the original list. Modifying non-primitive values in the copy will affect the parent list.

- **Preconditions**:
  - `firstNode == null || this.includes(firstNode)`
  - `lastNode == null || this.includes(lastNode)`
  - If both `firstNode` and `lastNode` are provided, `lastNode` must follow or equal `firstNode`.
- **Parameters**:
  - `firstNode` (`Node<Type>`, optional, default `undefined`): Copy starts with this node (inclusive). Defaults to `list.firstNode()`.
  - `lastNode` (`Node<Type>`, optional, default `undefined`): Copy ends before this node (exclusive; last value copied is `list.previousNode(lastNode).value`). Defaults to past the end (`list.lastNode()` inclusive).
- **Returns**: `List<Type>` — A shallow copy containing the specified values.

```javascript
const list = List.of('A', 'B', 'C', 'D', 'E')
const cNode = list.find(c => c === 'C')
console.log([...list.slice()]) // prints ['A', 'B', 'C', 'D', 'E']
console.log([...list.slice(cNode)]) // prints ['C', 'D', 'E']
console.log([...list.slice(list.firstNode(), cNode)]) // prints ['A', 'B']
console.log([...list.slice(cNode, cNode)]) // prints []
```

---

### `list.nodes([firstNode], [lastNode])`
<a id="nodes"></a>

Generator function that produces each `Node` of the list in order from first to last (or over the specified range).

> **Safe Mutation**: Nodes can be safely removed with `list.remove(node)` during iteration without skipping elements.

- **Preconditions**:
  - `firstNode == null || this.includes(firstNode)`
  - `lastNode == null || this.includes(lastNode)`
  - If both `firstNode` and `lastNode` are provided, `lastNode` must follow or equal `firstNode`.
- **Parameters**:
  - `firstNode` (`Node<Type>`, optional, default `undefined`): Iteration starts with this node. Defaults to `list.firstNode()`.
  - `lastNode` (`Node<Type>`, optional, default `undefined`): Iteration ends before this node. Defaults to past `list.lastNode()`.
- **Returns**: `IterableIterator<Node<Type>>` — Generator yielding node instances.

```javascript
const numbers = List.from([1, 2, 3, 4])

// Nodes can be removed during iteration
for (const node of numbers.nodes()) {
  if (node.value % 2 === 0) {
    numbers.remove(node)
  }
}
console.log([...numbers]) // prints [1, 3]
```

---

### `list.nodesReversed()`
<a id="nodesreversed"></a>

Generator function that produces each `Node` in reverse order from last to first.

> **Safe Mutation**: Nodes can be safely removed with `list.remove(node)` during reverse iteration.

- **Returns**: `IterableIterator<Node<Type>>` — Generator yielding node instances in reverse.

```javascript
const numbers = List.from([1, 2, 3, 4])

// Nodes can be removed during reverse iteration
for (const node of numbers.nodesReversed()) {
  if (node.value % 2 === 0) {
    numbers.remove(node)
  }
}
console.log([...numbers]) // prints [1, 3]

// Reverse a list
const letters = new List(['a', 'b'])
const reversed = List.from(letters.nodesReversed().map(n => n.value))
console.log([...reversed]) // prints ['b', 'a']
```

---

### `list.values([firstNode], [lastNode])`
<a id="values"></a>

Provides an iterator over the **values** in the list. This makes it convenient to use iterator helper methods such as `filter()`, `map()`, and `toArray()`.

- **Preconditions**:
  - `firstNode == null || this.includes(firstNode)`
  - `lastNode == null || this.includes(lastNode)`
  - If both `firstNode` and `lastNode` are provided, `lastNode` must follow or equal `firstNode`.
- **Parameters**:
  - `firstNode` (`Node<Type>`, optional, default `undefined`): Iteration starts with this node.
  - `lastNode` (`Node<Type>`, optional, default `undefined`): Iteration ends before this node.
- **Returns**: `IterableIterator<Type>` — Generator yielding values.

```javascript
const list = List.from([1, 2, 3, 4, 5, 6])
const evens = list.values().filter(n => n % 2 === 0).toArray()
console.log(evens) // prints [2, 4, 6]
```

---

### `list[Symbol.iterator]([firstNode], [lastNode])`
<a id="symboliterator"></a>

Iterable protocol over the **values** in the list.

- **Preconditions**:
  - `firstNode == null || this.includes(firstNode)`
  - `lastNode == null || this.includes(lastNode)`
  - If both `firstNode` and `lastNode` are provided, `lastNode` must follow or equal `firstNode`.
- **Parameters**:
  - `firstNode` (`Node<Type>`, optional, default `undefined`): Iteration starts with this node.
  - `lastNode` (`Node<Type>`, optional, default `undefined`): Iteration ends before this node.
- **Returns**: `IterableIterator<Type>` — Generator yielding values.

```javascript
const list = List.from([1, 2, 3, 4])
const array = []
for (const value of list) {
  array.push(value)
}
console.log(array) // prints [1, 2, 3, 4]
```

---

## Class: `Node<Type>`
<a id="node"></a>

The `Node` object represents an element within a `List`. Nodes are returned by methods such as `firstNode()`, `lastNode()`, `find()`, `push()`, and `unshift()`, and are passed to `insertAfter()`, `insertBefore()`, `remove()`, and `includes()`.

Nodes are only valid for the `List` instance that created them.

---

### `node.value`
<a id="node-value"></a>

Property providing the value associated with that node.

- **Type**: `Type`

> **Note**: When a node is removed via `list.remove(node)`, its `value` is cleared to `null`.

```javascript
const list = List.of('A', 'B')
const node = list.firstNode()
console.log(node?.value) // prints 'A'
```

---

### `node.inList()`
<a id="inlist"></a>

Determines whether the node is currently contained within a list.

- **Returns**: `boolean` — `true` if the node is in a list, `false` otherwise (e.g., after being removed).
- **Complexity**: $O(1)$

> **Note**: `node.inList()` is a constant-time check that the node is attached to a list and has not been removed. To verify that a node belongs specifically to a particular `List` instance, use [`list.includes(node)`](#includes) ($O(n)$).

```javascript
const list = List.of('A', 'B')
const node = list.firstNode()
console.log(node?.inList()) // prints true
list.remove(node)
console.log(node?.inList()) // prints false
```

---

## Type Definitions

### `FindFunction<Type>`
<a id="findfunction"></a>

Callback function for `list.find()`. Returns truthy when the desired value is matched.

- **Type**: `(value: Type, list?: List<Type>) => any`
- **Parameters**:
  - `value` (`Type`): Candidate list value.
  - `list` (`List<Type>`, optional): The list instance being searched.
- **Returns**: `any` — Truthy if the value matches, falsy otherwise.

```javascript
const list = List.from(['a', 'b'])
const findFunction = (value) => value === 'b'
const node = list.find(findFunction)
console.log(node?.value) // prints 'b'
```

---

## Releases

See the [change log](./CHANGELOG.md).

## Contributing

Contributions are welcome. Please create a pull request.

## Issues

This project uses Github issues.

## License

MIT
