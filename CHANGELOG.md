# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## v2.1.0

[compare changes](https://github.com/toolbuilder/list/compare/v2.0.0...v2.1.0)

### 🚀 Enhancements

- Nodes, nodesReversed, and [Symbol.iterator] support list modification during iteration ([9f48746](https://github.com/toolbuilder/list/commit/9f48746))
- Added includes(node) method ([07c0d17](https://github.com/toolbuilder/list/commit/07c0d17))
- Add inList method to Node class to indicate if Node is attached to a list or not ([bc22a50](https://github.com/toolbuilder/list/commit/bc22a50))
- Add values method to List for iterating values ([2b73f7f](https://github.com/toolbuilder/list/commit/2b73f7f))

### 🩹 Fixes

- Default parameter in find changed from thisArg = null to thisArg = undefined to conform to conventions ([1914dfa](https://github.com/toolbuilder/list/commit/1914dfa))

### 💅 Refactors

- Removed redundant checks in first, last, and unshift ([80a9734](https://github.com/toolbuilder/list/commit/80a9734))

### 📖 Documentation

- Declare method preconditions and update documentation examples ([9d90382](https://github.com/toolbuilder/list/commit/9d90382))
- Reformat API documentation and add llms.txt ([4a05879](https://github.com/toolbuilder/list/commit/4a05879))
- Improve overview, add examples, and simplify contributing ([f813ffd](https://github.com/toolbuilder/list/commit/f813ffd))

### ❤️ Contributors

- Toolbuilder <k_d_hudson@yahoo.com>

## v2.0.0

[compare changes](https://github.com/toolbuilder/list/compare/v1.2.4...v2.0.0)

### 💅 Refactors

- ⚠️  Modernize to pure ESM, migrate to node:test, and prune devDependencies ([9d39a06](https://github.com/toolbuilder/list/commit/9d39a06))

### 📖 Documentation

- Update Contributing section to reflect current pnpm workflow ([6eaa9ff](https://github.com/toolbuilder/list/commit/6eaa9ff))

#### ⚠️ Breaking Changes

- ⚠️  Modernize to pure ESM, migrate to node:test, and prune devDependencies ([9d39a06](https://github.com/toolbuilder/list/commit/9d39a06))

### ❤️ Contributors

- Toolbuilder <k_d_hudson@yahoo.com>

## [1.2.4](https://github.com/toolbuilder/list/compare/v1.2.3...v1.2.4) (2024-11-08)

## [1.2.3](https://github.com/toolbuilder/list/compare/v1.2.2...v1.2.3) (2024-11-08)

### [1.2.2](https://github.com/toolbuilder/list/compare/v1.2.1...v1.2.2) (2022-02-07)

### [1.2.1](https://github.com/toolbuilder/list/compare/v1.2.0...v1.2.1) (2021-07-21)

## [1.2.0](https://github.com/toolbuilder/list/compare/v1.1.0...v1.2.0) (2021-07-21)


### Features

* dual package: ES module with CommonJS support ([da25092](https://github.com/toolbuilder/list/commit/da25092a4fc6e00126efd2a60fcb953c47dd20ac))

## 1.1.0 (2020-12-22)


### Features

* previousNode and nextNode methods ([4ceeeb5](https://github.com/toolbuilder/list/commit/4ceeeb5a84238064d78b1a0f5950bfd78660c11d))
* slice method, and iterator range parameters ([7e30c42](https://github.com/toolbuilder/list/commit/7e30c421e4869cc49a3440e2f6c91003f1f7448a))
