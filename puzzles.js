
/* ==============================
   パズル管理
============================== */

const puzzleRegistry = {
    "color-cross": createColorCrossPuzzle,
    "slide-block": createSlideBlockPuzzle
};

function mountPuzzle(puzzleId, area, onClear) {

    const createPuzzle = puzzleRegistry[puzzleId];

    if (!createPuzzle) {
        area.textContent = "パズルが見つかりません。";
        return null;
    }

    return createPuzzle(area, onClear);
}


/* ==============================
   パズルその1
   三色十字パズル
============================== */

function createColorCrossPuzzle(area, onClear) {

    const SIZE = 4;

    const COLORS = [
        "#b94239",
        "#376eb5",
        "#e6bf39"
    ];

    const COLOR_NAMES = [
        "赤",
        "青",
        "黄"
    ];

    // 完成状態から13手

    const INITIAL_MOVES = [
        0, 1, 3, 4,
        5, 6, 8, 10,
        11, 13, 15,
        5, 10
    ];

    let board = [];
    let moves = 0;
    let locked = false;
    let disposed = false;
    let clearTimer = null;

    const cells = [];

    function changeCross(targetBoard, index) {

        const row = Math.floor(index / SIZE);
        const col = index % SIZE;

        const directions = [
            [0, 0],
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1]
        ];

        directions.forEach(([dr, dc]) => {

            const r = row + dr;
            const c = col + dc;

            if (
                r >= 0 &&
                r < SIZE &&
                c >= 0 &&
                c < SIZE
            ) {

                const target = r * SIZE + c;

                targetBoard[target] =
                    (targetBoard[target] + 1) % 3;
            }
        });
    }

    function generateInitialBoard() {

        const initial =
            Array(SIZE * SIZE).fill(0);

        INITIAL_MOVES.forEach(index => {
            changeCross(initial, index);
        });

        return initial;
    }

    const container =
        document.createElement("div");

    container.className = "color-puzzle";

    container.innerHTML = `
        <div class="color-puzzle-legend">

            <span class="legend-color"
                  style="background:${COLORS[0]}">
            </span>

            <span>→</span>

            <span class="legend-color"
                  style="background:${COLORS[1]}">
            </span>

            <span>→</span>

            <span class="legend-color"
                  style="background:${COLORS[2]}">
            </span>

            <span>→</span>

            <span class="legend-color"
                  style="background:${COLORS[0]}">
            </span>

        </div>

        <div class="color-puzzle-body">

            <div class="color-puzzle-board"></div>

            <div class="color-puzzle-controls">

                <p class="puzzle-move-label">
                    操作回数
                </p>

                <div class="puzzle-move-count">
                    0
                </div>

                <button class="puzzle-reset">
                    リセット
                </button>

            </div>

        </div>
    `;

    area.appendChild(container);

    const boardElement =
        container.querySelector(
            ".color-puzzle-board"
        );

    boardElement.style.gridTemplateColumns =
        `repeat(${SIZE}, 1fr)`;

    boardElement.style.gridTemplateRows =
        `repeat(${SIZE}, 1fr)`;

    boardElement.style.width = "300px";
    boardElement.style.height = "300px";

    const moveDisplay =
        container.querySelector(
            ".puzzle-move-count"
        );

    const resetButton =
        container.querySelector(
            ".puzzle-reset"
        );

    for (let i = 0; i < SIZE * SIZE; i++) {

        const cell =
            document.createElement("button");

        cell.className = "color-puzzle-cell";
        cell.type = "button";
        cell.style.backgroundImage = "none";

        cell.addEventListener("click", () => {
            clickCell(i);
        });

        cells.push(cell);
        boardElement.appendChild(cell);
    }

    function renderBoard() {

        cells.forEach((cell, index) => {

            cell.style.background =
                COLORS[board[index]];

            cell.setAttribute(
                "aria-label",
                `${Math.floor(index / SIZE) + 1}行` +
                `${index % SIZE + 1}列：` +
                COLOR_NAMES[board[index]]
            );

            cell.disabled = locked;
        });

        moveDisplay.textContent = moves;
        resetButton.disabled = locked;
    }

    function clickCell(index) {

        if (locked || disposed) return;

        changeCross(board, index);

        moves++;

        renderBoard();

        const cleared = board.every(
            color => color === board[0]
        );

        if (cleared) {

            locked = true;

            container.classList.add(
                "puzzle-cleared"
            );

            renderBoard();

            clearTimer = setTimeout(() => {

                if (!disposed) {
                    onClear();
                }

            }, 650);
        }
    }

    function reset() {

        if (disposed || locked) return;

        clearTimeout(clearTimer);

        board = generateInitialBoard();

        moves = 0;
        locked = false;

        container.classList.remove(
            "puzzle-cleared"
        );

        renderBoard();
    }

    resetButton.addEventListener("click", reset);

    function destroy() {

        disposed = true;
        locked = true;

        clearTimeout(clearTimer);

        container.remove();
    }

    reset();

    return {
        destroy
    };
}


/* ==============================
   パズルその2
   スライドパズル
============================== */

function createSlideBlockPuzzle(area, onClear) {

    const SIZE = 5;
    const CELL = 66;
    const GAP = 4;
    const BOARD_SIZE = SIZE * CELL;

    /*
        x：左からの位置
        y：上からの位置
        w：横幅
        h：縦幅

        座標は0から始まる。

        最短クリア手数：24手
    */

    
const INITIAL_BLOCKS = [

    {
        id: "target",
        x: 0, y: 2,
        w: 2, h: 1,
        target: true
    },

    {
        id: "A",
        x: 0, y: 0,
        w: 1, h: 2
    },

    {
        id: "B",
        x: 2, y: 3,
        w: 1, h: 2
    },

    {
        id: "C",
        x: 2, y: 0,
        w: 2, h: 1
    },

    {
        id: "D",
        x: 1, y: 0,
        w: 1, h: 2
    },

    {
        id: "E",
        x: 2, y: 1,
        w: 1, h: 2
    },

    {
        id: "F",
        x: 3, y: 2,
        w: 1, h: 2
    },

    {
        id: "G",
        x: 4, y: 2,
        w: 1, h: 2
    },

    {
        id: "H",
        x: 4, y: 0,
        w: 1, h: 2
    }

];


    let blocks = [];
    let moves = 0;
    let locked = false;
    let disposed = false;
    let clearTimer = null;
    let drag = null;

    const elements = new Map();


    /* ==============================
       専用デザイン
    ============================== */

    const style = document.createElement("style");

    style.textContent = `
        .slide-puzzle {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
        }

        .slide-puzzle-body {
            display: flex;
            align-items: center;
            gap: 65px;
        }

        .slide-board-frame {
            position: relative;
            padding: 10px;
            background: #785638;
            border: 4px double #493321;
            border-radius: 8px;
            box-shadow: 0 5px 12px #49332150;
        }

        .slide-board {
            position: relative;
            width: ${BOARD_SIZE}px;
            height: ${BOARD_SIZE}px;
            background-color: #d4bc91;

            background-image:
                linear-gradient(
                    to right,
                    #a88b60 1px,
                    transparent 1px
                ),
                linear-gradient(
                    to bottom,
                    #a88b60 1px,
                    transparent 1px
                );

            background-size:
                ${CELL}px ${CELL}px;

            box-shadow:
                inset 0 0 12px #78563855;

            touch-action: none;
        }

        .slide-exit {
            position: absolute;
            top: ${14 + CELL * 2}px;
            left: ${14 + BOARD_SIZE}px;
            width: 46px;
            height: ${CELL}px;

            display: flex;
            align-items: center;
            justify-content: center;

            background: #d4bc91;
            color: #785638;

            border-top: 3px solid #785638;
            border-bottom: 3px solid #785638;

            font-size: 32px;
            font-weight: bold;

            pointer-events: none;
        }

        .slide-block {
            position: absolute;

            display: flex;
            align-items: center;
            justify-content: center;

            background:
                linear-gradient(
                    145deg,
                    #c8a36b,
                    #9b713d
                );

            border: 3px solid #68492d;
            border-radius: 6px;

            box-shadow:
                inset 0 2px 4px #ffffff40,
                0 3px 3px #49332150;

            cursor: grab;
            touch-action: none;

            transition:
                left .09s ease-out,
                top .09s ease-out;
        }

        .slide-block.target {
            background:
                linear-gradient(
                    145deg,
                    #dc6658,
                    #a8322d
                );

            border-color: #782921;
        }

        .slide-block.dragging {
            cursor: grabbing;
            z-index: 5;
            filter: brightness(1.12);
            transition: none;
        }

        .slide-block-direction {
            font-size: 25px;
            font-weight: bold;
            color: #fff4d8;
            opacity: .8;
            pointer-events: none;
        }

        .slide-puzzle-controls {
            width: 180px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 14px;
        }

        .slide-puzzle-instruction {
            color: #907753;
            font-size: 18px;
            letter-spacing: 2px;
        }

        .slide-puzzle.finished .slide-board-frame {
            animation: puzzle-clear-glow .65s ease;
        }
    `;


    /* ==============================
       HTML生成
    ============================== */

    const container =
        document.createElement("div");

    container.className = "slide-puzzle";

    container.appendChild(style);

    const content =
        document.createElement("div");

    content.innerHTML = `
        <div class="slide-puzzle-body">

            <div class="slide-board-frame">

                <div class="slide-board"></div>

                <div class="slide-exit">
                    →
                </div>

            </div>

            <div class="slide-puzzle-controls">

                <p class="puzzle-move-label">
                    操作回数
                </p>

                <div class="puzzle-move-count">
                    0
                </div>

                <button class="puzzle-reset">
                    リセット
                </button>

            </div>

        </div>
    `;

    container.appendChild(content);

    const instruction =
        document.createElement("p");

    instruction.className =
        "slide-puzzle-instruction";

    instruction.textContent =
        "ブロックをドラッグして移動";

    container.appendChild(instruction);

    area.appendChild(container);

    const boardElement =
        container.querySelector(".slide-board");

    const moveDisplay =
        container.querySelector(".puzzle-move-count");

    const resetButton =
        container.querySelector(".puzzle-reset");


    /* ==============================
       移動できるか判定
    ============================== */

    function canMove(block, dx, dy) {

        // 横長は左右のみ

        if (block.w > 1 && dy !== 0) {
            return false;
        }

        // 縦長は上下のみ

        if (block.h > 1 && dx !== 0) {
            return false;
        }

        const nx = block.x + dx;
        const ny = block.y + dy;

        // 盤面の外には出られない

        if (
            nx < 0 ||
            ny < 0 ||
            nx + block.w > SIZE ||
            ny + block.h > SIZE
        ) {
            return false;
        }

        // 他のブロックとの重複判定

        for (const other of blocks) {

            if (other.id === block.id) {
                continue;
            }

            const overlap =
                nx < other.x + other.w &&
                nx + block.w > other.x &&
                ny < other.y + other.h &&
                ny + block.h > other.y;

            if (overlap) {
                return false;
            }
        }

        return true;
    }


    /* ==============================
       盤面の描画
    ============================== */

    function renderBoard() {

        blocks.forEach(block => {

            const element =
                elements.get(block.id);

            if (!element) return;

            element.style.left =
                `${block.x * CELL + GAP}px`;

            element.style.top =
                `${block.y * CELL + GAP}px`;

            element.style.width =
                `${block.w * CELL - GAP * 2}px`;

            element.style.height =
                `${block.h * CELL - GAP * 2}px`;
        });

        moveDisplay.textContent = moves;
        resetButton.disabled = locked;
    }


    /* ==============================
       ブロックを1マス移動
    ============================== */

    function moveBlock(block, dx, dy) {

        if (locked || disposed) return false;

        if (!canMove(block, dx, dy)) {
            return false;
        }

        block.x += dx;
        block.y += dy;

        // 1マスにつき必ず1手

        moves++;

        renderBoard();

        checkClear();

        return true;
    }


    /* ==============================
       クリア判定
    ============================== */

    function checkClear() {

        const target = blocks.find(
            block => block.target
        );

        // 赤いブロックが出口に到達

        if (
            target.y === 2 &&
            target.x + target.w === SIZE
        ) {

            locked = true;

            endDrag();

            container.classList.add("finished");

            renderBoard();

            clearTimer = setTimeout(() => {

                if (!disposed) {
                    onClear();
                }

            }, 650);
        }
    }


    /* ==============================
       ドラッグ開始
    ============================== */

    function startDrag(event, block) {

        if (
            locked ||
            disposed ||
            drag ||
            event.button !== 0
        ) return;

        event.preventDefault();

        const element =
            elements.get(block.id);

        // ゲーム画面の拡大縮小に対応

        const rect =
            boardElement.getBoundingClientRect();

        const scale =
            rect.width / BOARD_SIZE;

        const horizontal = block.w > 1;

        drag = {
            block,
            element,
            pointerId: event.pointerId,
            horizontal,
            scale,

            origin: horizontal
                ? event.clientX
                : event.clientY,

            startPosition: horizontal
                ? block.x
                : block.y
        };

        element.classList.add("dragging");

        element.setPointerCapture(
            event.pointerId
        );
    }


    /* ==============================
       ドラッグ中
    ============================== */

    function updateDrag(event) {

        if (
            !drag ||
            locked ||
            disposed ||
            event.pointerId !== drag.pointerId
        ) return;

        event.preventDefault();

        const currentDrag = drag;

        const position = currentDrag.horizontal
            ? event.clientX
            : event.clientY;

        const distance =
            (position - currentDrag.origin) /
            currentDrag.scale;

        const targetPosition =
            currentDrag.startPosition +
            Math.round(distance / CELL);

        const block = currentDrag.block;

        /*
            複数マスのドラッグでも、
            内部では1マスずつ移動させる。

            障害物の飛び越えは禁止。
        */

        while (!locked && drag) {

            const currentPosition =
                currentDrag.horizontal
                    ? block.x
                    : block.y;

            if (
                currentPosition === targetPosition
            ) break;

            const direction =
                targetPosition > currentPosition
                    ? 1
                    : -1;

            const dx = currentDrag.horizontal
                ? direction
                : 0;

            const dy = currentDrag.horizontal
                ? 0
                : direction;

            const moved =
                moveBlock(block, dx, dy);

            if (!moved) break;
        }
    }


    /* ==============================
       ドラッグ終了
    ============================== */

    function endDrag(event) {

        if (!drag) return;

        if (
            event &&
            event.pointerId !== drag.pointerId
        ) return;

        const currentDrag = drag;

        drag = null;

        currentDrag.element.classList.remove(
            "dragging"
        );

        if (
            currentDrag.element.hasPointerCapture(
                currentDrag.pointerId
            )
        ) {

            currentDrag.element.releasePointerCapture(
                currentDrag.pointerId
            );
        }

        renderBoard();
    }


    /* ==============================
       ブロック生成
    ============================== */

    function createBlocks() {

        boardElement.innerHTML = "";

        elements.clear();

        blocks.forEach(block => {

            const element =
                document.createElement("div");

            element.className =
                "slide-block" +
                (block.target ? " target" : "");

            const direction =
                document.createElement("span");

            direction.className =
                "slide-block-direction";

            direction.textContent = block.target
                ? "→"
                : block.w > 1
                    ? "↔"
                    : "↕";

            element.appendChild(direction);

            element.addEventListener(
                "pointerdown",
                event => {
                    startDrag(event, block);
                }
            );

            element.addEventListener(
                "pointermove",
                updateDrag
            );

            element.addEventListener(
                "pointerup",
                endDrag
            );

            element.addEventListener(
                "pointercancel",
                endDrag
            );

            element.addEventListener(
                "lostpointercapture",
                endDrag
            );

            elements.set(block.id, element);

            boardElement.appendChild(element);
        });
    }


    /* ==============================
       リセット
    ============================== */

    function reset() {

        if (disposed || locked) return;

        endDrag();

        clearTimeout(clearTimer);

        blocks = INITIAL_BLOCKS.map(
            block => ({ ...block })
        );

        moves = 0;
        locked = false;

        container.classList.remove("finished");

        createBlocks();

        renderBoard();
    }

    resetButton.addEventListener("click", reset);


    /* ==============================
       終了処理
    ============================== */

    function destroy() {

        disposed = true;
        locked = true;

        clearTimeout(clearTimer);

        endDrag();

        container.remove();

        elements.clear();
    }


    /* ==============================
       初期化
    ============================== */

    reset();

    return {
        destroy
    };
}
