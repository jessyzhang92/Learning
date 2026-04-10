(function () {
  var SnakeCore = window.SnakeCore;
  var BOARD_SIZE = 12;
  var TICK_MS = 160;
  var state = SnakeCore.createInitialState({
    width: BOARD_SIZE,
    height: BOARD_SIZE,
  });
  var tickHandle = null;

  var board = document.getElementById("game-board");
  var score = document.getElementById("score");
  var status = document.getElementById("status");
  var startButton = document.getElementById("start-button");
  var pauseButton = document.getElementById("pause-button");
  var restartButton = document.getElementById("restart-button");
  var controlButtons = document.querySelectorAll("[data-direction]");

  function randomPickIndex(cells) {
    return Math.floor(Math.random() * cells.length);
  }

  function restartGame() {
    state = SnakeCore.createInitialState({
      width: BOARD_SIZE,
      height: BOARD_SIZE,
      status: "running",
      food: SnakeCore.placeFood(
        BOARD_SIZE,
        BOARD_SIZE,
        [
          { x: 4, y: 6 },
          { x: 3, y: 6 },
          { x: 2, y: 6 },
        ],
        randomPickIndex
      ),
    });
    ensureTicking();
    render();
  }

  function ensureTicking() {
    if (tickHandle !== null) {
      return;
    }

    tickHandle = window.setInterval(function () {
      state = SnakeCore.advanceState(state, randomPickIndex);

      if (state.status === "over") {
        stopTicking();
      }

      render();
    }, TICK_MS);
  }

  function stopTicking() {
    if (tickHandle === null) {
      return;
    }

    window.clearInterval(tickHandle);
    tickHandle = null;
  }

  function startGame() {
    if (state.status === "over") {
      restartGame();
      return;
    }

    if (state.status === "ready") {
      state = SnakeCore.createInitialState({
        width: BOARD_SIZE,
        height: BOARD_SIZE,
        status: "running",
        food: SnakeCore.placeFood(
          BOARD_SIZE,
          BOARD_SIZE,
          state.snake,
          randomPickIndex
        ),
      });
    } else if (state.status === "paused") {
      state = {
        width: state.width,
        height: state.height,
        snake: state.snake.map(function (segment) {
          return { x: segment.x, y: segment.y };
        }),
        direction: state.direction,
        queuedDirection: state.queuedDirection,
        food: { x: state.food.x, y: state.food.y },
        score: state.score,
        status: "running",
      };
    }

    ensureTicking();
    render();
  }

  function pauseGame() {
    if (state.status === "running") {
      state = {
        width: state.width,
        height: state.height,
        snake: state.snake.map(function (segment) {
          return { x: segment.x, y: segment.y };
        }),
        direction: state.direction,
        queuedDirection: state.queuedDirection,
        food: { x: state.food.x, y: state.food.y },
        score: state.score,
        status: "paused",
      };
      stopTicking();
    } else if (state.status === "paused") {
      startGame();
      return;
    }

    render();
  }

  function updateDirection(direction) {
    if (state.status === "ready") {
      startGame();
    }

    state = SnakeCore.queueDirection(state, direction);
    render();
  }

  function renderBoard() {
    var snakeMap = new Map(
      state.snake.map(function (segment, index) {
        return [segment.x + "," + segment.y, index];
      })
    );
    var cells = [];

    for (var y = 0; y < state.height; y += 1) {
      for (var x = 0; x < state.width; x += 1) {
        var key = x + "," + y;
        var className = "cell";

        if (snakeMap.has(key)) {
          className += snakeMap.get(key) === 0 ? " cell-head" : " cell-snake";
        } else if (state.food && state.food.x === x && state.food.y === y) {
          className += " cell-food";
        }

        cells.push('<div class="' + className + '" role="gridcell"></div>');
      }
    }

    board.innerHTML = cells.join("");
  }

  function render() {
    score.textContent = String(state.score);
    pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";

    if (state.status === "ready") {
      status.textContent = "Press Start to play.";
    } else if (state.status === "paused") {
      status.textContent = "Paused.";
    } else if (state.status === "over") {
      status.textContent = "Game over. Press Restart to try again.";
    } else {
      status.textContent = "Use arrow keys or WASD to steer.";
    }

    renderBoard();
  }

  document.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();
    var directionByKey = {
      arrowup: "up",
      w: "up",
      arrowdown: "down",
      s: "down",
      arrowleft: "left",
      a: "left",
      arrowright: "right",
      d: "right",
    };

    if (key === " ") {
      event.preventDefault();
      pauseGame();
      return;
    }

    if (directionByKey[key]) {
      event.preventDefault();
      updateDirection(directionByKey[key]);
    }
  });

  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", pauseGame);
  restartButton.addEventListener("click", restartGame);

  controlButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      updateDirection(button.dataset.direction);
    });
  });

  render();
})();
