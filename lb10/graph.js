
export class Graph {
    constructor() {
        this.matrix = [];
        this.adjList = [];
        this.vertexCount = 0;
        this.edgeCount = 0;
        this.isDirected = false;
        this.isWeighted = true;
    }

    genAdjMatrix(vCount, probability = 0.4, isOriented = false, isWeighted = true) {
        this.matrix = Array(vCount).fill().map(() => Array(vCount).fill(0));
        this.adjList = Array(vCount).fill().map(() => []);
        this.vertexCount = vCount;
        this.edgeCount = 0;
        this.isDirected = isOriented;
        this.isWeighted = isWeighted;

        for (let i = 0; i < vCount; i++) {
            for (let j = (isOriented ? 0 : i + 1); j < vCount; j++) {
                if (i === j) continue;

                if (Math.random() < probability) {
                    const weight = isWeighted ? Math.floor(Math.random() * 5) + 1 : 1;

                    this.matrix[i][j] = weight;
                    if (!isOriented) {
                        this.matrix[j][i] = weight;
                    }

                    this.edgeCount++;
                }
            }
        }

        this._genAdjList();
        return this;
    }


    _genAdjList() {
        this.adjList = Array(this.vertexCount).fill().map(() => []);

        for (let i = 0; i < this.vertexCount; i++) {
            for (let j = 0; j < this.vertexCount; j++) {
                if (this.matrix[i][j] > 0) {
                    this.adjList[i].push({
                        vertex: j,
                        weight: this.matrix[i][j]
                    });
                }
            }
        }
    }


    DFS(start) {
        const INF = Number.MAX_SAFE_INTEGER;
        const dist = Array(this.vertexCount).fill(INF);
        const stack = [start];
        dist[start] = 0;

        while (stack.length > 0) {
            const v = stack.pop();

            for (let i = 0; i < this.vertexCount; i++) {
                if (this.matrix[v][i] > 0) {
                    const newDist = dist[v] + this.matrix[v][i];
                    if (newDist < dist[i]) {
                        dist[i] = newDist;
                        stack.push(i);
                    }
                }
            }
        }

        return dist.map(d => d === INF ? '∞' : d);
    }


    BFS(start) {
        const INF = Number.MAX_SAFE_INTEGER;
        const dist = Array(this.vertexCount).fill(INF);
        const queue = [start]; // JavaScript array как очередь
        dist[start] = 0;

        while (queue.length > 0) {
            const v = queue.shift(); // удаление из начала очереди

            for (let i = 0; i < this.vertexCount; i++) {
                if (this.matrix[v][i] > 0) {
                    const newDist = dist[v] + this.matrix[v][i];
                    if (newDist < dist[i]) {
                        dist[i] = newDist;
                        queue.push(i); // добавление в конец очереди
                    }
                }
            }
        }

        return dist.map(d => d === INF ? '∞' : d);
    }

    DFS_adj(start) {
        const INF = Number.MAX_SAFE_INTEGER;
        const dist = Array(this.vertexCount).fill(INF);
        const stack = [start];
        dist[start] = 0;

        while (stack.length > 0) {
            const v = stack.pop();

            for (const neighbor of this.adjList[v]) {
                const newDist = dist[v] + neighbor.weight;
                if (newDist < dist[neighbor.vertex]) {
                    dist[neighbor.vertex] = newDist;
                    stack.push(neighbor.vertex);
                }
            }
        }

        return dist.map(d => d === INF ? '∞' : d);
    }


    BFS_adj(start) {
        const INF = Number.MAX_SAFE_INTEGER;
        const dist = Array(this.vertexCount).fill(INF);
        const queue = [start];
        dist[start] = 0;

        while (queue.length > 0) {
            const v = queue.shift();

            for (const neighbor of this.adjList[v]) {
                const newDist = dist[v] + neighbor.weight;
                if (newDist < dist[neighbor.vertex]) {
                    dist[neighbor.vertex] = newDist;
                    queue.push(neighbor.vertex);
                }
            }
        }

        return dist.map(d => d === INF ? '∞' : d);
    }


    getDistancesFrom(start) {
        const INF = 9999;
        const dist = Array(this.vertexCount).fill(INF);
        const queue = [start];
        dist[start] = 0;

        while (queue.length > 0) {
            const v = queue.shift();

            for (const neighbor of this.adjList[v]) {
                if (dist[neighbor.vertex] === INF) {
                    dist[neighbor.vertex] = dist[v] + 1; // без учета веса для задания 2
                    queue.push(neighbor.vertex);
                }
            }
        }

        return dist;
    }

    getEccentricity(v) {
        const distances = this.getDistancesFrom(v);
        let maxDist = 0;

        for (const d of distances) {
            if (d !== 9999 && d > maxDist) {
                maxDist = d;
            }
        }

        return maxDist;
    }


    calcRadiusAndDiameter() {
        const eccentricities = [];
        let radius = Infinity;
        let diameter = 0;

        // Вычисляем эксцентриситеты для всех вершин
        for (let v = 0; v < this.vertexCount; v++) {
            const ecc = this.getEccentricity(v);
            eccentricities.push(ecc);

            if (ecc < radius) radius = ecc;
            if (ecc > diameter) diameter = ecc;
        }

        // Находим центральные и периферийные вершины
        const centralVertices = [];
        const peripheralVertices = [];

        for (let v = 0; v < this.vertexCount; v++) {
            if (eccentricities[v] === radius) {
                centralVertices.push(v);
            }
            if (eccentricities[v] === diameter) {
                peripheralVertices.push(v);
            }
        }

        return {
            radius,
            diameter,
            centralVertices,
            peripheralVertices,
            eccentricities
        };
    }

    getGraphInfo() {
        return {
            vertexCount: this.vertexCount,
            edgeCount: this.edgeCount,
            isDirected: this.isDirected,
            isWeighted: this.isWeighted,
            matrix: this.matrix,
            adjList: this.adjList
        };
    }
}