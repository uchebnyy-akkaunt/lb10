
export class GraphVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.vertices = [];
        this.edges = [];
        this.selectedVertex = null;
        this.highlightedPath = [];

        // Настройка canvas
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    }


    drawGraph(matrix, adjList, highlightVertices = []) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const n = matrix.length;
        if (n === 0) return;

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(centerX, centerY) * 0.7;

        this.vertices = [];
        for (let i = 0; i < n; i++) {
            const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            this.vertices.push({ x, y, index: i });
        }
        this.edges = [];
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (matrix[i][j] > 0) {
                    const from = this.vertices[i];
                    const to = this.vertices[j];
                    const edgeExists = this.edges.some(e =>
                        (e.from.index === i && e.to.index === j) ||
                        (!matrix[0][1] !== matrix[1][0] && e.from.index === j && e.to.index === i)
                    );

                    if (!edgeExists) {
                        this.edges.push({ from, to, weight: matrix[i][j] });
                        this.drawEdge(from, to, matrix[i][j], matrix[i][j] !== matrix[j][i]);
                    }
                }
            }
        }
        for (let i = 0; i < n; i++) {
            const vertex = this.vertices[i];
            const isHighlighted = highlightVertices.includes(i);
            this.drawVertex(vertex.x, vertex.y, i, isHighlighted);
        }

        if (this.highlightedPath.length > 1) {
            this.drawPath(this.highlightedPath);
        }
    }
    drawVertex(x, y, index, highlighted = false) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 20, 0, Math.PI * 2);

        const gradient = this.ctx.createRadialGradient(x, y, 5, x, y, 20);

        if (highlighted) {
            gradient.addColorStop(0, '#ff9800');
            gradient.addColorStop(1, '#f57c00');
        } else if (this.selectedVertex === index) {
            gradient.addColorStop(0, '#64b5f6');
            gradient.addColorStop(1, '#1976d2');
        } else {
            gradient.addColorStop(0, '#4fc3f7');
            gradient.addColorStop(1, '#0288d1');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.ctx.strokeStyle = highlighted ? '#ff9800' : '#1565c0';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(index, x, y);
    }

    drawEdge(from, to, weight, isDirected = false) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const angle = Math.atan2(dy, dx);
        const len = Math.sqrt(dx * dx + dy * dy);

        const startX = from.x + 20 * Math.cos(angle);
        const startY = from.y + 20 * Math.sin(angle);
        const endX = to.x - 20 * Math.cos(angle);
        const endY = to.y - 20 * Math.sin(angle);

        const weightColors = {
            1: '#81c784',
            2: '#4fc3f7',
            3: '#ffb74d',
            4: '#ff8a65',
            5: '#f06292'
        };

        this.ctx.strokeStyle = weightColors[weight] || '#90a4ae';
        this.ctx.lineWidth = weight;

        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();

        if (isDirected) {
            this.ctx.fillStyle = this.ctx.strokeStyle;

            const arrowLength = 10;
            const arrowAngle = Math.PI / 6;

            this.ctx.beginPath();
            this.ctx.moveTo(endX, endY);
            this.ctx.lineTo(
                endX - arrowLength * Math.cos(angle - arrowAngle),
                endY - arrowLength * Math.sin(angle - arrowAngle)
            );
            this.ctx.lineTo(
                endX - arrowLength * Math.cos(angle + arrowAngle),
                endY - arrowLength * Math.sin(angle + arrowAngle)
            );
            this.ctx.closePath();
            this.ctx.fill();
        }

        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;

        this.ctx.fillStyle = 'white';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        this.ctx.fillStyle = 'rgba(30, 30, 46, 0.8)';
        this.ctx.fillRect(midX - 15, midY - 10, 30, 20);

        this.ctx.fillStyle = weightColors[weight] || '#ffffff';
        this.ctx.fillText(weight, midX, midY);
    }

    drawPath(path) {
        if (path.length < 2) return;

        this.ctx.strokeStyle = '#ff9800';
        this.ctx.lineWidth = 3;
        this.ctx.setLineDash([5, 5]);

        this.ctx.beginPath();

        const firstVertex = this.vertices[path[0]];
        this.ctx.moveTo(firstVertex.x, firstVertex.y);

        for (let i = 1; i < path.length; i++) {
            const vertex = this.vertices[path[i]];
            this.ctx.lineTo(vertex.x, vertex.y);
        }

        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    highlightPath(path) {
        this.highlightedPath = path;
        this.drawGraph();
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        for (const vertex of this.vertices) {
            const dist = Math.sqrt((x - vertex.x) ** 2 + (y - vertex.y) ** 2);
            if (dist <= 20) {
                this.selectedVertex = vertex.index;
                this.onVertexClick && this.onVertexClick(vertex.index);
                return;
            }
        }

        this.selectedVertex = null;
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        let hoveredVertex = null;

        for (const vertex of this.vertices) {
            const dist = Math.sqrt((x - vertex.x) ** 2 + (y - vertex.y) ** 2);
            if (dist <= 20) {
                hoveredVertex = vertex.index;
                break;
            }
        }

        this.canvas.style.cursor = hoveredVertex !== null ? 'pointer' : 'default';
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.vertices = [];
        this.edges = [];
        this.selectedVertex = null;
        this.highlightedPath = [];
    }
}