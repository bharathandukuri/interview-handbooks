---
kind: article
title: "Sliding Window Pattern"
summary: "Master fixed and variable-length contiguous window invariants, trace window shrinks, and compare with two pointers."
difficulty: medium
mostAsked: true
tags: [sliding-window, two-pointers, algorithms, patterns]
related:
  - demo.coding-problems.longest-substring-no-repeats
  - demo.foundations.complexity-and-big-o
revision:
  - "Expand `right` to include new elements; shrink `left` while the window invariant breaks"
  - "Amortized time is $O(n)$ because each pointer advances at most $n$ times"
---

## Fixed vs Variable Windows

The **sliding window** technique turns brute-force $O(n^2)$ subarray or substring scans into linear $O(n)$ passes whenever the window condition is monotonic.

```mermaid
flowchart LR
  Init["left = 0, right = 0"] --> Expand["Expand right += 1"]
  Expand --> Check{"Window valid?"}
  Check -->|Yes| Record["Update best answer"]
  Check -->|No| Shrink["Shrink left += 1 and update state"]
  Shrink --> Check
  Record --> Expand
```

### Fixed Window Template

Use a fixed window when the problem specifies an exact window length $k$ (e.g., maximum sum of $k$ consecutive elements). Add `nums[right]` and subtract `nums[right - k]` once `right >= k`.

### Variable Window Template

Use a variable window when the goal asks for the **longest** or **shortest** contiguous range satisfying a condition (e.g., at most $k$ distinct characters or sum $\ge \text{target}$).

:::insight[Why it stays O(n)]
Even though a `while` loop sits inside a `for` loop, `left` never moves backward. Across the entire run, `left` increments at most $n$ times and `right` increments $n$ times — giving $2n = O(n)$ work.
:::

## Live Trace & Prediction

:::example[Smallest subarray with sum >= target]{lang="python"}

```python
def min_subarray_len(target: int, nums: list[int]) -> int:
    left = 0
    window_sum = 0
    best = len(nums) + 1

    for right, val in enumerate(nums):
        window_sum += val
        while window_sum >= target:
            best = min(best, right - left + 1)
            window_sum -= nums[left]
            left += 1

    return 0 if best > len(nums) else best

print(min_subarray_len(7, [2, 3, 1, 2, 4, 3]))
```

```output
2
```

The minimal contiguous subarray with sum $\ge 7$ is `[4, 3]` of length `2`.
:::

:::predict[Trace the window boundaries]

```python
nums = [1, 2, 1, 3]
left = 0
cur = 0
best = 0
for right, x in enumerate(nums):
    cur += x
    while cur > 4:
        cur -= nums[left]
        left += 1
    best = max(best, right - left + 1)
print(best)
```

```output
3
```

The longest subarray with sum $\le 4$ is `[1, 2, 1]` of length `3`. When `3` arrives, `cur` shrinks until only `[1, 3]` remains (`length = 2`).
:::

## Sliding Window vs Two Pointers

:::compare[Contiguous Window vs General Two Pointers]{left="Sliding Window" right="Two Pointers"}

| Aspect           | Sliding Window                             | Two Pointers                                  |
| ---------------- | ------------------------------------------ | --------------------------------------------- |
| Primary domain   | Contiguous subarrays / substrings          | Sorted arrays, linked lists, opposite ends    |
| Pointer movement | Both move left-to-right (`left <= right`)  | Same direction OR converging (`left < right`) |
| State tracked    | Frequency map, running sum, distinct count | Pair sum, water height, cycle detection       |

Sliding window is a specialized subset of same-direction two pointers focused on maintaining a range invariant.
:::

:::warning[Negative numbers break monotonicity]
Standard variable-length sliding window assumes expanding adds non-negative contribution (or monotonic condition). If an array has **negative integers** and asks for sum $= k$, use **Prefix Sum + Hash Map** instead!
:::

:::qa[When does a variable sliding window fail?]{difficulty="medium"}
It fails whenever shrinking or expanding no longer monotonically restores or breaks the invariant — for example, finding subarrays with exact sum $k$ when negative numbers exist. In that case, expanding might decrease the sum and shrinking might increase it.
:::
