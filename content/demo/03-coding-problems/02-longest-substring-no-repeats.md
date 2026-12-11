---
kind: problem
title: "B. Longest Substring Without Repeating Characters"
summary: "Find the maximum length of a contiguous substring containing only unique characters using a sliding window."
difficulty: medium
mostAsked: true
tags: [strings, sliding-window, hash-map]
related:
  - demo.patterns-and-techniques.sliding-window-technique
  - demo.coding-problems.subarray-sum-equals-k
problem:
  code: "B"
  timeLimit: "1.5 seconds"
  memoryLimit: "256 megabytes"
  inputSource: "standard input"
  outputSource: "standard output"
  approach: "Last-seen index sliding window"
  complexity:
    time: "O(n)"
    space: "O(min(n, |Σ|))"
revision:
  - "Jump `left = max(left, last_seen[ch] + 1)` so `left` never moves backward past stale indices"
---

## Statement

Given a string $s$ of length $n$, determine the length of the **longest contiguous substring** of $s$ in which all characters are pairwise distinct.

Recall that a substring is a contiguous sequence of characters within $s$. For example, `"abc"` is a substring of `"abcbb"`, whereas `"abbb"` is not contiguous if characters are skipped.

## Input Format

The first line contains a single integer $n$ ($0 \le n \le 2 \cdot 10^5$) — the length of the string $s$.

If $n > 0$, the second line contains the string $s$ of length $n$ consisting of printable ASCII characters (without spaces).

## Output Format

Print a single integer — the length of the longest substring of $s$ without duplicate characters.

## Constraints

- $0 \le n \le 2 \cdot 10^5$
- $s$ consists of printable ASCII characters (`33 <= ord(c) <= 126`)
- Time complexity must be linear or near-linear in $n$.

## Examples

:::testcase[Example 1]

```input
8
abcabcbb
```

```output
3
```

The longest substrings without repeating characters are `"abc"`, `"bca"`, and `"cab"`, each of length $3$.
:::

:::testcase[Example 2]

```input
5
bbbbb
```

```output
1
```

Every character is `'b'`, so no substring of length $\ge 2$ can have distinct characters.
:::

:::testcase[Example 3]

```input
6
pwwkew
```

```output
3
```

The answer is `"wke"` with length $3$. Notice `"pwke"` is a subsequence, not a contiguous substring.
:::

## Note

If $n = 0$ (an empty string), the longest valid substring is the empty substring of length $0$.

## Hints

- Maintain a sliding window `[left, right]` that always contains distinct characters.
- Instead of incrementing `left` one character at a time, store `last_seen[ch]` and jump `left` directly past the previous occurrence of `s[right]`.
- Guard against stale positions outside the current window by setting `left = max(left, last_seen[ch] + 1)`.

## Solution

```python
import sys


def longest_unique_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0

    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)

    return best


def solve() -> None:
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    n = int(lines[0].strip())
    s = lines[1].strip() if n > 0 and len(lines) > 1 else ""
    print(longest_unique_substring(s[:n]))


if __name__ == "__main__":
    solve()
```

### Walkthrough

1. Track `left` (start of current duplicate-free window) and `last_seen` (most recent index of each character).
2. As `right` visits `ch`, if `ch` was seen at an index $\ge \text{left}$, it lies inside the active window, so advance `left` to `last_seen[ch] + 1`.
3. Update `last_seen[ch] = right` and record `right - left + 1`.
4. Total time is $O(n)$ and space is $O(\min(n, |\Sigma|))$ where $|\Sigma|$ is the alphabet size.
