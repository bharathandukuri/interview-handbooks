---
kind: article
title: "Variables, References, and Mutability"
summary: "Understand how names bind to objects in memory, why aliasing bugs happen, and how to compare identity vs value safely."
difficulty: easy
mostAsked: true
tags: [fundamentals, memory, references, mutability]
related:
  - demo.foundations.complexity-and-big-o
  - demo.patterns-and-techniques.hashing-and-frequency-maps
revision:
  - "Variables are **name labels** bound to objects in memory, not fixed storage boxes"
  - "Mutating a shared mutable object (`list`, `dict`, `set`) updates every alias pointing to it"
  - "Use `is` for singleton identity (`x is None`) and `==` for value equality"
---

## Names Bind to Objects

In Python, values live as objects on the heap. Assignment (`=`) attaches a variable name to an existing or newly created object rather than copying bytes into a named slot.

:::example[Aliasing vs rebinding]{lang="python"}

```python
items = [10, 20]
alias = items
alias.append(30)
print("after mutate:", items, alias)

alias = [99]
print("after rebind:", items, alias)
```

```output
after mutate: [10, 20, 30] [10, 20, 30]
after rebind: [10, 20, 30] [99]
```

Mutating through `alias` affects `items` because both names point to the same list; assigning `alias = [99]` rebinds only the name `alias`.
:::

:::tip[Rule of thumb]
Ask yourself on every operation: **am I mutating the object in place, or rebinding the variable name?**
:::

## Visualizing Memory Aliasing

A quick diagram makes shared references unmistakable during code reviews and interviews:

```mermaid
flowchart LR
  items["name: items"] --> listObj["list [10, 20, 30]"]
  alias["name: alias (before rebind)"] --> listObj
  rebound["name: alias (after rebind)"] --> newObj["list [99]"]
```

:::predict[What will this snippet print?]{options="[1, 2] | [1, 2, 3] | [3] | TypeError" answer="1"}

```python
a = [1, 2]
b = a
b += [3]
print(a)
```

```output
[1, 2, 3]
```

For `list`, augmented assignment `+=` calls `__iadd__`, which mutates the list in place rather than creating a new list.
:::

## Mutable vs Immutable & Pitfalls

:::compare[Core Object Mutability]{left="Mutable" right="Immutable"}

| Property              | Mutable                               | Immutable                                   |
| --------------------- | ------------------------------------- | ------------------------------------------- |
| Built-in types        | `list`, `dict`, `set`, `bytearray`    | `int`, `float`, `str`, `tuple`, `frozenset` |
| In-place modification | Supported (`append`, item assignment) | Raises `TypeError`; produces new object     |
| Safe as `dict` key    | No (unhashable)                       | Yes (when elements are also immutable)      |

Prefer immutable structures (`tuple`, `str`) for dictionary keys and function defaults.
:::

:::trap-fix[Mutable default argument bug]

### Trap

```python
def add_item(val: int, bucket: list[int] = []) -> list[int]:
    bucket.append(val)
    return bucket
```

### Fix

```python
def add_item(val: int, bucket: list[int] | None = None) -> list[int]:
    if bucket is None:
        bucket = []
    bucket.append(val)
    return bucket
```

### Why it happens

Default argument expressions are evaluated **once** when `def` executes, not on each function call. Reusing `[]` shares one list across every call that omits `bucket`.
:::

:::qa[What is the difference between `==` and `is`?]{difficulty="easy"}
`==` checks **value equality** by calling `__eq__` (e.g., two separate lists with identical elements are `==`). `is` checks **object identity** (`id(a) == id(b)`), verifying whether two names point to the exact same object in memory.

### Why interviewers ask

It reveals whether you understand Python's object model, small-integer/string interning quirks, and why `is None` is idiomatic.

### Follow-ups

- Why can `[1, 2] == [1, 2]` be `True` while `[1, 2] is [1, 2]` is `False`?
- Why should you never rely on `a is b` for integers like `1000`?
  :::
