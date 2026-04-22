# ♛ N-Queens Solver — DAA Project

> **Design and Analysis of Algorithms | Backtracking Technique**  
> GitHub: [Akshay-7770/DAA_Project009](https://github.com/Akshay-7770/DAA_Project009)

---

## 📌 Problem Statement

Place **N chess queens** on an **N×N** board so that **no two queens attack each other** — no shared row, column, or diagonal.

---

## 📁 Project Structure

```
DAA_Project009/
├── index.html       ← Web-based interactive visualizer
├── styles.css       ← Styling (dark theme, glassmorphism)
├── script.js        ← JavaScript backtracking engine + animations
├── nqueens.cpp      ← C++ backtracking solver (terminal-based)
└── README.md        ← This file
```

---

## 🌐 Web Visualizer (`index.html`)

Open `index.html` in any browser. Features:

| Tab | Description |
|-----|-------------|
| ⚡ **Visualizer** | Animated step-by-step board solving with pause/step controls |
| ♟ **All Solutions** | Browse every valid solution for N = 4–8 |
| 📖 **Learn** | Explanation, algorithm steps, C++ code snippet, N=4 walkthrough |
| 📊 **Complexity** | Time/space complexity table, chart, and optimisation techniques |

---

## 💻 C++ Solver (`nqueens.cpp`)

### Compile & Run

```bash
# Compile
g++ -O2 -std=c++17 nqueens.cpp -o nqueens

# Run
./nqueens          # Linux / macOS
nqueens.exe        # Windows
```

### Menu Options

```
1. Solve for N  — prints ALL solutions with Q/. board display
2. Count only   — counts solutions without printing (faster)
3. Complexity table — shows solution counts for N = 1..12
4. Step-by-step trace — interactive N=4 walkthrough
5. Optimised solver — O(1) safety checks using boolean arrays
0. Exit
```

---

## 🧠 Algorithm

```cpp
bool isSafe(board, row, col, n)   // O(N) — checks col & diagonals
void solveNQueens(board, row, n)  // Recursive backtracking
    if row == n → record solution
    for col in 0..n-1:
        if isSafe → place queen → recurse → backtrack
```

### Complexity

| Metric | Value |
|--------|-------|
| Time (worst case) | **O(N!)** |
| Space (board) | **O(N²)** |
| Space (stack depth) | **O(N)** |
| Optimised space | **O(N)** with boolean arrays |

### Known Solution Counts

| N | Solutions |
|---|-----------|
| 1 | 1 |
| 4 | 2 |
| 5 | 10 |
| 6 | 4 |
| 7 | 40 |
| 8 | **92** |
| 10 | 724 |
| 12 | 14,200 |

---

## 🛠 Tech Stack

- **C++17** — core solver with STL vectors
- **HTML5 / CSS3 / Vanilla JS** — web visualizer
- **Google Fonts** — Inter + JetBrains Mono

---

*DAA Project | Backtracking Algorithm | N-Queens Problem*
