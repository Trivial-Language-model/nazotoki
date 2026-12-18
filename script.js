
const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const TOTAL_QUESTIONS = 10;
const SAVE_KEY = "nazotoki-save";

const TYPE_SPEED = 45;
const JUDGEMENT_TIME = 1800;

const game = document.getElementById("game");

let saveData = loadGame();
let currentQuestion = null;
let activePuzzle = null;

let selectedMonth = 1;
let selectedDay = 1;
let selectedNumber = 1;
let selectedHour = 1;
let selectedMinute = 0;

let selectedDurationMinute = 1;
let selectedDurationSecond = 0;

let typingTimer = null;
let judgementTimer = null;

let isTyping = false;
let isJudging = false;


/* ==============================
   コピー・貼り付け防止
============================== */

[
    "copy",
    "cut",
    "paste",
    "contextmenu",
    "dragstart",
    "drop",
    "dragover"
].forEach(eventName => {
    document.addEventListener(eventName, event => {
        event.preventDefault();
    });
});

document.addEventListener("keydown", event => {
    if (
        (event.ctrlKey || event.metaKey) &&
        ["a", "c", "x", "v"].includes(
            event.key.toLowerCase()
        )
    ) {
        event.preventDefault();
    }
});


/* ==============================
   画面サイズの調整
============================== */

function resizeGame() {
    const scale = Math.min(
        window.innerWidth / GAME_WIDTH,
        window.innerHeight / GAME_HEIGHT
    );

    game.style.transform =
        `translate(-50%, -50%) scale(${scale})`;
}

window.addEventListener("resize", resizeGame);

resizeGame();


/* ==============================
   セーブデータ
============================== */

function loadGame() {
    try {
        const data = JSON.parse(
            localStorage.getItem(SAVE_KEY)
        );

        if (data && Array.isArray(data.cleared)) {
            return {
                ...data,

                cleared: [...new Set(
                    data.cleared.filter(number =>
                        Number.isInteger(number) &&
                        number >= 1 &&
                        number <= TOTAL_QUESTIONS
                    )
                )]
            };
        }

    } catch (error) {
        console.error(
            "セーブデータの読み込みに失敗しました。",
            error
        );
    }

    return null;
}

function saveGame() {
    try {
        localStorage.setItem(
            SAVE_KEY,
            JSON.stringify(saveData)
        );

    } catch (error) {
        console.error(
            "セーブデータの保存に失敗しました。",
            error
        );

        alert("セーブデータを保存できませんでした。");
    }
}


/* ==============================
   画面切り替え
============================== */

function showScreen(screenId) {
    document.querySelectorAll(".screen")
        .forEach(screen => {
            screen.classList.remove("active");
        });

    document.getElementById(screenId)
        .classList.add("active");
}


/* ==============================
   タイトル画面
============================== */

function updateTitleMenu() {
    document.getElementById("continue-game")
        .disabled = !saveData;
}

document.getElementById("new-game")
    .addEventListener("click", () => {

        if (saveData) {
            const result = confirm(
                "現在の記録を消去して、はじめから遊びますか？"
            );

            if (!result) return;
        }

        saveData = {
            cleared: []
        };

        saveGame();
        renderQuestionList();
        updateTitleMenu();
        showScreen("select-screen");
    });

document.getElementById("continue-game")
    .addEventListener("click", () => {

        if (!saveData) return;

        renderQuestionList();
        showScreen("select-screen");
    });

document.getElementById("settings-button")
    .addEventListener("click", () => {
        alert("設定画面はまだ実装されていません。");
    });

document.getElementById("back-button")
    .addEventListener("click", () => {
        showScreen("title-screen");
    });


/* ==============================
   ナゾ選択画面
============================== */

function renderQuestionList() {
    const list =
        document.getElementById("question-list");

    list.innerHTML = "";

    for (
        let number = 1;
        number <= TOTAL_QUESTIONS;
        number++
    ) {
        const question = questions.find(
            q => q.id === number
        );

        const title = question
            ? question.title
            : "タイトル未設定";

        const cleared =
            saveData.cleared.includes(number);

        const item = document.createElement("div");

        item.className =
            "question-item" +
            (cleared ? " cleared" : "");

        item.innerHTML = `
            <span class="question-number">
                ${String(number).padStart(3, "0")}
            </span>

            <span class="question-title"></span>

            <span class="question-status">
                ${cleared ? "解決済み" : "未解決"}
            </span>
        `;

        item.querySelector(".question-title")
            .textContent = title;

        item.addEventListener("click", () => {
            openQuestion(number);
        });

        list.appendChild(item);
    }

    document.getElementById("clear-count")
        .textContent =
        `解決数：${saveData.cleared.length} / ${TOTAL_QUESTIONS}`;
}


/* ==============================
   演出・パズルの停止
============================== */

function stopAnimations() {
    clearTimeout(typingTimer);
    clearTimeout(judgementTimer);

    typingTimer = null;
    judgementTimer = null;

    isTyping = false;
    isJudging = false;

    if (activePuzzle) {
        activePuzzle.destroy();
        activePuzzle = null;
    }

    document.getElementById("question-text")
        .classList.remove("typing");

    document.getElementById("judgement-overlay")
        .hidden = true;

    document.getElementById("result-overlay")
        .hidden = true;
}


/* ==============================
   ナゾを開く
============================== */

function openQuestion(number) {
    const question = questions.find(
        q => q.id === number
    );

    if (!question) {
        alert("このナゾはまだ実装されていません。");
        return;
    }

    stopAnimations();

    currentQuestion = question;

    const screen =
        document.getElementById("question-screen");

    const isPuzzle =
        question.type === "puzzle";

    screen.classList.toggle(
        "puzzle-mode",
        isPuzzle
    );

    screen.querySelector(".question-footer")
        .hidden = isPuzzle;

    document.getElementById("question-id")
        .textContent =
        `ナゾ ${String(number).padStart(3, "0")}`;

    document.getElementById("current-question-title")
        .textContent = question.title;

    const text =
        document.getElementById("question-text");

    text.textContent = "";

    text.classList.toggle(
        "long-text",
        question.text.length > 110
    );

    const image =
        document.getElementById("question-image");

    image.hidden = true;

    image.style.maxHeight =
        question.type === "text"
            ? "170px"
            : "";

    if (question.image) {
        image.src = question.image;
    } else {
        image.removeAttribute("src");
    }

    const area =
        document.getElementById("answer-area");

    area.hidden = true;
    area.innerHTML = "";

    document.getElementById("submit-answer")
        .disabled = true;

    showScreen("question-screen");

    startTyping(question.text);
}


/* ==============================
   タイプライター演出
============================== */

function startTyping(text) {
    clearTimeout(typingTimer);

    const element =
        document.getElementById("question-text");

    const characters = Array.from(text);

    let index = 0;

    isTyping = true;

    element.textContent = "";
    element.classList.add("typing");

    function typeNext() {
        if (!isTyping) return;

        if (index >= characters.length) {
            finishTyping();
            return;
        }

        const character = characters[index];

        element.textContent += character;

        index++;

        let delay = TYPE_SPEED;

        if (character === "。") {
            delay = 220;

        } else if (character === "、") {
            delay = 100;

        } else if (character === "\n") {
            delay = 180;
        }

        typingTimer = setTimeout(
            typeNext,
            delay
        );
    }

    typeNext();
}

function finishTyping() {
    if (!isTyping || !currentQuestion) return;

    clearTimeout(typingTimer);

    typingTimer = null;

    isTyping = false;

    const element =
        document.getElementById("question-text");

    element.textContent = currentQuestion.text;

    element.classList.remove("typing");

    if (currentQuestion.image) {
        document.getElementById("question-image")
            .hidden = false;
    }

    const area =
        document.getElementById("answer-area");

    area.hidden = false;

    area.classList.remove("reveal");

    void area.offsetWidth;

    area.classList.add("reveal");

    renderAnswerArea();
}

document.getElementById("question-text")
    .addEventListener("click", () => {
        if (isTyping) {
            finishTyping();
        }
    });


/* ==============================
   解答欄の生成
============================== */

function renderAnswerArea() {
    const area =
        document.getElementById("answer-area");

    area.innerHTML = "";

    const submitButton =
        document.getElementById("submit-answer");

    submitButton.disabled = false;

    switch (currentQuestion.type) {

        case "date":
            renderDateAnswer(area);
            break;

        case "letter":
            renderLetterAnswer(area);
            break;

        case "number":
            renderNumberAnswer(area);
            break;

        case "time":
            renderTimeAnswer(area);
            break;

        case "duration":
            renderDurationAnswer(area);
            break;

        case "text":
            renderTextAnswer(area);
            break;

        case "puzzle":
            submitButton.disabled = true;
            renderPuzzleAnswer(area);
            break;

        default:
            area.textContent =
                "解答形式はまだ実装されていません。";

            submitButton.disabled = true;
            break;
    }
}


/* ==============================
   数字選択部品
============================== */

function createSpinner(
    id,
    initial,
    min,
    max,
    onChange,
    step = 1,
    digits = 1
) {
    const spinner = document.createElement("div");

    spinner.className = "date-spinner";

    function format(value) {
        return String(value).padStart(digits, "0");
    }

    spinner.innerHTML = `
        <button
            class="date-arrow"
            aria-label="数字を増やす"
        >▲</button>

        <div
            class="date-number"
            id="${id}"
        >${format(initial)}</div>

        <button
            class="date-arrow"
            aria-label="数字を減らす"
        >▼</button>
    `;

    let value = initial;

    const buttons =
        spinner.querySelectorAll("button");

    const display =
        spinner.querySelector(".date-number");

    function change(amount) {
        value += amount * step;

        if (value > max) {
            value = min;

        } else if (value < min) {
            value = max;
        }

        display.textContent = format(value);

        onChange(value);
    }

    buttons[0].addEventListener("click", () => {
        change(1);
    });

    buttons[1].addEventListener("click", () => {
        change(-1);
    });

    return spinner;
}

function createUnit(text) {
    const unit = document.createElement("span");

    unit.className = "date-unit";
    unit.textContent = text;

    return unit;
}

function createInstruction(text) {
    const instruction = document.createElement("p");

    instruction.className = "answer-instruction";
    instruction.textContent = text;

    return instruction;
}


/* ==============================
   日付選択式
============================== */

function renderDateAnswer(area) {
    selectedMonth = 1;
    selectedDay = 1;

    const container =
        document.createElement("div");

    container.className =
        "date-answer-container";

    const row =
        document.createElement("div");

    row.className = "date-answer";

    const monthSpinner = createSpinner(
        "month-number",
        1,
        1,
        12,
        value => {
            selectedMonth = value;
        }
    );

    const daySpinner = createSpinner(
        "day-number",
        1,
        1,
        31,
        value => {
            selectedDay = value;
        }
    );

    row.append(
        monthSpinner,
        createUnit("月"),
        daySpinner,
        createUnit("日")
    );

    container.append(
        row,
        createInstruction(
            "▲ ▼ をクリックして変更"
        )
    );

    area.appendChild(container);
}


/* ==============================
   時刻選択式
============================== */

function renderTimeAnswer(area) {
    selectedHour = 1;
    selectedMinute = 0;

    const container =
        document.createElement("div");

    container.className =
        "date-answer-container";

    const row =
        document.createElement("div");

    row.className = "date-answer";

    const hourSpinner = createSpinner(
        "hour-number",
        1,
        1,
        12,
        value => {
            selectedHour = value;
        }
    );

    const minuteSpinner = createSpinner(
        "minute-number",
        0,
        0,
        55,
        value => {
            selectedMinute = value;
        },
        5,
        2
    );

    row.append(
        hourSpinner,
        createUnit("時"),
        minuteSpinner,
        createUnit("分")
    );

    container.append(
        row,
        createInstruction(
            "▲ ▼ をクリックして変更"
        )
    );

    area.appendChild(container);
}


/* ==============================
   経過時間選択式
   ナゾ010
============================== */

function renderDurationAnswer(area) {
    selectedDurationMinute = 1;
    selectedDurationSecond = 0;

    const container =
        document.createElement("div");

    container.className =
        "number-answer-container";

    const row =
        document.createElement("div");

    row.className = "number-answer";

    // 分：0〜19

    const minuteSpinner = createSpinner(
        "duration-minute",
        1,
        0,
        19,
        value => {
            selectedDurationMinute = value;
        }
    );

    // 秒：00〜59

    const secondSpinner = createSpinner(
        "duration-second",
        0,
        0,
        59,
        value => {
            selectedDurationSecond = value;
        },
        1,
        2
    );

    row.append(
        minuteSpinner,
        createUnit("分"),
        secondSpinner,
        createUnit("秒後")
    );

    container.append(
        row,
        createInstruction(
            "▲ ▼ をクリックして変更"
        )
    );

    area.appendChild(container);
}


/* ==============================
   数字選択式
============================== */

function renderNumberAnswer(area) {
    const min = currentQuestion.min ?? 1;
    const max = currentQuestion.max ?? 9;

    const initial = Math.min(
        max,
        Math.max(
            min,
            currentQuestion.initial ?? min
        )
    );

    selectedNumber = initial;

    const container =
        document.createElement("div");

    container.className =
        "number-answer-container";

    const row =
        document.createElement("div");

    row.className = "number-answer";

    const spinner = createSpinner(
        "selected-number",
        initial,
        min,
        max,
        value => {
            selectedNumber = value;
        }
    );

    row.appendChild(spinner);

    if (currentQuestion.unit) {
        row.appendChild(
            createUnit(currentQuestion.unit)
        );
    }

    container.append(
        row,
        createInstruction(
            "▲ ▼ をクリックして変更"
        )
    );

    area.appendChild(container);
}


/* ==============================
   アルファベット入力式
============================== */

function renderLetterAnswer(area) {
    area.innerHTML = `
        <div class="letter-answer-container">

            <input
                type="text"
                id="letter-input"
                class="letter-input"
                maxlength="1"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                aria-label="アルファベットを入力"
            >

            <p class="answer-instruction">
                アルファベットを1文字入力
            </p>

        </div>
    `;

    const input =
        document.getElementById("letter-input");

    const submitButton =
        document.getElementById("submit-answer");

    submitButton.disabled = true;

    input.addEventListener("input", () => {
        input.value = input.value
            .replace(/[^a-zA-Z]/g, "")
            .toUpperCase()
            .slice(0, 1);

        submitButton.disabled =
            input.value.length !== 1;
    });

    input.addEventListener("keydown", event => {
        if (
            event.key === "Enter" &&
            !event.isComposing &&
            input.value.length === 1
        ) {
            event.preventDefault();

            checkAnswer();
        }
    });

    input.focus({
        preventScroll: true
    });
}


/* ==============================
   文字列入力式
============================== */

function renderTextAnswer(area) {
    area.innerHTML = `
        <div class="letter-answer-container">

            <input
                type="text"
                id="text-input"
                class="letter-input"
                maxlength="40"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                aria-label="答えを入力"
                placeholder="答えを入力"
            >

            <p class="answer-instruction">
                キーボードで答えを入力
            </p>

        </div>
    `;

    const input =
        document.getElementById("text-input");

    const submitButton =
        document.getElementById("submit-answer");

    Object.assign(input.style, {
        width: "420px",
        height: "64px",
        fontSize: "30px",
        fontFamily: "inherit",
        textTransform: "none",
        padding: "0 15px",
        userSelect: "text",
        webkitUserSelect: "text"
    });

    let composing = false;

    submitButton.disabled = true;

    function updateSubmit() {
        submitButton.disabled =
            composing ||
            input.value.trim().length === 0;
    }

    input.addEventListener(
        "compositionstart",
        () => {
            composing = true;
            updateSubmit();
        }
    );

    input.addEventListener(
        "compositionend",
        () => {
            composing = false;
            updateSubmit();
        }
    );

    input.addEventListener(
        "input",
        updateSubmit
    );

    input.addEventListener("keydown", event => {
        if (
            event.key === "Enter" &&
            !event.isComposing &&
            !composing &&
            event.keyCode !== 229 &&
            input.value.trim().length > 0
        ) {
            event.preventDefault();

            checkAnswer();
        }
    });

    input.focus({
        preventScroll: true
    });
}


/* ==============================
   文字列の表記統一
============================== */

function normalizeAnswer(value) {
    return String(value)
        .normalize("NFKC")
        .toLowerCase()
        .replace(/\s+/g, "")
        .trim();
}


/* ==============================
   パズル式
============================== */

function renderPuzzleAnswer(area) {
    if (activePuzzle) {
        activePuzzle.destroy();
        activePuzzle = null;
    }

    const questionId = currentQuestion.id;

    activePuzzle = mountPuzzle(
        currentQuestion.puzzleId,
        area,

        () => {
            if (
                currentQuestion &&
                currentQuestion.id === questionId &&
                document.getElementById("question-screen")
                    .classList.contains("active")
            ) {
                startJudgement(true);
            }
        }
    );
}


/* ==============================
   正誤判定
============================== */

function checkAnswer() {
    if (
        !currentQuestion ||
        isTyping ||
        isJudging ||
        !document.getElementById("result-overlay").hidden ||
        !document.getElementById("question-screen")
            .classList.contains("active")
    ) return;

    let correct = false;

    switch (currentQuestion.type) {

        case "date":

            correct =
                selectedMonth ===
                    currentQuestion.answer.month &&

                selectedDay ===
                    currentQuestion.answer.day;

            break;

        case "time":

            correct =
                selectedHour ===
                    currentQuestion.answer.hour &&

                selectedMinute ===
                    currentQuestion.answer.minute;

            break;

        case "duration":

            correct =
                selectedDurationMinute ===
                    currentQuestion.answer.minute &&

                selectedDurationSecond ===
                    currentQuestion.answer.second;

            break;

        case "letter": {

            const input =
                document.getElementById("letter-input");

            if (!input.value) return;

            correct =
                input.value.toUpperCase() ===
                currentQuestion.answer.toUpperCase();

            input.blur();

            break;
        }

        case "text": {

            const input =
                document.getElementById("text-input");

            if (
                !input.value.trim() ||
                document.getElementById("submit-answer")
                    .disabled
            ) return;

            const value =
                normalizeAnswer(input.value);

            const acceptedAnswers =
                Array.isArray(currentQuestion.answer)
                    ? currentQuestion.answer
                    : [currentQuestion.answer];

            correct = acceptedAnswers.some(
                answer =>
                    normalizeAnswer(answer) === value
            );

            input.blur();

            break;
        }

        case "number":

            correct =
                selectedNumber ===
                currentQuestion.answer;

            break;

        default:

            return;
    }

    startJudgement(correct);
}


/* ==============================
   正誤発表前の演出
============================== */

function startJudgement(correct) {
    if (
        isJudging ||
        !currentQuestion ||
        !document.getElementById("result-overlay").hidden
    ) return;

    isJudging = true;

    document.getElementById("submit-answer")
        .disabled = true;

    document.getElementById("judgement-overlay")
        .hidden = false;

    judgementTimer = setTimeout(() => {
        judgementTimer = null;

        document.getElementById("judgement-overlay")
            .hidden = true;

        isJudging = false;

        showResult(correct);

    }, JUDGEMENT_TIME);
}


/* ==============================
   結果表示
============================== */

function showResult(correct) {
    const overlay =
        document.getElementById("result-overlay");

    const title =
        document.getElementById("result-title");

    const explanation =
        document.getElementById("result-explanation");

    const resultImage =
        document.getElementById("result-image");

    const panel =
        overlay.querySelector(".result-panel");

    const button =
        document.getElementById("result-button");

    resultImage.hidden = true;

    resultImage.removeAttribute("src");

    panel.classList.remove("has-image");

    overlay.hidden = false;

    if (correct) {

        title.textContent = "正解！";
        title.className = "correct";

        explanation.textContent =
            currentQuestion.explanation;

        if (currentQuestion.explanationImage) {

            resultImage.src =
                currentQuestion.explanationImage;

            resultImage.hidden = false;

            panel.classList.add("has-image");
        }

        button.textContent = "ナゾ一覧へ";

        if (!saveData.cleared.includes(
            currentQuestion.id
        )) {
            saveData.cleared.push(
                currentQuestion.id
            );

            saveGame();
        }

        button.onclick = () => {
            stopAnimations();

            currentQuestion = null;

            renderQuestionList();

            showScreen("select-screen");
        };

    } else {

        title.textContent = "不正解";
        title.className = "incorrect";

        explanation.textContent =
            "もう一度考えてみよう。";

        button.textContent = "再挑戦";

        button.onclick = () => {
            overlay.hidden = true;

            document.getElementById("submit-answer")
                .disabled = false;

            if (
                currentQuestion.type === "letter" ||
                currentQuestion.type === "text"
            ) {
                const inputId =
                    currentQuestion.type === "letter"
                        ? "letter-input"
                        : "text-input";

                const input =
                    document.getElementById(inputId);

                input.value = "";

                document.getElementById("submit-answer")
                    .disabled = true;

                input.focus({
                    preventScroll: true
                });
            }
        };
    }
}


/* ==============================
   ナゾ画面のボタン
============================== */

document.getElementById("submit-answer")
    .addEventListener("click", checkAnswer);

document.getElementById("question-back")
    .addEventListener("click", () => {
        stopAnimations();

        currentQuestion = null;

        renderQuestionList();

        showScreen("select-screen");
    });


/* ==============================
   初期化
============================== */

updateTitleMenu();
