
import { Graph } from './graph.js';
import { GraphVisualizer } from './visualization.js';

let currentGraph = null;
let visualizer = null;

// иницилиазоия при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    generateDefaultGraph();
});

function initializeApp() {
    currentGraph = new Graph();
    visualizer = new GraphVisualizer('graphCanvas');
    setupTabs(); // функция без который инциилизатор не работал

    window.generateGraph = function(vertices = 8, probability = 0.4, type = 'undirected', weight = 'weighted') {
        console.log(`Командная строка: generateGraph(${vertices}, ${probability}, '${type}', '${weight}')`);

        // Обновляем UI
        document.getElementById('vertices').value = vertices;
        document.getElementById('probability').value = probability;
        document.getElementById('graphType').value = type;
        document.getElementById('weightType').value = weight;

        // Генерируем граф
        generateAndDisplayGraph();
    };

}

/* ОБРАБОТЧИКИ СОБЫТИЙ */
function setupEventListeners() {
    //  генерация графа
    document.getElementById('generateBtn').addEventListener('click', generateAndDisplayGraph);

    // анализ
    document.getElementById('analyzeBtn').addEventListener('click', analyzeGraph);

    // очистки
    document.getElementById('clearBtn').addEventListener('click', clearAll);

    // изменение стартовой вершины
    document.getElementById('startVertex').addEventListener('change', updateStartVertex);

    // обработчик клика по вершине на самом графике
    visualizer.onVertexClick = (vertexIndex) => {
        document.getElementById('startVertex').value = vertexIndex;
        analyzeGraph();
    };
}

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Удаляем активный класс у всех кнопок и контента
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            button.classList.add('active');
            const tabId = button.getAttribute('data-tab');
            document.getElementById(`${tabId}Content`).classList.add('active');
        });
    });
}

function generateDefaultGraph() {
    setTimeout(() => {
        generateAndDisplayGraph();
    }, 500);
}

function generateAndDisplayGraph() {
    try {
        const vertices = parseInt(document.getElementById('vertices').value);
        const probability = parseFloat(document.getElementById('probability').value);
        const isDirected = document.getElementById('graphType').value === 'directed';
        const isWeighted = document.getElementById('weightType').value === 'weighted';

        // проверка входных данных
        if (vertices < 3 || vertices > 30) {
            alert('Количество вершин должно быть от 3 до 30');
            return;
        }

        if (probability < 0.1 || probability > 1.0) {
            alert('Вероятность должна быть от 0.1 до 1.0');
            return;
        }

        currentGraph.genAdjMatrix(vertices, probability, isDirected, isWeighted);
        displayGraphInfo();
        displayAdjacencyMatrix();
        displayAdjacencyList();

        visualizer.drawGraph(currentGraph.matrix, currentGraph.adjList);
        analyzeGraph();

        console.log(`✅ Граф сгенерирован: ${vertices} вершин, ${currentGraph.edgeCount} рёбер`);
    } catch (error) {
        console.error('Ошибка при генерации графа:', error);
        alert('Произошла ошибка при генерации графа');
    }
}

function displayGraphInfo() {
    const info = currentGraph.getGraphInfo();

    document.getElementById('vertexCount').textContent = info.vertexCount;
    document.getElementById('edgeCount').textContent = info.edgeCount;

    const typeText = info.isDirected ? 'ориентированный' : 'неориентированный';
    const weightText = info.isWeighted ? 'взвешенный' : 'невзвешенный';
    document.getElementById('graphTypeText').textContent = `${typeText} ${weightText}`;
}

function displayAdjacencyMatrix() {
    const matrix = currentGraph.matrix;
    const container = document.getElementById('matrixContainer');

    if (matrix.length === 0) {
        container.innerHTML = '<p class="placeholder">Матрица пуста</p>';
        return;
    }

    let html = '<table class="matrix-table">';

    html += '<thead><tr><th></th>';
    for (let j = 0; j < matrix.length; j++) {
        html += `<th>${j}</th>`;
    }
    html += '</tr></thead><tbody>';

    // данные о матрице
    for (let i = 0; i < matrix.length; i++) {
        html += `<tr><td class="vertex-label">${i}</td>`;

        for (let j = 0; j < matrix[i].length; j++) {
            const weight = matrix[i][j];
            const weightClass = weight === 0 ? 'weight-0' : `weight-${Math.min(weight, 5)}`;

            html += `<td class="${weightClass}">${weight}</td>`;
        }

        html += '</tr>';
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

function displayAdjacencyList() {
    const adjList = currentGraph.adjList;
    const container = document.getElementById('adjListContainer');

    if (adjList.length === 0) {
        container.innerHTML = '<p class="placeholder">Список смежности пуст</p>';
        return;
    }

    let html = '';

    for (let i = 0; i < adjList.length; i++) {
        html += `<div class="adj-list-item">
            <div class="adj-vertex">Вершина ${i}:</div>
            <div class="adj-neighbors">`;

        if (adjList[i].length === 0) {
            html += '<span class="neighbor">нет соседей</span>';
        } else {
            adjList[i].forEach(neighbor => {
                html += `<div class="neighbor">
                    <span class="neighbor-vertex">→ ${neighbor.vertex}</span>
                    <span class="neighbor-weight">(вес: ${neighbor.weight})</span>
                </div>`;
            });
        }

        html += '</div></div>';
    }

    container.innerHTML = html;
}

/**
 * Задания 1.2, 1.3*, 2
 */
function analyzeGraph() {
    if (!currentGraph || currentGraph.vertexCount === 0) {
        alert('Сначала сгенерируйте граф');
        return;
    }

    try {
        const startVertex = parseInt(document.getElementById('startVertex').value);

        // условие проверки стартовой вершины
        if (startVertex < 0 || startVertex >= currentGraph.vertexCount) {
            alert(`Стартовая вершина должна быть от 0 до ${currentGraph.vertexCount - 1}`);
            return;
        }

        const dfsMatrix = currentGraph.DFS(startVertex);
        const bfsMatrix = currentGraph.BFS(startVertex);
        const dfsAdj = currentGraph.DFS_adj(startVertex);
        const bfsAdj = currentGraph.BFS_adj(startVertex);

        displayDistanceResults(dfsMatrix, bfsMatrix, dfsAdj, bfsAdj, startVertex);

        const radiusResults = currentGraph.calcRadiusAndDiameter();
        displayRadiusResults(radiusResults);

        displaySearchResults(dfsMatrix, bfsMatrix, startVertex);

        visualizer.drawGraph(currentGraph.matrix, currentGraph.adjList, [startVertex]);

        console.log(`✅ Граф проанализирован, стартовая вершина: ${startVertex}`);
    } catch (error) {
        console.error('Ошибка при анализе графа:', error);
        alert('Произошла ошибка при анализе графа');
    }
}

function displayDistanceResults(dfsMatrix, bfsMatrix, dfsAdj, bfsAdj, startVertex) {
    const container = document.getElementById('algorithmResults');
    let html = '';

    const algorithms = [
        { name: 'DFS (матрица смежности)', distances: dfsMatrix },
        { name: 'BFS (матрица смежности)', distances: bfsMatrix },
        { name: 'DFS (список смежности)', distances: dfsAdj },
        { name: 'BFS (список смежности)', distances: bfsAdj }
    ];

    algorithms.forEach(algo => {
        html += `<div class="algorithm-item">
            <h3>${algo.name}</h3>
            <div class="distances-container">`;

        algo.distances.forEach((dist, vertex) => {
            const isStart = vertex === startVertex;
            const distClass = dist === '∞' ? 'no-connection' : '';
            const distText = isStart ? '0 (старт)' : dist;

            html += `<div class="distance-row">
                <span class="distance-vertex">Вершина ${vertex}:</span>
                <span class="distance-value ${distClass}">${distText}</span>
            </div>`;
        });

        html += '</div></div>';
    });

    container.innerHTML = html;
}

/**
 * Задание 2
 */
function displayRadiusResults(results) {
    const container = document.getElementById('radiusResults');

    let html = `
        <h3>Радиус графа: <span style="color:#4fc3f7">${results.radius}</span></h3>
        <h3>Диаметр графа: <span style="color:#4fc3f7">${results.diameter}</span></h3>
        
        <h3>Центральные вершины (эксцентриситет = радиус):</h3>
        <div class="center-vertices">
    `;

    if (results.centralVertices.length === 0) {
        html += '<span class="vertex-chip">нет центральных вершин</span>';
    } else {
        results.centralVertices.forEach(v => {
            html += `<span class="vertex-chip">${v}</span>`;
        });
    }

    html += `</div>
        <h3>Периферийные вершины (эксцентриситет = диаметр):</h3>
        <div class="peripheral-vertices">`;

    if (results.peripheralVertices.length === 0) {
        html += '<span class="vertex-chip">нет периферийных вершин</span>';
    } else {
        results.peripheralVertices.forEach(v => {
            html += `<span class="vertex-chip">${v}</span>`;
        });
    }

    html += '</div>';
    container.innerHTML = html;
}

function displaySearchResults(dfsMatrix, bfsMatrix, startVertex) {
    const container = document.getElementById('searchResults');

    const dfsReachable = dfsMatrix.filter(d => d !== '∞').length;
    const bfsReachable = bfsMatrix.filter(d => d !== '∞').length;

    let html = `
        <h3>Результаты поиска из вершины ${startVertex}:</h3>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
            <div style="background: rgba(33, 150, 243, 0.1); padding: 15px; border-radius: 8px;">
                <h4 style="color:#2196f3;">Поиск в глубину (DFS)</h4>
                <p>Достижимых вершин: <strong>${dfsReachable}</strong></p>
                <p>Недостижимых вершин: <strong>${dfsMatrix.length - dfsReachable}</strong></p>
            </div>
            
            <div style="background: rgba(76, 175, 80, 0.1); padding: 15px; border-radius: 8px;">
                <h4 style="color:#4caf50;">Поиск в ширину (BFS)</h4>
                <p>Достижимых вершин: <strong>${bfsReachable}</strong></p>
                <p>Недостижимых вершин: <strong>${bfsMatrix.length - bfsReachable}</strong></p>
            </div>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: rgba(255, 152, 0, 0.1); border-radius: 8px;">
            <h4 style="color:#ff9800;">Сравнение алгоритмов</h4>
            <p>Оба алгоритма находят расстояния до всех достижимых вершин.</p>
            <p>DFS использует стек (LIFO), BFS использует очередь (FIFO).</p>
            <p>В данном графе оба алгоритма нашли одинаковое количество достижимых вершин.</p>
        </div>
    `;

    container.innerHTML = html;
}

/**
 * обновление начальной вершины
 */
function updateStartVertex() {
    const startVertex = parseInt(document.getElementById('startVertex').value);
    const maxVertex = currentGraph ? currentGraph.vertexCount - 1 : 0;

    if (startVertex < 0 || startVertex > maxVertex) {
        alert(`Вершина должна быть от 0 до ${maxVertex}`);
        document.getElementById('startVertex').value = 0;
    }
}

/**
 * очищаем все данные
 */
function clearAll() {
    if (confirm('Вы уверены, что хотите очистить все данные?')) {
        currentGraph = new Graph();
        visualizer.clear();

        document.getElementById('matrixContainer').innerHTML =
            '<p class="placeholder">Сгенерируйте граф для отображения матрицы</p>';

        document.getElementById('adjListContainer').innerHTML =
            '<p class="placeholder">Список смежности появится здесь</p>';

        document.getElementById('algorithmResults').innerHTML =
            '<p class="placeholder">Нажмите "Анализировать" для расчёта расстояний</p>';

        document.getElementById('radiusResults').innerHTML =
            '<p class="placeholder">Нажмите "Анализировать" для расчёта радиуса и диаметра</p>';

        document.getElementById('searchResults').innerHTML =
            '<p class="placeholder">Результаты поиска в ширину и глубину</p>';

        document.getElementById('vertexCount').textContent = '0';
        document.getElementById('edgeCount').textContent = '0';
        document.getElementById('graphTypeText').textContent = 'неориентированный взвешенный';

        console.log('✅ Все данные очищены');
    }
}