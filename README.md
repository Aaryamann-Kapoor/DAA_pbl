# Smart Route Finder & Path Optimization

An interactive Design & Analysis of Algorithms (DAA) visualization comparing **Dijkstra’s Algorithm** and the **Floyd-Warshall Algorithm** across randomized mazes and weighted graphs.

## Features

- **Maze Solver**
  - Generates randomized mazes (`11×11`, `15×15`, `21×21`, `31×31`) using iterative DFS with configurable extra loops (`0–30%`) to create multiple routes.
  - Animates explored cells and the shortest path on an HTML5 Canvas.
  - Compares runtime (`ms`), route length, and work done (cells explored vs. $V^3$ relaxations).
- **Scaling Benchmark**
  - Benchmarks both algorithms across 4 maze sizes (`11×11`, `17×17`, `23×23`, `31×31`) to demonstrate linear/log-linear vs. cubic scaling.
- **Weighted Graph Mode**
  - Generates an 8-node (`A`–`H`) connected undirected graph with random edge weights (`2`–`20`).
  - Finds the shortest route between any selected pair of nodes and displays the full Floyd-Warshall all-pairs distance matrix with path highlighting.

## Algorithms & Complexity

| Algorithm | Paradigm | Time Complexity | Space Complexity | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Dijkstra** (Min-Heap) | Greedy | $O((V + E) \log V)$ | $O(V)$ | Single-source to target shortest path |
| **Floyd-Warshall** | Dynamic Programming | $O(V^3)$ | $O(V^2)$ | All-pairs shortest paths |

## Project Structure

- `index.html` — Main HTML entry point
- `Smart Route Finder & Path Optimization.html` — Named HTML entry point (identical setup)
- `style.css` — Responsive layout, styling, and light/dark theme support
- `script.js` — Maze generator, binary min-heap Dijkstra, Floyd-Warshall, Canvas rendering, and benchmarks

## How to Run

No build tools or dependencies required—simply open `index.html` in any modern web browser.
