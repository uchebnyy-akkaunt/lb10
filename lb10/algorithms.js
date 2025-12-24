
/**
 * Алгоритм Дейкстра
 */
export function dijkstra(graph, start) {
    const n = graph.length;
    const distances = new Array(n).fill(Infinity);
    const visited = new Array(n).fill(false);

    distances[start] = 0;

    for (let i = 0; i < n - 1; i++) {
        // вершина с минимальным расстоянием
        let minDist = Infinity;
        let u = -1;

        for (let v = 0; v < n; v++) {
            if (!visited[v] && distances[v] < minDist) {
                minDist = distances[v];
                u = v;
            }
        }

        if (u === -1) break;
        visited[u] = true;

        // обновление расстояние для соседей
        for (let v = 0; v < n; v++) {
            if (!visited[v] && graph[u][v] > 0) {
                const newDist = distances[u] + graph[u][v];
                if (newDist < distances[v]) {
                    distances[v] = newDist;
                }
            }
        }
    }

    return distances.map(d => d === Infinity ? '∞' : d);
}

export function isConnected(graph) {
    const n = graph.length;
    if (n === 0) return true;

    const visited = new Array(n).fill(false);
    const stack = [0];
    visited[0] = true;
    /* проверка связности графов */
    while (stack.length > 0) {
        const v = stack.pop();

        for (let i = 0; i < n; i++) {
            if (graph[v][i] > 0 && !visited[i]) {
                visited[i] = true;
                stack.push(i);
            }
        }
    }

    return visited.every(v => v);
}


export function findConnectedComponents(graph) {
    const n = graph.length;
    const visited = new Array(n).fill(false);
    const components = [];

    for (let v = 0; v < n; v++) {
        if (!visited[v]) {
            const component = [];
            const stack = [v];
            visited[v] = true;

            while (stack.length > 0) {
                const current = stack.pop();
                component.push(current);

                for (let i = 0; i < n; i++) {
                    if (graph[current][i] > 0 && !visited[i]) {
                        visited[i] = true;
                        stack.push(i);
                    }
                }
            }

            components.push(component);
        }
    }

    return components;
}

 /* сортировка для ориентированных графов */
export function topologicalSort(graph) {
    const n = graph.length;
    const inDegree = new Array(n).fill(0);
    const result = [];
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (graph[i][j] > 0) {
                inDegree[j]++;
            }
        }
    }
    /* полустепень захода, нулевой заход и уменьшение на полустепень */
    const queue = [];
    for (let i = 0; i < n; i++) {
        if (inDegree[i] === 0) {
            queue.push(i);
        }
    }
    let visitedCount = 0;
    while (queue.length > 0) {
        const v = queue.shift();
        result.push(v);
        visitedCount++;
        for (let i = 0; i < n; i++) {
            if (graph[v][i] > 0) {
                inDegree[i]--;
                if (inDegree[i] === 0) {
                    queue.push(i);
                }
            }
        }
    }

    return visitedCount === n ? result : null;
}