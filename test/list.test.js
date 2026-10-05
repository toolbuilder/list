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
  assert.equal(last.value, 3, 'lastNode returns first node of non-empty list')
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
  rangeTestCases().forEach(([description, list, parameters, expected]) => {
    const [first, last] = parameters
    const actual = [...list.slice(first, last)]
    assert.deepEqual(actual, expected, description)
  })
})
