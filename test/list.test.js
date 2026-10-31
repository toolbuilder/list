import test from 'node:test'
import assert from 'node:assert/strict'
import { List, Node } from '../src/list.js'

/**
 * @param {List<any>} list
 * @param {any[]} expected
 * @param {string} methodName
 */
const listOk = (list, expected, methodName) => {
  const empty = (expected.length === 0) ? ' empty ' : ' '
  assert.deepEqual(Array.from(list), expected, `${methodName} leaves${empty}list with expected contents`)
  assert.equal(list.length, expected.length, `${methodName} leaves${empty}list with expected length`)
  const internalList = /** @type {any} */ (list)
  assert.equal(internalList.head.prev, null, 'internal head ok')
  assert.equal(internalList.tail.next, null, 'internal tail node ok')
}

test('constructor', () => {
  let list = new List()
  assert.equal(list.length, 0, 'default constructed list has zero length')

  const expected = ['A', 'B', 'C']
  list = new List(expected)
  assert.deepEqual(Array.from(list), expected, 'list constructor uses iterable when provided')
  assert.equal(list.length, 3, 'construction from iterable sets length property correctly')
  listOk(list, expected, 'constructor')
})

test('from', () => {
  let list = List.from()
  assert.equal(list.length, 0, 'from with no parameters creates empty list')

  list = List.from('ABCD')
  listOk(list, Array.from('ABCD'), 'from')
})

test('of', () => {
  let list = List.of()
  assert.equal(list.length, 0, 'of with no parameters creates empty list')

  list = List.of('A', 'B', 'C', 'D')
  listOk(list, Array.from('ABCD'), 'of')
})

test('first', () => {
  let list = new List()
  assert.equal(list.first(), undefined, 'first element of empty list is undefined')
  list = List.from(['a', 'b', 'c'])
  assert.equal(list.first(), 'a', 'first returns first value of non-empty list')
})

test('last', () => {
  let list = List.from()
  assert.equal(list.last(), undefined, 'last element of empty list is undefined')
  list = List.from(['A', 'B', 'C'])
  assert.equal(list.last(), 'C', 'last returns last value of non-empty list')
})

test('firstNode', () => {
  let list = new List()
  assert.equal(list.firstNode(), undefined, 'first node of empty list is undefined')
  list = new List([1, 2, 3])
  const first = list.firstNode()
  assert.ok(first != null)
  assert.equal(first.value, 1, 'firstNode returns first node of non-empty list')
})

test('lastNode', () => {
  let list = new List()
  assert.equal(list.lastNode(), undefined, 'last node of empty list is undefined')
  list = new List([1, 2, 3])
  const last = list.lastNode()
  assert.ok(last != null)
  assert.equal(last.value, 3, 'lastNode returns last node of non-empty list')
})

test('nextNode', () => {
  let list = List.from()
  assert.deepEqual(list.nextNode(undefined), undefined, 'next node after undefined is undefined')
  list = List.from(['A', 'B', 'C'])
  assert.deepEqual(list.nextNode(list.lastNode()), undefined, 'next node after last node is undefined')
  const next = list.nextNode(list.firstNode())
  assert.ok(next != null)
  assert.deepEqual(next.value, 'B', 'returns next node when it is in list')
})

test('previousNode', () => {
  let list = List.from()
  assert.deepEqual(list.previousNode(undefined), undefined, 'previous node before undefined is undefined')
  list = List.of('A', 'B', 'C')
  assert.deepEqual(list.previousNode(list.firstNode()), undefined, 'previous node of first node is undefined')
  const prev = list.previousNode(list.lastNode())
  assert.ok(prev != null)
  assert.deepEqual(prev.value, 'B', 'returns previous node when it is in the list')
})

test('find', () => {
  let list = new List()
  assert.equal(list.find((v) => v === 'Z'), undefined, 'find returns undefined when list is empty')

  list = new List(['A', 'B', 'C', 'D'])
  const foundA = list.find((v) => v === 'A')
  assert.ok(foundA != null)
  assert.equal(foundA.value, 'A', 'find locates node at beginning of list')

  const foundC = list.find((v) => v === 'C')
  assert.ok(foundC != null)
  assert.equal(foundC.value, 'C', 'find locates node in middle of list')

  const foundD = list.find((v) => v === 'D')
  assert.ok(foundD != null)
  assert.equal(foundD.value, 'D', 'find locates node at end of list')

  assert.equal(list.find((v) => v === 'Z'), undefined, 'find returns undefined when item not present')

  // thisArg behavior
  let capturedThis
  let capturedList
  list.find(/** @this {any} */ function (v, l) {
    capturedThis = this
    capturedList = l
    return true
  })
  assert.equal(capturedThis, undefined, 'callback this is undefined when thisArg is omitted')
  assert.equal(capturedList, list, 'callback receives list as second parameter')

  list.find(/** @this {any} */ function () {
    capturedThis = this
    return true
  }, undefined)
  assert.equal(capturedThis, undefined, 'callback this is undefined when thisArg is undefined')

  const context = { match: 'B' }
  const foundContext = list.find(/** @this {any} */ function (v) {
    capturedThis = this
    return v === this.match
  }, context)
  assert.equal(capturedThis, context, 'callback this is the provided thisArg object')
  assert.equal(foundContext?.value, 'B', 'find with context locates the matching node')

  list.find(/** @this {any} */ function () {
    capturedThis = this
    return true
  }, null)
  assert.equal(capturedThis, null, 'callback this is null when thisArg is null')

  list.find(/** @this {any} */ function () {
    capturedThis = this
    return true
  }, 'primitiveContext')
  assert.equal(capturedThis, 'primitiveContext', 'callback this is primitive string when provided')

  list.find(/** @this {any} */ function () {
    capturedThis = this
    return true
  }, 42)
  assert.equal(capturedThis, 42, 'callback this is primitive number when provided')
})

test('includes', () => {
  const emptyList = new List()
  const internalEmpty = /** @type {any} */ (emptyList)
  assert.equal(emptyList.includes(), false, 'includes returns false for empty list without arguments')
  assert.equal(emptyList.includes(undefined), false, 'includes returns false for empty list with undefined')
  assert.equal(emptyList.includes(/** @type {any} */ (null)), false, 'includes returns false for empty list with null')
  assert.equal(emptyList.includes(internalEmpty.head), false, 'includes returns false for internal head sentinel on empty list')
  assert.equal(emptyList.includes(internalEmpty.tail), false, 'includes returns false for internal tail sentinel on empty list')
  assert.equal(emptyList.includes(/** @type {any} */ ('A')), false, 'includes returns false for non-Node primitive value on empty list')

  // Single element list (odd length: 1)
  const singleList = List.of('A')
  const singleNode = singleList.firstNode()
  assert.equal(singleList.includes(singleNode), true, 'includes returns true for single node in list')
  assert.equal(singleList.includes(new Node(null, null, 'A')), false, 'includes returns false for foreign node with same value')

  // Two elements list (even length: 2)
  const twoList = List.of('A', 'B')
  const twoFirst = twoList.firstNode()
  const twoLast = twoList.lastNode()
  assert.equal(twoList.includes(twoFirst), true, 'includes returns true for first node of two-element list')
  assert.equal(twoList.includes(twoLast), true, 'includes returns true for last node of two-element list')
  assert.equal(twoList.includes(singleNode), false, 'includes returns false for node from another list')

  // Three elements list (odd length: 3)
  const threeList = List.of('A', 'B', 'C')
  const threeFirst = threeList.firstNode()
  const threeMiddle = threeList.nextNode(threeFirst)
  const threeLast = threeList.lastNode()
  assert.equal(threeList.includes(threeFirst), true, 'includes returns true for first node of three-element list')
  assert.equal(threeList.includes(threeMiddle), true, 'includes returns true for middle node of three-element list')
  assert.equal(threeList.includes(threeLast), true, 'includes returns true for last node of three-element list')
  assert.equal(threeList.includes(twoFirst), false, 'includes returns false for node from two-element list')

  // Four elements list (even length: 4)
  const fourList = List.of('A', 'B', 'C', 'D')
  const fourNodes = [...fourList.nodes()]
  for (let i = 0; i < fourNodes.length; i++) {
    assert.equal(fourList.includes(fourNodes[i]), true, `includes returns true for node at index ${i} in 4-element list`)
  }

  // Larger list (odd length: 7)
  const sevenList = List.from([1, 2, 3, 4, 5, 6, 7])
  const sevenNodes = [...sevenList.nodes()]
  for (let i = 0; i < sevenNodes.length; i++) {
    assert.equal(sevenList.includes(sevenNodes[i]), true, `includes returns true for node ${i} in 7-element list`)
  }

  // Distinct lists with identical elements
  const listA = List.of('X', 'Y', 'Z')
  const listB = List.of('X', 'Y', 'Z')
  for (const node of listB.nodes()) {
    assert.equal(listA.includes(node), false, 'includes returns false for nodes belonging to an equivalent but different list')
  }

  // Sentinels and non-node values on non-empty list
  const internalList = /** @type {any} */ (fourList)
  assert.equal(fourList.includes(internalList.head), false, 'includes returns false for internal head sentinel on non-empty list')
  assert.equal(fourList.includes(internalList.tail), false, 'includes returns false for internal tail sentinel on non-empty list')
  assert.equal(fourList.includes(/** @type {any} */ ('B')), false, 'includes returns false for value instead of Node')
  assert.equal(fourList.includes(/** @type {any} */ ({})), false, 'includes returns false for plain object')
  assert.equal(fourList.includes(/** @type {any} */ ({ value: 'B', prev: null, next: null })), false, 'includes returns false for mock node object')

  // Removal makes includes false
  const list = List.of('A', 'B', 'C', 'D', 'E')
  const nodeB = list.find((v) => v === 'B')
  assert.equal(list.includes(nodeB), true, 'node is included before removal')
  list.remove(/** @type {any} */ (nodeB))
  assert.equal(list.includes(nodeB), false, 'node is not included after remove()')

  const poppedNode = list.lastNode()
  list.pop()
  assert.equal(list.includes(poppedNode), false, 'node is not included after pop()')

  const shiftedNode = list.firstNode()
  list.shift()
  assert.equal(list.includes(shiftedNode), false, 'node is not included after shift()')

  // Additions make includes true
  const pushed = list.push('F')
  assert.equal(list.includes(pushed), true, 'includes returns true for pushed node')

  const unshifted = list.unshift('Start')
  assert.equal(list.includes(unshifted), true, 'includes returns true for unshifted node')

  const insertedAfter = list.insertAfter(unshifted, 'Between')
  assert.equal(list.includes(insertedAfter), true, 'includes returns true for insertAfter node')

  const insertedBefore = list.insertBefore(pushed, 'BeforeEnd')
  assert.equal(list.includes(insertedBefore), true, 'includes returns true for insertBefore node')
})

test('Node inList', () => {
  // Standalone nodes
  const standalone = new Node(null, null, 'standalone')
  assert.equal(standalone.inList(), false, 'standalone node with null prev and next returns false')

  const dummyNeighbor = new Node(null, null, 'neighbor')
  const partialPrev = new Node(dummyNeighbor, null, 'partialPrev')
  assert.equal(partialPrev.inList(), false, 'node with prev but null next returns false')

  const partialNext = new Node(null, dummyNeighbor, 'partialNext')
  assert.equal(partialNext.inList(), false, 'node with next but null prev returns false')

  // Sentinel nodes of an empty list
  const emptyList = new List()
  const internalEmpty = /** @type {any} */ (emptyList)
  assert.equal(internalEmpty.head.inList(), false, 'head sentinel of empty list returns false')
  assert.equal(internalEmpty.tail.inList(), false, 'tail sentinel of empty list returns false')

  // Nodes in a list
  const list = List.of('A', 'B', 'C')
  const internalList = /** @type {any} */ (list)
  assert.equal(internalList.head.inList(), false, 'head sentinel of non-empty list returns false')
  assert.equal(internalList.tail.inList(), false, 'tail sentinel of non-empty list returns false')

  const first = list.firstNode()
  assert.ok(first != null)
  assert.equal(first.inList(), true, 'first node in list returns true')

  const middle = list.nextNode(first)
  assert.ok(middle != null)
  assert.equal(middle.inList(), true, 'middle node in list returns true')

  const last = list.lastNode()
  assert.ok(last != null)
  assert.equal(last.inList(), true, 'last node in list returns true')

  // Newly added nodes
  const pushed = list.push('D')
  assert.equal(pushed.inList(), true, 'pushed node returns true')

  const unshifted = list.unshift('Start')
  assert.equal(unshifted.inList(), true, 'unshifted node returns true')

  const insertedAfter = list.insertAfter(unshifted, 'Between')
  assert.equal(insertedAfter.inList(), true, 'insertedAfter node returns true')

  const insertedBefore = list.insertBefore(pushed, 'BeforeEnd')
  assert.equal(insertedBefore.inList(), true, 'insertBefore node returns true')

  // Removal makes inList false
  list.remove(insertedAfter)
  assert.equal(insertedAfter.inList(), false, 'node removed via list.remove() returns false')

  const poppedNode = list.lastNode()
  assert.ok(poppedNode != null)
  list.pop()
  assert.equal(poppedNode.inList(), false, 'node removed via list.pop() returns false')

  const shiftedNode = list.firstNode()
  assert.ok(shiftedNode != null)
  list.shift()
  assert.equal(shiftedNode.inList(), false, 'node removed via list.shift() returns false')

  // Explicit release makes inList false
  const directReleaseNode = list.firstNode()
  assert.ok(directReleaseNode != null)
  assert.equal(directReleaseNode.inList(), true, 'node is in list before release()')
  const internalNode = /** @type {any} */ (directReleaseNode)
  internalNode.release()
  assert.equal(directReleaseNode.inList(), false, 'node returns false after release()')

  // Nodes during iteration
  const iterList = List.of(1, 2, 3, 4)
  for (const node of iterList.nodes()) {
    assert.equal(node.inList(), true, `node ${node.value} in nodes() iterator returns true`)
  }
  for (const node of iterList.nodesReversed()) {
    assert.equal(node.inList(), true, `node ${node.value} in nodesReversed() iterator returns true`)
  }

  // Removal during iteration updates inList
  for (const node of iterList.nodes()) {
    if (node.value === 2) {
      iterList.remove(node)
      assert.equal(node.inList(), false, 'node removed during iteration returns false immediately')
    } else {
      assert.equal(node.inList(), true, 'unremoved node during iteration returns true')
    }
  }
})

test('insert after', () => {
  let list = new List()
  assert.throws(() => /** @type {any} */ (list).insertAfter(undefined), /.*/, 'insertAfter throws when after node is undefined')
  listOk(list, [], 'insertAfter')

  list = new List(['A', 'B', 'D'])
  const nodeB = list.find((v) => v === 'B')
  assert.ok(nodeB != null)
  list.insertAfter(nodeB, 'C')
  listOk(list, ['A', 'B', 'C', 'D'], 'insertAfter')
})

test('insert before', () => {
  let list = new List()
  assert.throws(() => /** @type {any} */ (list).insertBefore(undefined), /.*/, 'insertBefore throws when before node is undefined')
  listOk(list, [], 'insertBefore')

  list = new List(['A', 'B', 'D'])
  const nodeD = list.find((v) => v === 'D')
  assert.ok(nodeD != null)
  list.insertBefore(nodeD, 'C')
  listOk(list, ['A', 'B', 'C', 'D'], 'insertBefore')
})

test('remove', () => {
  let list = new List()
  assert.throws(() => /** @type {any} */ (list).remove(undefined), /.*/, 'remove throws when node to remove is undefined')
  listOk(list, [], 'remove')

  list = new List(['A', 'B', 'D'])
  const nodeD = list.find((v) => v === 'D')
  assert.ok(nodeD != null)
  list.remove(nodeD)
  listOk(list, ['A', 'B'], 'remove')
})

test('push', () => {
  const list = new List()
  list.push('A')
  assert.equal(list.length, 1, 'push to empty list results in length 1')
  listOk(list, ['A'], 'push')
  list.push('B')
  listOk(list, ['A', 'B'], 'push')
})

test('adding elements - insertAfter, insertBefore, push, unshift boundaries', () => {
  const list = new List()

  // push to empty list returns the new Node
  const nodeA = list.push('A')
  assert.equal(nodeA.value, 'A')
  assert.equal(list.firstNode(), nodeA)
  assert.equal(list.lastNode(), nodeA)
  listOk(list, ['A'], 'push to empty')

  // insertBefore on firstNode
  const nodeZ = list.insertBefore(nodeA, 'Z')
  assert.equal(nodeZ.value, 'Z')
  assert.equal(list.firstNode(), nodeZ)
  assert.equal(list.nextNode(nodeZ), nodeA)
  assert.equal(list.previousNode(nodeA), nodeZ)
  listOk(list, ['Z', 'A'], 'insertBefore on firstNode')

  // insertAfter on lastNode
  const nodeB = list.insertAfter(nodeA, 'B')
  assert.equal(nodeB.value, 'B')
  assert.equal(list.lastNode(), nodeB)
  assert.equal(list.nextNode(nodeA), nodeB)
  assert.equal(list.previousNode(nodeB), nodeA)
  listOk(list, ['Z', 'A', 'B'], 'insertAfter on lastNode')

  // unshift on populated list
  const node0 = list.unshift('0')
  assert.equal(node0.value, '0')
  assert.equal(list.firstNode(), node0)
  listOk(list, ['0', 'Z', 'A', 'B'], 'unshift on populated list')

  // push on populated list
  const nodeC = list.push('C')
  assert.equal(nodeC.value, 'C')
  assert.equal(list.lastNode(), nodeC)
  listOk(list, ['0', 'Z', 'A', 'B', 'C'], 'push on populated list')

  // Adding various value types
  const mixedList = new List()
  mixedList.push(null)
  mixedList.push(undefined)
  mixedList.push(0)
  mixedList.push(false)
  mixedList.push({ key: 'val' })
  assert.equal(mixedList.length, 5)
  listOk(mixedList, [null, undefined, 0, false, { key: 'val' }], 'adding various types')
})

test('pop', () => {
  let list = new List()
  assert.equal(list.pop(), undefined, 'pop on empty list returns undefined')
  listOk(list, [], 'pop')

  list = new List(['A'])
  assert.equal(list.pop(), 'A', 'pop returns popped element from one element list')
  listOk(list, [], 'pop')

  list = new List('ABCD') // String is iterable, so this works
  assert.equal(list.pop(), 'D', 'pop returns popped value from list')
  listOk(list, ['A', 'B', 'C'], 'pop')
})

test('shift', () => {
  let list = List.from(['A', 'B', 'C'])
  let value = list.shift()
  assert.equal(value, 'A', 'shift returns the first value of the list')
  listOk(list, ['B', 'C'], 'shift')

  list = new List()
  value = list.shift()
  assert.equal(value, undefined, 'shift returns undefined for empty list')
  listOk(list, [], 'shift')
})

test('unshift', () => {
  let list = List.from(['B', 'C', 'D'])
  let node = list.unshift('A')
  assert.deepEqual(node, list.firstNode(), 'unshift returns the first node of the list')
  listOk(list, ['A', 'B', 'C', 'D'], 'unshift')

  list = new List()
  node = list.unshift('A')
  assert.deepEqual(node, list.firstNode(), 'unshift returns first node for previously empty list')
  listOk(list, ['A'], 'unshift')
})

test('Symbol.iterator', () => {
  const expected = ['A', 'B', 'C', 'D']
  const list = List.from(expected)
  const actual = []
  for (const value of list) {
    actual.push(value)
  }
  assert.deepEqual(actual, expected, 'Symbol.iterator provided all nodes of list in order')
})

test('nodes', () => {
  for (const node of List.from().nodes()) {
    assert.fail(`empty list should not be iterated: ${node}`)
  }

  const expected = ['A', 'B', 'C']
  const list = List.from(expected)
  const actual = []
  for (const node of list.nodes()) {
    actual.push(node.value)
  }
  assert.deepEqual(actual, expected, 'nodes provided all nodes of list in order')
})

test('nodes - remove current node during iteration', () => {
  // Selective removal (even numbers)
  const list = List.from([1, 2, 3, 4, 5, 6])
  const visited = []
  for (const node of list.nodes()) {
    visited.push(node.value)
    if (node.value % 2 === 0) {
      list.remove(node)
    }
  }
  assert.deepEqual(visited, [1, 2, 3, 4, 5, 6], 'visited all nodes even when removing during iteration')
  listOk(list, [1, 3, 5], 'nodes removal')

  // Remove all nodes
  const allList = List.from([1, 2, 3])
  for (const node of allList.nodes()) {
    allList.remove(node)
  }
  listOk(allList, [], 'nodes remove all')

  // Remove first node only
  const firstList = List.from([1, 2, 3])
  for (const node of firstList.nodes()) {
    if (node.value === 1) firstList.remove(node)
  }
  listOk(firstList, [2, 3], 'nodes remove first')

  // Remove last node only
  const lastList = List.from([1, 2, 3])
  for (const node of lastList.nodes()) {
    if (node.value === 3) lastList.remove(node)
  }
  listOk(lastList, [1, 2], 'nodes remove last')

  // Remove with range parameters (first, last)
  const rangeList = List.from([1, 2, 3, 4, 5])
  const node2 = rangeList.nextNode(rangeList.firstNode())
  const node5 = rangeList.lastNode()
  for (const node of rangeList.nodes(node2, node5)) {
    if (node.value % 2 === 0) rangeList.remove(node)
  }
  listOk(rangeList, [1, 3, 5], 'nodes range removal')
})

test('nodes - add elements during iteration', () => {
  // insertAfter during iteration
  const list = List.from(['A', 'C'])
  const visited = []
  for (const node of list.nodes()) {
    visited.push(node.value)
    if (node.value === 'A') {
      list.insertAfter(node, 'B')
    }
  }
  // 'A' was visited, then next was already cached as 'C', so visited is ['A', 'C']
  assert.deepEqual(visited, ['A', 'C'], 'cached next means inserted node after current is skipped in this pass')
  listOk(list, ['A', 'B', 'C'], 'insertAfter during iteration leaves list intact')

  // insertBefore during iteration
  const list2 = List.from(['B', 'C'])
  const visited2 = []
  for (const node of list2.nodes()) {
    visited2.push(node.value)
    if (node.value === 'B') {
      list2.insertBefore(node, 'A')
    }
  }
  assert.deepEqual(visited2, ['B', 'C'], 'inserted node before current was already passed')
  listOk(list2, ['A', 'B', 'C'], 'insertBefore during iteration leaves list intact')

  // push during iteration (newly appended element is visited as traversal continues)
  const list3 = List.from(['A', 'B'])
  const visited3 = []
  for (const node of list3.nodes()) {
    visited3.push(node.value)
    if (node.value === 'A') {
      list3.push('C')
    }
  }
  assert.deepEqual(visited3, ['A', 'B', 'C'], 'pushed element at end is visited in traversal')
  listOk(list3, ['A', 'B', 'C'], 'push during iteration leaves list intact')
})

test('nodesReversed', () => {
  for (const node of List.from().nodesReversed()) {
    assert.fail(`empty list should not be iterated: ${node}`)
  }

  const list = List.from(['C', 'B', 'A'])
  const actual = []
  for (const node of list.nodesReversed()) {
    actual.push(node.value)
  }
  assert.deepEqual(actual, ['A', 'B', 'C'], 'nodesReversed provided all nodes of list in reverse order')

  const letters = new List(['a', 'b'])
  const reversed = List.from(/** @type {any} */ (letters.nodesReversed()).map((/** @type {Node<string>} */ n) => n.value))
  assert.deepEqual(Array.from(reversed), ['b', 'a'], 'reversed list created via nodesReversed().map(n => n.value)')
})

test('nodesReversed - remove current node during iteration', () => {
  // Selective removal (even numbers)
  const list = List.from([1, 2, 3, 4, 5, 6])
  const visited = []
  for (const node of list.nodesReversed()) {
    visited.push(node.value)
    if (node.value % 2 === 0) {
      list.remove(node)
    }
  }
  assert.deepEqual(visited, [6, 5, 4, 3, 2, 1], 'visited all nodes in reverse even when removing during iteration')
  listOk(list, [1, 3, 5], 'nodesReversed removal')

  // Remove all nodes
  const allList = List.from([1, 2, 3])
  for (const node of allList.nodesReversed()) {
    allList.remove(node)
  }
  listOk(allList, [], 'nodesReversed remove all')

  // Remove first encountered in reverse (which is the last node)
  const lastList = List.from([1, 2, 3])
  for (const node of lastList.nodesReversed()) {
    if (node.value === 3) lastList.remove(node)
  }
  listOk(lastList, [1, 2], 'nodesReversed remove last')

  // Remove last encountered in reverse (which is the first node)
  const firstList = List.from([1, 2, 3])
  for (const node of firstList.nodesReversed()) {
    if (node.value === 1) firstList.remove(node)
  }
  listOk(firstList, [2, 3], 'nodesReversed remove first')

  // Single element list removal
  const singleList = List.of(42)
  for (const node of singleList.nodesReversed()) {
    singleList.remove(node)
  }
  listOk(singleList, [], 'nodesReversed single element removal')
})

test('nodesReversed - add elements during iteration', () => {
  // insertBefore during reverse iteration
  const list = List.from(['A', 'C'])
  const visited = []
  for (const node of list.nodesReversed()) {
    visited.push(node.value)
    if (node.value === 'C') {
      list.insertBefore(node, 'B')
    }
  }
  // 'C' was visited, then prev was already cached as 'A', so visited is ['C', 'A']
  assert.deepEqual(visited, ['C', 'A'], 'cached prev means inserted node before current is skipped in this pass')
  listOk(list, ['A', 'B', 'C'], 'insertBefore during reverse iteration leaves list intact')

  // insertAfter during reverse iteration
  const list2 = List.from(['A', 'B'])
  const visited2 = []
  for (const node of list2.nodesReversed()) {
    visited2.push(node.value)
    if (node.value === 'B') {
      list2.insertAfter(node, 'C')
    }
  }
  assert.deepEqual(visited2, ['B', 'A'], 'inserted node after current was already passed')
  listOk(list2, ['A', 'B', 'C'], 'insertAfter during reverse iteration leaves list intact')

  // unshift during reverse iteration (newly prepended element is visited as reverse traversal continues)
  const list3 = List.from(['B', 'C'])
  const visited3 = []
  for (const node of list3.nodesReversed()) {
    visited3.push(node.value)
    if (node.value === 'C') {
      list3.unshift('A')
    }
  }
  assert.deepEqual(visited3, ['C', 'B', 'A'], 'prepended element at front is visited in reverse traversal')
  listOk(list3, ['A', 'B', 'C'], 'unshift during reverse iteration leaves list intact')
})

/**
 * @returns {Array<[string, List<string>, [Node<string> | undefined, Node<string> | undefined], string[]]>}
 */
const rangeTestCases = () => {
  const listToBeIterated = List.from(['A', 'B', 'C', 'D'])
  const bNode = listToBeIterated.nextNode(listToBeIterated.firstNode())
  const cNode = listToBeIterated.previousNode(listToBeIterated.lastNode())

  return [
    [
      'default parameters provide entire list',
      listToBeIterated,
      [undefined, undefined], // first param, second param
      ['A', 'B', 'C', 'D']
    ],
    [
      'a single parameter indicates starting node',
      listToBeIterated,
      [bNode, undefined],
      ['B', 'C', 'D']
    ],
    [
      'undefined first parameter is same as list.firstNode()',
      listToBeIterated,
      [undefined, listToBeIterated.lastNode()], // stops just before last node
      ['A', 'B', 'C']
    ],
    [
      'empty iterator if both parameters are the same and not undefined',
      listToBeIterated,
      [bNode, bNode],
      []
    ],
    [
      'iterator stops before node of second parameter',
      listToBeIterated,
      [listToBeIterated.firstNode(), cNode],
      ['A', 'B']
    ]
  ]
}

test('nodes with range parameters', () => {
  rangeTestCases().forEach(([description, list, parameters, expected]) => {
    const [first, last] = parameters
    const actual = []
    for (const node of list.nodes(first, last)) {
      actual.push(node.value)
    }
    assert.deepEqual(actual, expected, description)
  })
})

test('Symbol.iterator with range parameters', () => {
  rangeTestCases().forEach(([description, list, parameters, expected]) => {
    const [first, last] = parameters
    const actual = []
    for (const value of list[Symbol.iterator](first, last)) {
      actual.push(value)
    }
    assert.deepEqual(actual, expected, description)
  })
})

test('slice', () => {
  const list = List.from(['A', 'B', 'C', 'D'])
  assert.deepEqual([...list.slice()], ['A', 'B', 'C', 'D'], 'slice with no parameters copies entire list')

  rangeTestCases().forEach(([description, list, parameters, expected]) => {
    const [first, last] = parameters
    const actual = [...list.slice(first, last)]
    assert.deepEqual(actual, expected, description)
  })
})

test('values', () => {
  for (const value of List.from().values()) {
    assert.fail(`empty list should not be iterated: ${value}`)
  }

  const expected = ['A', 'B', 'C', 'D']
  const list = List.from(expected)
  const actual = []
  for (const value of list.values()) {
    actual.push(value)
  }
  assert.deepEqual(actual, expected, 'values provided all values of list in order')
  assert.deepEqual([...list.values()], expected, 'spread operator works with values()')

  const numbers = List.of(1, 2, 3, 4, 5, 6)
  const evens = /** @type {any} */ (numbers.values()).filter((/** @type {number} */ n) => n % 2 === 0).toArray()
  assert.deepEqual(evens, [2, 4, 6], 'values().filter().toArray() works')
})

test('values with range parameters', () => {
  rangeTestCases().forEach(([description, list, parameters, expected]) => {
    const [first, last] = parameters
    const actual = []
    for (const value of list.values(first, last)) {
      actual.push(value)
    }
    assert.deepEqual(actual, expected, description)
  })
})

