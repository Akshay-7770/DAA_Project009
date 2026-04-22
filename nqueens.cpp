/*
 * ============================================================
 *  N-Queens Problem Solver — Backtracking Algorithm
 *  Design and Analysis of Algorithms (DAA) Project
 * ============================================================
 *
 *  Problem:
 *    Place N chess queens on an N×N board so that no two
 *    queens attack each other (same row, column, or diagonal).
 *
 *  Approach: Backtracking (Depth-First Search)
 *
 *  Time  Complexity : O(N!)  — worst case
 *  Space Complexity : O(N²)  — board storage + O(N) stack depth
 *
 *  Author  : Akshay-7770
 *  GitHub  : https://github.com/Akshay-7770/DAA_Project009
 * ============================================================
 */

#include <iostream>
#include <vector>
#include <string>
#include <chrono>
#include <iomanip>

using namespace std;
using namespace chrono;

// ─────────────────────────────────────────────
//  Global counters (for complexity analysis)
// ─────────────────────────────────────────────
int solutionCount  = 0;
int recursiveCalls = 0;
int backtracks     = 0;

// ─────────────────────────────────────────────
//  Print the board in Q / . notation
// ─────────────────────────────────────────────
void printBoard(const vector<vector<int>>& board, int n, int solNum) {
    cout << "\n  ── Solution #" << solNum << " ──\n";
    for (int i = 0; i < n; i++) {
        cout << "  ";
        for (int j = 0; j < n; j++) {
            cout << (board[i][j] ? " Q " : " . ");
        }
        cout << "\n";
    }
}

// ─────────────────────────────────────────────
//  isSafe : Check if placing a queen at
//           (row, col) is conflict-free
// ─────────────────────────────────────────────
bool isSafe(const vector<vector<int>>& board, int row, int col, int n) {
    // 1. Check the same column (rows above current)
    for (int i = 0; i < row; i++)
        if (board[i][col])
            return false;

    // 2. Check upper-left diagonal
    for (int i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--)
        if (board[i][j])
            return false;

    // 3. Check upper-right diagonal
    for (int i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++)
        if (board[i][j])
            return false;

    return true;   // Position is safe
}

// ─────────────────────────────────────────────
//  solveNQueens : Core recursive backtracking
//                function — places one queen
//                per row and recurses
// ─────────────────────────────────────────────
void solveNQueens(vector<vector<int>>& board, int row, int n,
                  bool printAll = true) {
    recursiveCalls++;

    // Base case: all N rows filled → valid solution found
    if (row == n) {
        solutionCount++;
        if (printAll)
            printBoard(board, n, solutionCount);
        return;
    }

    // Try placing a queen in each column of this row
    for (int col = 0; col < n; col++) {
        if (isSafe(board, row, col, n)) {
            board[row][col] = 1;                   // Place queen
            solveNQueens(board, row + 1, n, printAll); // Recurse
            board[row][col] = 0;                   // Backtrack
            backtracks++;
        }
    }
}

// ─────────────────────────────────────────────
//  Optimised variant using O(N) boolean arrays
//  for O(1) safety checks (no inner loops)
// ─────────────────────────────────────────────
int optimisedCount = 0;

void solveOptimised(int row, int n,
                    vector<bool>& cols,
                    vector<bool>& diag1,   // row - col + (n-1)
                    vector<bool>& diag2,   // row + col
                    vector<int>&  placement) {
    if (row == n) {
        optimisedCount++;
        return;
    }
    for (int col = 0; col < n; col++) {
        int d1 = row - col + (n - 1);
        int d2 = row + col;
        if (!cols[col] && !diag1[d1] && !diag2[d2]) {
            cols[col] = diag1[d1] = diag2[d2] = true;
            placement[row] = col;
            solveOptimised(row + 1, n, cols, diag1, diag2, placement);
            cols[col] = diag1[d1] = diag2[d2] = false;
        }
    }
}

// ─────────────────────────────────────────────
//  printComplexityTable : show N → solutions
//                         mapping for N = 1..12
// ─────────────────────────────────────────────
void printComplexityTable() {
    // Precomputed solution counts
    const int knownSolutions[] = {
        1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2680, 14200
    };

    cout << "\n  ┌─────┬────────────┬───────────────┐\n";
    cout << "  │  N  │  Solutions │  Complexity   │\n";
    cout << "  ├─────┼────────────┼───────────────┤\n";
    for (int n = 1; n <= 12; n++) {
        cout << "  │ " << setw(3) << n
             << " │ " << setw(10) << knownSolutions[n - 1]
             << " │  O(N!)        │\n";
    }
    cout << "  └─────┴────────────┴───────────────┘\n";
}

// ─────────────────────────────────────────────
//  showStepByStep : interactive N=4 walkthrough
// ─────────────────────────────────────────────
void showStepByStep() {
    int n = 4;
    cout << "\n══════════════════════════════════════\n";
    cout << "  Step-by-Step Trace  (N = 4)\n";
    cout << "══════════════════════════════════════\n";

    struct Step { string desc; vector<pair<int,int>> queens; };
    vector<Step> steps = {
        {"Start: empty 4×4 board.", {}},
        {"Row 0: Try col 0 → Place Queen.", {{0,0}}},
        {"Row 1: col 0 unsafe, col 1 unsafe, col 2 → Place Queen.", {{0,0},{1,2}}},
        {"Row 2: All columns unsafe → Backtrack!", {{0,0}}},
        {"Row 1: Try col 3 → Place Queen.", {{0,0},{1,3}}},
        {"Row 2: col 0 unsafe, col 1 → Place Queen.", {{0,0},{1,3},{2,1}}},
        {"Row 3: col 0 unsafe, col 1 unsafe, col 2 unsafe, col 3 unsafe → Backtrack!", {{0,0},{1,3}}},
        {"Backtrack further: Row 0 → col 1.", {{0,1}}},
        {"Row 1: col 3 → Place Queen.", {{0,1},{1,3}}},
        {"Row 2: col 0 → Place Queen.", {{0,1},{1,3},{2,0}}},
        {"Row 3: col 2 → SOLUTION FOUND! ✅", {{0,1},{1,3},{2,0},{3,2}}},
    };

    for (int s = 0; s < (int)steps.size(); s++) {
        cout << "\nStep " << s + 1 << ": " << steps[s].desc << "\n";
        // Print mini board
        for (int r = 0; r < n; r++) {
            cout << "  ";
            for (int c = 0; c < n; c++) {
                bool hasQueen = false;
                for (auto& q : steps[s].queens)
                    if (q.first == r && q.second == c) hasQueen = true;
                cout << (hasQueen ? " Q " : " . ");
            }
            cout << "\n";
        }
        cout << "(Press Enter to continue...)\n";
        cin.get();
    }
}

// ─────────────────────────────────────────────
//  main : interactive menu
// ─────────────────────────────────────────────
int main() {
    cout << "\n╔══════════════════════════════════════════╗\n";
    cout << "║        N-Queens Backtracking Solver       ║\n";
    cout << "║   DAA Project | Akshay-7770 (GitHub)     ║\n";
    cout << "╚══════════════════════════════════════════╝\n";

    int choice;
    do {
        cout << "\n  ┌─────────────────────────────┐\n";
        cout << "  │          MENU               │\n";
        cout << "  ├─────────────────────────────┤\n";
        cout << "  │ 1. Solve for N (all solns)  │\n";
        cout << "  │ 2. Count solutions only     │\n";
        cout << "  │ 3. Complexity table (N=1-12)│\n";
        cout << "  │ 4. Step-by-step (N=4 trace) │\n";
        cout << "  │ 5. Optimised solver (count) │\n";
        cout << "  │ 0. Exit                     │\n";
        cout << "  └─────────────────────────────┘\n";
        cout << "  Enter choice: ";
        cin >> choice;

        if (choice == 1) {
            int n;
            cout << "  Enter N (1-12): ";
            cin >> n;
            if (n < 1 || n > 12) { cout << "  Invalid N.\n"; continue; }

            solutionCount = recursiveCalls = backtracks = 0;
            vector<vector<int>> board(n, vector<int>(n, 0));

            auto t1 = high_resolution_clock::now();
            solveNQueens(board, 0, n, true);
            auto t2 = high_resolution_clock::now();
            double ms = duration<double, milli>(t2 - t1).count();

            cout << "\n  ─────────────────────────────\n";
            cout << "  Total solutions  : " << solutionCount  << "\n";
            cout << "  Recursive calls  : " << recursiveCalls << "\n";
            cout << "  Backtracks       : " << backtracks     << "\n";
            cout << fixed << setprecision(3);
            cout << "  Time taken       : " << ms << " ms\n";

        } else if (choice == 2) {
            int n;
            cout << "  Enter N (1-15): ";
            cin >> n;
            if (n < 1 || n > 15) { cout << "  Invalid N.\n"; continue; }

            solutionCount = recursiveCalls = backtracks = 0;
            vector<vector<int>> board(n, vector<int>(n, 0));

            auto t1 = high_resolution_clock::now();
            solveNQueens(board, 0, n, false);   // no printing
            auto t2 = high_resolution_clock::now();
            double ms = duration<double, milli>(t2 - t1).count();

            cout << "\n  N = " << n << "  →  " << solutionCount << " solution(s)\n";
            cout << "  Recursive calls : " << recursiveCalls << "\n";
            cout << "  Backtracks      : " << backtracks     << "\n";
            cout << fixed << setprecision(3);
            cout << "  Time taken      : " << ms << " ms\n";

        } else if (choice == 3) {
            printComplexityTable();

        } else if (choice == 4) {
            showStepByStep();

        } else if (choice == 5) {
            int n;
            cout << "  Enter N (1-15): ";
            cin >> n;
            if (n < 1 || n > 15) { cout << "  Invalid N.\n"; continue; }

            optimisedCount = 0;
            vector<bool> cols(n, false), diag1(2*n-1, false), diag2(2*n-1, false);
            vector<int> placement(n, -1);

            auto t1 = high_resolution_clock::now();
            solveOptimised(0, n, cols, diag1, diag2, placement);
            auto t2 = high_resolution_clock::now();
            double ms = duration<double, milli>(t2 - t1).count();

            cout << "\n  [Optimised O(1) checks]\n";
            cout << "  N = " << n << "  →  " << optimisedCount << " solution(s)\n";
            cout << fixed << setprecision(3);
            cout << "  Time taken : " << ms << " ms\n";
        }

    } while (choice != 0);

    cout << "\n  Goodbye! See the visualizer at:\n";
    cout << "  https://github.com/Akshay-7770/DAA_Project009\n\n";
    return 0;
}
