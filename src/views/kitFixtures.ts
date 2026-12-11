import type { Article, ArticleBlock } from "@/lib/types"

export const KIT_SAMPLE_BLOCKS: ArticleBlock[] = [
  {
    id: "kit-b1",
    kind: "prose",
    html: "<p>Each section inside an article holds <code>m</code> typed blocks — prose, example code with output, callouts, comparisons, trap-vs-fix cards, output predictions, and interview Q&amp;A.</p>",
  },
  {
    id: "kit-b2",
    kind: "code",
    title: "Sliding Window Example",
    language: "python",
    rawCode: `def max_window_sum(nums: list[int], k: int) -> int:
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]
        best = max(best, window)
    return best

print(max_window_sum([2, 1, 5, 1, 3, 2], 3))`,
    html: '<pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">def</span><span style="--shiki-dark:#B392F0;--shiki-light:#6F42C1"> max_window_sum</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(nums: list[</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">int</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">], k: </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">int</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">) -&gt; </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">int</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">:</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">    window </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> sum</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(nums[:k])</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">    best </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> window</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">    for</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> i </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">in</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> range</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(k, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">len</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(nums)):</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">        window </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">+=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> nums[i] </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">-</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> nums[i </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">-</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> k]</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">        best </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> max</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(best, window)</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">    return</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> best</span></span>\n<span class="line"></span>\n<span class="line"><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">print</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(max_window_sum([</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">2</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">1</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">5</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">1</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">3</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">2</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">], </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">3</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">))</span></span></code></pre>',
    outputHtml: "<pre><code>9</code></pre>",
    outputText: "9",
    captionHtml:
      "<p>Maintains a running sum in <code>O(n)</code> time and <code>O(1)</code> space.</p>",
  },
  {
    id: "kit-b3",
    kind: "compare",
    title: "Dynamic Array vs Linked List",
    left: "Dynamic Array",
    right: "Linked List",
    tableHtml: "",
    tableHeaders: ["Dimension", "Dynamic Array", "Linked List"],
    tableRows: [
      ["Random index", "<code>O(1)</code>", "<code>O(n)</code>"],
      ["Cache locality", "Contiguous memory", "Pointer chasing per node"],
    ],
    verdictHtml:
      "<p>Prefer dynamic arrays for sequential scans and random access.</p>",
  },
  {
    id: "kit-b4",
    kind: "pitfall",
    title: "Mutating a list while iterating",
    trapHtml:
      '<div data-code-block="" data-lang="python" data-lines="3"><pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">for</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">in</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> nums:</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">    if</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">%</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> 2</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49"> ==</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> 0</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">:</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">        nums.remove(x)</span></span></code></pre></div>',
    fixHtml:
      '<div data-code-block="" data-lang="python" data-lines="1"><pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">nums </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> [x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">for</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">in</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> nums </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">if</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">%</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> 2</span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49"> !=</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> 0</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">]</span></span></code></pre></div>',
    whyHtml:
      "<p>Removing items shifts subsequent indices left, causing the iterator to skip elements.</p>",
  },
  {
    id: "kit-b5",
    kind: "predict",
    title: "Check your intuition",
    codeHtml:
      '<div data-code-block="" data-lang="python" data-lines="4"><pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">a </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> [</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">1</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">, </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">2</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">]</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">b </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> a</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">b.append(</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">3</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">)</span></span>\n<span class="line"><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">print</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">len</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(a), </span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5">len</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(b))</span></span></code></pre></div>',
    outputHtml: "<pre><code>3 3</code></pre>",
    outputText: "3 3",
    options: ["2 3", "3 3", "2 2", "TypeError"],
    answer: 1,
    explanationHtml:
      "<p><code>a</code> and <code>b</code> reference the exact same list object.</p>",
  },
  {
    id: "kit-b6",
    kind: "qa",
    question: "Pass by object reference vs pass by value?",
    difficulty: "easy",
    answerHtml:
      "<p>Arguments bind local parameter names to the caller's object reference. Mutating a container affects the caller; rebinding the name does not.</p>",
    whyHtml: "<p>Verifies mental model of call frames and aliasing.</p>",
    followUpsHtml:
      "<ul><li>How does shallow copy differ from deep copy?</li></ul>",
  },
]

export const KIT_SAMPLE_PROBLEM: Article = {
  id: "kit.demo.two-sum",
  handbook: "kit",
  chapter: "demo",
  order: 1,
  kind: "problem",
  title: "A. Two Sum & Pair Target",
  summary:
    "Find two distinct indices whose elements add up to target in O(n) time.",
  difficulty: "easy",
  tags: ["arrays", "hash-map"],
  mostAsked: true,
  readTime: 4,
  sectionCount: 4,
  blockCount: 4,
  related: [],
  revision: [
    "Store seen values -> indices in a dict before checking complement",
  ],
  problem: {
    code: "P1",
    timeLimit: "1.0 second",
    memoryLimit: "256 megabytes",
    inputSource: "standard input",
    outputSource: "standard output",
    approach: "Complement hash map",
    complexity: { time: "O(n)", space: "O(n)" },
  },
  sections: [
    {
      id: "constraints",
      title: "Constraints",
      order: 1,
      role: "constraints",
      subheadings: [],
      blocks: [
        {
          id: "kit-p-c1",
          kind: "constraints",
          title: "Constraints",
          itemsHtml: [
            "2 &le; n &le; 10<sup>5</sup>",
            "-10<sup>9</sup> &le; nums[i] &le; 10<sup>9</sup>",
          ],
          rawHtml:
            "<ul><li><code>2 <= n <= 10^5</code></li><li><code>-10^9 <= nums[i] <= 10^9</code></li></ul>",
        },
      ],
    },
    {
      id: "examples",
      title: "Examples",
      order: 2,
      role: "examples",
      subheadings: [],
      blocks: [
        {
          id: "kit-p-e1",
          kind: "testcase",
          title: "Example 1",
          input: "4 9\n2 7 11 15",
          output: "0 1",
          explanationHtml: "<p><code>nums[0] + nums[1] = 2 + 7 = 9</code>.</p>",
        },
      ],
    },
    {
      id: "hints",
      title: "Hints",
      order: 3,
      role: "hints",
      subheadings: [],
      blocks: [
        {
          id: "kit-p-h1",
          kind: "hints",
          title: "Hints",
          hints: [
            "What complement value do you need at index <code>i</code>?",
            "Store previously visited values in a dictionary.",
          ],
        },
      ],
    },
    {
      id: "solution",
      title: "Solution",
      order: 4,
      role: "solution",
      subheadings: [],
      blocks: [
        {
          id: "kit-p-s1",
          kind: "solution",
          title: "Editorial Solution",
          approach: "Complement hash map",
          complexity: { time: "O(n)", space: "O(n)" },
          bodyHtml:
            '<div data-code-block="" data-lang="python" data-lines="5"><pre class="shiki shiki-themes github-dark github-light" style="--shiki-dark:#e1e4e8;--shiki-light:#24292e;--shiki-dark-bg:#24292e;--shiki-light-bg:#fff" tabindex="0"><code><span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">seen </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> {}</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">for</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> i, x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">in</span><span style="--shiki-dark:#79B8FF;--shiki-light:#005CC5"> enumerate</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">(nums):</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">    if</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> target </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">-</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">in</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> seen:</span></span>\n<span class="line"><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">        return</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> [seen[target </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">-</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> x], i]</span></span>\n<span class="line"><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E">    seen[x] </span><span style="--shiki-dark:#F97583;--shiki-light:#D73A49">=</span><span style="--shiki-dark:#E1E4E8;--shiki-light:#24292E"> i</span></span></code></pre></div>',
          walkthroughHtml:
            "<p>Check the complement before inserting the current value so an element is never paired with itself.</p>",
        },
      ],
    },
  ],
  searchText: "Two Sum hash map problem",
}
