import { AlgorithmConfig } from '../types';

export const getAlgorithmConfig = (algorithm: string): AlgorithmConfig => {
  const configs: Record<string, AlgorithmConfig> = {
    'bubble-sort': {
      name: 'Bubble Sort',
      category: 'Sorting',
      description: 'Simple comparison sort that repeatedly swaps adjacent elements if they are in wrong order.',
      complexity: {
        time: 'O(n²) worst/avg, O(n) best',
        space: 'O(1)'
      },
      pseudocode: [
        'for i from 0 to n-2',
        '  swapped = false',
        '  for j from 0 to n-2-i',
        '    if A[j] > A[j+1]',
        '      swap A[j], A[j+1]',
        '      swapped = true',
        '  if not swapped break'
      ],
      features: ['In-place', 'Stable', 'Adaptive'],
      edgeCases: ['Already sorted (best case)', 'Reverse sorted (worst case)', 'Duplicate values']
    },
    'quick-sort': {
      name: 'Quick Sort',
      category: 'Sorting',
      description: 'Divide-and-conquer algorithm using partitioning around a pivot element.',
      complexity: {
        time: 'O(n log n) avg, O(n²) worst',
        space: 'O(log n) avg, O(n) worst'
      },
      pseudocode: [
        'function quicksort(A, low, high)',
        '  if low < high',
        '    p = partition(A, low, high)',
        '    quicksort(A, low, p-1)',
        '    quicksort(A, p+1, high)',
        '',
        'function partition(A, low, high)',
        '  pivot = A[high]',
        '  i = low - 1',
        '  for j from low to high-1',
        '    if A[j] <= pivot',
        '      i = i + 1',
        '      swap A[i], A[j]',
        '  swap A[i+1], A[high]',
        '  return i+1'
      ],
      features: ['In-place', 'Not stable', 'Divide-and-conquer'],
      edgeCases: ['Bad pivot choice', 'Already sorted', 'Many duplicates']
    },
    'merge-sort': {
      name: 'Merge Sort',
      category: 'Sorting',
      description: 'Stable divide-and-conquer sort that splits, sorts subarrays, and merges them.',
      complexity: {
        time: 'O(n log n)',
        space: 'O(n)'
      },
      pseudocode: [
        'function mergesort(A, l, r)',
        '  if l < r',
        '    m = (l + r) / 2',
        '    mergesort(A, l, m)',
        '    mergesort(A, m+1, r)',
        '    merge(A, l, m, r)',
        '',
        'function merge(A, l, m, r)',
        '  create left = A[l..m]',
        '  create right = A[m+1..r]',
        '  i = j = 0; k = l',
        '  while i < left.length and j < right.length',
        '    if left[i] <= right[j]',
        '      A[k++] = left[i++]',
        '    else A[k++] = right[j++]',
        '  copy remaining elements'
      ],
      features: ['Stable', 'Predictable performance', 'External sorting'],
      edgeCases: ['Large arrays (memory usage)', 'Equal elements (stability)']
    },
    'heap-sort': {
      name: 'Heap Sort',
      category: 'Sorting',
      description: 'In-place sort using a binary heap to repeatedly extract maximum elements.',
      complexity: {
        time: 'O(n log n)',
        space: 'O(1)'
      },
      pseudocode: [
        'buildMaxHeap(A)',
        'for i from n-1 down to 1',
        '  swap A[0], A[i]',
        '  heapSize--',
        '  maxHeapify(A, 0)',
        '',
        'function maxHeapify(A, i)',
        '  l = left(i); r = right(i)',
        '  largest = i',
        '  if l < heapSize and A[l] > A[largest]',
        '    largest = l',
        '  if r < heapSize and A[r] > A[largest]',
        '    largest = r',
        '  if largest != i',
        '    swap A[i], A[largest]',
        '    maxHeapify(A, largest)'
      ],
      features: ['In-place', 'Not stable', 'Guaranteed O(n log n)'],
      edgeCases: ['Duplicate values', 'Small arrays']
    },
    'bfs': {
      name: 'Breadth-First Search',
      category: 'Graph Traversal',
      description: 'Level-order traversal for shortest unweighted path exploration.',
      complexity: {
        time: 'O(V + E)',
        space: 'O(V)'
      },
      pseudocode: [
        'queue = [start]',
        'visited[start] = true',
        'while queue not empty',
        '  v = dequeue(queue)',
        '  process(v)',
        '  for each neighbor u of v',
        '    if not visited[u]',
        '      visited[u] = true',
        '      parent[u] = v',
        '      enqueue(u)'
      ],
      features: ['Shortest path in unweighted graphs', 'Level-order traversal'],
      edgeCases: ['Disconnected graphs', 'Large branching factor']
    },
    'dfs': {
      name: 'Depth-First Search',
      category: 'Graph Traversal',
      description: 'Explores as far as possible along each branch before backtracking.',
      complexity: {
        time: 'O(V + E)',
        space: 'O(V)'
      },
      pseudocode: [
        'function DFS(v)',
        '  visited[v] = true',
        '  discoveryTime[v] = time++',
        '  for each neighbor u of v',
        '    if not visited[u]',
        '      parent[u] = v',
        '      DFS(u)',
        '  finishTime[v] = time++'
      ],
      features: ['Memory efficient', 'Detects cycles', 'Topological sorting'],
      edgeCases: ['Deep recursion', 'Directed vs undirected']
    },
    'dijkstra': {
      name: 'Dijkstra\'s Algorithm',
      category: 'Shortest Path',
      description: 'Finds shortest paths from source to all vertices in weighted graphs with non-negative weights.',
      complexity: {
        time: 'O((V + E) log V)',
        space: 'O(V)'
      },
      pseudocode: [
        'dist[] = INF; dist[source] = 0',
        'PQ.push((0, source))',
        'while PQ not empty',
        '  d, v = PQ.pop()',
        '  if d > dist[v] continue',
        '  for (u, w) in neighbors(v)',
        '    if dist[u] > dist[v] + w',
        '      dist[u] = dist[v] + w',
        '      parent[u] = v',
        '      PQ.push((dist[u], u))'
      ],
      features: ['Single-source shortest path', 'Non-negative weights only'],
      edgeCases: ['Negative weights (invalid)', 'Disconnected nodes']
    },
    'a-star': {
      name: 'A* Search',
      category: 'Pathfinding',
      description: 'Heuristic-guided shortest path algorithm using f = g + h cost function.',
      complexity: {
        time: 'O(b^d)',
        space: 'O(b^d)'
      },
      pseudocode: [
        'openSet = [start]',
        'g[start] = 0',
        'f[start] = h(start)',
        'while openSet not empty',
        '  current = node with lowest f',
        '  if current == goal return path',
        '  for neighbor in neighbors(current)',
        '    tentative_g = g[current] + cost',
        '    if tentative_g < g[neighbor]',
        '      parent[neighbor] = current',
        '      g[neighbor] = tentative_g',
        '      f[neighbor] = g + h(neighbor)',
        '      add neighbor to openSet'
      ],
      features: ['Optimal with admissible heuristic', 'Grid pathfinding'],
      edgeCases: ['Non-admissible heuristic', 'Large open areas']
    },
    'mst-prims': {
      name: 'Prim\'s Algorithm',
      category: 'Minimum Spanning Tree',
      description: 'Build MST by growing tree from arbitrary start vertex.',
      complexity: {
        time: 'O(E log V)',
        space: 'O(V)'
      },
      pseudocode: [
        'start from arbitrary node s',
        'for each v: key[v] = INF',
        'key[s] = 0',
        'PQ.push((0, s))',
        'while PQ not empty',
        '  w, u = pop(PQ)',
        '  if visited[u] continue',
        '  visited[u] = true',
        '  for (v, weight) in neighbors(u)',
        '    if !visited[v] and weight < key[v]',
        '      key[v] = weight',
        '      parent[v] = u',
        '      push(PQ, (key[v], v))'
      ],
      features: ['Grows single tree', 'Good for dense graphs'],
      edgeCases: ['Disconnected graph', 'Equal weight edges']
    },
    'mst-kruskals': {
      name: 'Kruskal\'s Algorithm',
      category: 'Minimum Spanning Tree',
      description: 'Build MST by sorting edges and using Union-Find to avoid cycles.',
      complexity: {
        time: 'O(E log E)',
        space: 'O(V)'
      },
      pseudocode: [
        'sort edges by weight ascending',
        'DSU.init(V)',
        'MST = []',
        'for edge (u, v, w) in sorted edges',
        '  if DSU.find(u) != DSU.find(v)',
        '    DSU.union(u, v)',
        '    MST.append(edge)',
        '    if MST.size == V-1 break'
      ],
      features: ['Edge-based approach', 'Uses Union-Find'],
      edgeCases: ['Disconnected graph', 'Multiple MSTs possible']
    },
    'union-find': {
      name: 'Union-Find (Disjoint Set)',
      category: 'Data Structure',
      description: 'Maintain disjoint sets with efficient union and find operations.',
      complexity: {
        time: 'O(α(n)) amortized',
        space: 'O(n)'
      },
      pseudocode: [
        'function makeSet(v)',
        '  parent[v] = v',
        '  rank[v] = 0',
        '',
        'function find(v)',
        '  if parent[v] != v',
        '    parent[v] = find(parent[v])',
        '  return parent[v]',
        '',
        'function union(a, b)',
        '  a = find(a); b = find(b)',
        '  if a != b',
        '    if rank[a] < rank[b] swap(a,b)',
        '    parent[b] = a',
        '    if rank[a] == rank[b] rank[a]++'
      ],
      features: ['Path compression', 'Union by rank', 'Nearly constant time'],
      edgeCases: ['Repeated unions', 'Deep trees without optimization']
    },
    'bellman-ford': {
      name: 'Bellman-Ford Algorithm',
      category: 'Shortest Path',
      description: 'Single-source shortest path with negative edge weights and cycle detection.',
      complexity: {
        time: 'O(V × E)',
        space: 'O(V)'
      },
      pseudocode: [
        'dist[] = INF; dist[source] = 0',
        'for i = 1 to V-1',
        '  for each edge (u,v,w)',
        '    if dist[u] + w < dist[v]',
        '      dist[v] = dist[u] + w',
        '      parent[v] = u',
        '',
        'for each edge (u,v,w)',
        '  if dist[u] + w < dist[v]',
        '    return "negative cycle exists"'
      ],
      features: ['Handles negative weights', 'Detects negative cycles'],
      edgeCases: ['Negative cycles', 'Large graphs (slow)']
    },
    'floyd-warshall': {
      name: 'Floyd-Warshall Algorithm',
      category: 'Shortest Path',
      description: 'All-pairs shortest paths using dynamic programming.',
      complexity: {
        time: 'O(V³)',
        space: 'O(V²)'
      },
      pseudocode: [
        'for i in 1..V',
        '  for j in 1..V',
        '    if i == j: dist[i][j] = 0',
        '    else if edge(i,j): dist[i][j] = weight',
        '    else: dist[i][j] = INF',
        '',
        'for k in 1..V',
        '  for i in 1..V',
        '    for j in 1..V',
        '      if dist[i][k] + dist[k][j] < dist[i][j]',
        '        dist[i][j] = dist[i][k] + dist[k][j]'
      ],
      features: ['All-pairs shortest paths', 'Handles negative weights'],
      edgeCases: ['Negative cycles', 'Large graphs (memory intensive)']
    },
    'topological-sort': {
      name: 'Topological Sort',
      category: 'Graph Algorithm',
      description: 'Linear ordering of vertices in directed acyclic graph (DAG).',
      complexity: {
        time: 'O(V + E)',
        space: 'O(V)'
      },
      pseudocode: [
        'inDegree[v] = incoming edges count',
        'queue = all v with inDegree 0',
        'order = []',
        'while queue not empty',
        '  v = dequeue(queue)',
        '  order.append(v)',
        '  for u in neighbors(v)',
        '    inDegree[u]--',
        '    if inDegree[u] == 0',
        '      enqueue(u)',
        'if order.size != V: cycle exists'
      ],
      features: ['DAG ordering', 'Cycle detection', 'Scheduling applications'],
      edgeCases: ['Cycles in graph', 'Multiple valid orderings']
    },
    'bst': {
      name: 'Binary Search Tree',
      category: 'Data Structure',
      description: 'Ordered tree structure for efficient search, insert, and delete operations.',
      complexity: {
        time: 'O(log n) avg, O(n) worst',
        space: 'O(n)'
      },
      pseudocode: [
        'function insert(root, key)',
        '  if root is null return new Node(key)',
        '  if key < root.key',
        '    root.left = insert(root.left, key)',
        '  else root.right = insert(root.right, key)',
        '  return root',
        '',
        'function search(root, key)',
        '  if root is null or root.key == key',
        '    return root',
        '  if key < root.key',
        '    return search(root.left, key)',
        '  return search(root.right, key)'
      ],
      features: ['Ordered structure', 'In-order gives sorted sequence'],
      edgeCases: ['Skewed tree (worst case)', 'Duplicate values']
    },
    'stack': {
      name: 'Stack (LIFO)',
      category: 'Data Structure',
      description: 'Last-In-First-Out data structure with push, pop, and peek operations.',
      complexity: {
        time: 'O(1) per operation',
        space: 'O(n)'
      },
      pseudocode: [
        'function push(item)',
        '  stack[++top] = item',
        '',
        'function pop()',
        '  if top < 0 return underflow',
        '  return stack[top--]',
        '',
        'function peek()',
        '  if top < 0 return empty',
        '  return stack[top]'
      ],
      features: ['LIFO ordering', 'Function call management', 'Expression evaluation'],
      edgeCases: ['Stack overflow', 'Stack underflow']
    },
    'queue': {
      name: 'Queue (FIFO)',
      category: 'Data Structure',
      description: 'First-In-First-Out data structure with enqueue and dequeue operations.',
      complexity: {
        time: 'O(1) per operation',
        space: 'O(n)'
      },
      pseudocode: [
        'function enqueue(item)',
        '  queue[rear++] = item',
        '  if rear == capacity rear = 0',
        '',
        'function dequeue()',
        '  if front == rear return underflow',
        '  item = queue[front++]',
        '  if front == capacity front = 0',
        '  return item'
      ],
      features: ['FIFO ordering', 'BFS implementation', 'Process scheduling'],
      edgeCases: ['Queue overflow', 'Queue underflow', 'Circular buffer']
    },
    'segment-tree': {
      name: 'Segment Tree',
      category: 'Data Structure',
      description: 'Tree structure for efficient range queries and updates.',
      complexity: {
        time: 'O(log n) query/update, O(n) build',
        space: 'O(4n)'
      },
      pseudocode: [
        'function build(node, l, r)',
        '  if l == r: tree[node] = A[l]',
        '  else:',
        '    mid = (l + r) / 2',
        '    build(2*node, l, mid)',
        '    build(2*node+1, mid+1, r)',
        '    tree[node] = merge(tree[2*node], tree[2*node+1])',
        '',
        'function query(node, l, r, ql, qr)',
        '  if qr < l or ql > r: return neutral',
        '  if ql <= l and r <= qr: return tree[node]',
        '  return merge(query(left), query(right))'
      ],
      features: ['Range queries', 'Point/range updates', 'Lazy propagation'],
      edgeCases: ['Large arrays', 'Range update optimization']
    },
    'graph-coloring': {
      name: 'Graph Coloring',
      category: 'Graph Algorithm',
      description: 'Assign colors to vertices so no adjacent vertices share the same color.',
      complexity: {
        time: 'O(V + E) greedy, exponential optimal',
        space: 'O(V)'
      },
      pseudocode: [
        'colors[v] = UNASSIGNED',
        'for v in vertices in order',
        '  available = set of all colors',
        '  for neighbor u of v',
        '    if colors[u] != UNASSIGNED',
        '      remove colors[u] from available',
        '  colors[v] = smallest color in available'
      ],
      features: ['Greedy heuristics', 'NP-hard optimal', 'Scheduling applications'],
      edgeCases: ['Complete graphs', 'Vertex ordering matters']
    }
  };

  return configs[algorithm] || {
    name: 'Algorithm',
    category: 'General',
    description: 'Algorithm description not available.',
    complexity: { time: 'N/A', space: 'N/A' },
    pseudocode: ['Algorithm implementation coming soon...']
  };
};