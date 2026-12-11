---
kind: problem
title: "A. Two Sum & Target Pair"
summary: "Given an integer array and target sum, find two distinct 0-based indices whose values sum to target in O(n) time."
difficulty: easy
mostAsked: true
tags: [arrays, hash-map, implementation]
related:
  - demo.patterns-and-techniques.hashing-and-frequency-maps
  - demo.foundations.complexity-and-big-o
problem:
  code: "A"
  timeLimit: "1.0 second"
  memoryLimit: "256 megabytes"
  inputSource: "standard input"
  outputSource: "standard output"
  approach: "Complement hash map"
  complexity:
    time: "O(n)"
    space: "O(n)"
revision:
  - "Query `target - nums[i]` in `seen` **before** inserting `nums[i]` so an element is never paired with itself"
---

## Statement

You are given an integer array $a$ of length $n$ ($0$-indexed) and a target integer $k$.

Find two **distinct** indices $i$ and $j$ ($0 \le i < j < n$) such that:

$$
a_i + a_j = k
$$

You may not use the same element twice. It is guaranteed that **exactly one** valid pair of indices exists.

## Input Format

The first line contains two integers $n$ and $k$ ($2 \le n \le 10^5$, $-10^9 \le k \le 10^9$) — the length of the array and the target sum.

The second line contains $n$ space-separated integers $a_0, a_1, \dots, a_{n-1}$ ($-10^9 \le a_i \le 10^9$).

## Output Format

Print two space-separated integers $i$ and $j$ ($0 \le i < j < n$) representing the $0$-based indices of the two elements whose sum equals $k$.

## Constraints

- $2 \le n \le 10^5$
- $-10^9 \le a_i \le 10^9$
- $-10^9 \le k \le 10^9$
- Exactly one valid pair $(i, j)$ with $i < j$ is guaranteed to exist.

## Examples

:::testcase[Example 1]

```input
4 9
2 7 11 15
```

```output
0 1
```

Because $a_0 + a_1 = 2 + 7 = 9 = k$, the answer is `0 1`.
:::

:::testcase[Example 2]

```input
3 6
3 2 4
```

```output
1 2
```

Even though $3 + 3 = 6$, index $0$ cannot be paired with itself. The valid pair is $a_1 + a_2 = 2 + 4 = 6$, outputting `1 2`.
:::

:::testcase[Example 3]

```input
2 6
3 3
```

```output
0 1
```

Duplicate values at distinct indices $0$ and $1$ are valid (`0 < 1` and $3 + 3 = 6$).
:::

## Note

Since $n$ can be up to $10^5$, checking all $\binom{n}{2}$ pairs takes $O(n^2)$ time ($\approx 5 \times 10^9$ operations) and will exceed the 1.0-second time limit.

## Hints

- At index $j$, you already know the value $a_j$. What exact number must have appeared earlier at some index $i < j$?
- Store each previously visited value mapped to its index in a hash table (`seen[val] = idx`) so checking whether `k - a[j]` appeared earlier takes $O(1)$ average time.

## Solution

```python
import sys


def solve() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    nums = list(map(int, data[2 : 2 + n]))

    seen: dict[int, int] = {}
    for j, val in enumerate(nums):
        need = target - val
        if need in seen:
            print(seen[need], j)
            return
        seen[val] = j


if __name__ == "__main__":
    solve()
```

### Walkthrough

1. Maintain a dictionary `seen` mapping each previously scanned value $a_i$ to its index $i$.
2. For each index $j$ from $0$ to $n - 1$, compute `need = target - nums[j]`.
3. Check `if need in seen` **before** assigning `seen[val] = j`. This guarantees $i < j$ and avoids self-pairing when $2 \cdot a_j = \text{target}$ (as in Example 2).
4. Because hash map lookup and insertion are $O(1)$ average time, total time is $O(n)$ and auxiliary space is $O(n)$.
