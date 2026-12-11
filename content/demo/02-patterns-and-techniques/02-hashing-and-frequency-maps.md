---
kind: article
title: "Hashing & Frequency Maps"
summary: "Use hash tables, Counter, and canonical tuple signatures to achieve O(1) average lookup and linear-time grouping."
difficulty: easy
mostAsked: false
tags: [hash-map, dictionaries, sets, patterns]
related:
  - demo.coding-problems.two-sum-pairs
  - demo.coding-problems.subarray-sum-equals-k
revision:
  - "Hash map keys must be **hashable** (immutable): convert lists to `tuple` before using as keys"
  - "`collections.Counter` and `defaultdict` eliminate boilerplate counting/grouping branches"
---

## Hash Tables Under the Hood

A hash table maps a key `k` through a hash function `hash(k)` into a bucket array index, delivering $O(1)$ average lookup, insertion, and deletion.

:::insight[Hashability requirement]
For a hash table to find keys reliably, a key's hash must never change while inside the table. That is why immutable types (`int`, `str`, `tuple` of immutables) are hashable while `list`, `dict`, and `set` raise `TypeError: unhashable type`.
:::

:::qa[What happens during a hash collision?]{difficulty="medium"}
When two distinct keys map to the same slot, the hash table resolves the collision via **open addressing** (probing subsequent slots, used by CPython `dict`) or **separate chaining** (linked buckets). Average lookup remains $O(1)$ because resizing keeps the load factor bounded.

### Why interviewers ask

Follow-up questions often probe worst-case $O(n)$ lookup under adversarial collisions and why `__hash__` and `__eq__` must stay consistent (`a == b` implies `hash(a) == hash(b)`).
:::

## Counting & Grouping Idioms

:::example[Grouping words by canonical letter counts]{lang="python"}

```python
from collections import defaultdict

def group_anagrams(words: list[str]) -> list[list[str]]:
    groups: defaultdict[tuple[int, ...], list[str]] = defaultdict(list)
    base = ord("a")
    for w in words:
        counts = [0] * 26
        for ch in w:
            counts[ord(ch) - base] += 1
        groups[tuple(counts)].append(w)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
```

```output
[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
```

Using `tuple(counts)` avoids sorting each word and runs in $O(N \cdot K)$ total time across $N$ words of length $K$.
:::

:::trap-fix[Using dict.get vs mutating while iterating keys]

### Trap

```python
counts = {"a": 1, "b": 0, "c": 2}
for key in counts:
    if counts[key] == 0:
        del counts[key]  # RuntimeError: dictionary changed size during iteration
```

### Fix

```python
counts = {"a": 1, "b": 0, "c": 2}
counts = {k: v for k, v in counts.items() if v != 0}
```

### Why it happens

Mutating a dictionary's key table while iterating over its live view invalidates the iterator. Building a filtered dict comprehension or iterating over `list(counts)` is always safe.
:::
