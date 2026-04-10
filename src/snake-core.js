(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
    return;
  }

  root.SnakeCore = factory();
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  var DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  function createCellKey(cell) {
    return cell.x + "," + cell.y;
  }

  function isSameCell(a, b) {
    return a.x === b.x && a.y === b.y;
  }

  function cloneSnake(snake) {
    return snake.map(function (segment) {
      return { x: segment.x, y: segment.y };
    });
  }

  function isOppositeDirection(current, next) {
    return (
      (current === "up" && next === "down") ||
      (current === "down" && next === "up") ||
      (current === "left" && next === "right") ||
      (current === "right" && next === "left")
    );
  }

  function listOpenCells(width, height, snake) {
    var occupied = new Set(snake.map(createCellKey));
    var cells = [];

    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        if (!occupied.has(x + "," + y)) {
          cells.push({ x: x, y: y });
        }
      }
    }

    return cells;
  }

  function createInitialState(options) {
    options = options || {};
    var width = options.width || 12;
    var height = options.height || 12;
    var snake =
      options.snake ||
      [
        { x: 4, y: 6 },
        { x: 3, y: 6 },
        { x: 2, y: 6 },
      ];
    var direction = options.direction || "right";
    var food = options.food || { x: 8, y: 6 };

    return {
      width: width,
      height: height,
      snake: cloneSnake(snake),
      direction: direction,
      queuedDirection: options.queuedDirection || direction,
      food: { x: food.x, y: food.y },
      score: options.score || 0,
      status: options.status || "ready",
    };
  }

  function queueDirection(state, direction) {
    if (!DIRECTIONS[direction]) {
      return state;
    }

    var baseDirection =
      state.queuedDirection && state.queuedDirection !== state.direction
        ? state.queuedDirection
        : state.direction;

    if (isOppositeDirection(baseDirection, direction)) {
      return state;
    }

    return {
      width: state.width,
      height: state.height,
      snake: cloneSnake(state.snake),
      direction: state.direction,
      queuedDirection: direction,
      food: { x: state.food.x, y: state.food.y },
      score: state.score,
      status: state.status,
    };
  }

  function placeFood(width, height, snake, pickIndex) {
    var openCells = listOpenCells(width, height, snake);

    if (openCells.length === 0) {
      return null;
    }

    var index = typeof pickIndex === "function" ? pickIndex(openCells) : 0;
    var safeIndex = Math.max(0, Math.min(openCells.length - 1, index));
    var nextFood = openCells[safeIndex];

    return { x: nextFood.x, y: nextFood.y };
  }

  function advanceState(state, pickIndex) {
    if (state.status !== "running") {
      return state;
    }

    var nextDirection = state.queuedDirection || state.direction;
    var vector = DIRECTIONS[nextDirection];
    var currentHead = state.snake[0];
    var nextHead = {
      x: currentHead.x + vector.x,
      y: currentHead.y + vector.y,
    };
    var ateFood = isSameCell(nextHead, state.food);
    var bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
    var hitWall =
      nextHead.x < 0 ||
      nextHead.x >= state.width ||
      nextHead.y < 0 ||
      nextHead.y >= state.height;
    var hitSelf = bodyToCheck.some(function (segment) {
      return isSameCell(segment, nextHead);
    });

    if (hitWall || hitSelf) {
      return {
        width: state.width,
        height: state.height,
        snake: cloneSnake(state.snake),
        direction: nextDirection,
        queuedDirection: nextDirection,
        food: { x: state.food.x, y: state.food.y },
        score: state.score,
        status: "over",
      };
    }

    var nextSnake = [{ x: nextHead.x, y: nextHead.y }].concat(
      cloneSnake(state.snake)
    );

    if (!ateFood) {
      nextSnake.pop();
    }

    var nextFood = ateFood
      ? placeFood(state.width, state.height, nextSnake, pickIndex)
      : state.food;
    var nextStatus = nextFood ? "running" : "over";

    return {
      width: state.width,
      height: state.height,
      snake: nextSnake,
      direction: nextDirection,
      queuedDirection: nextDirection,
      food: nextFood,
      score: ateFood ? state.score + 1 : state.score,
      status: nextStatus,
    };
  }

  return {
    DIRECTIONS: DIRECTIONS,
    createInitialState: createInitialState,
    queueDirection: queueDirection,
    placeFood: placeFood,
    advanceState: advanceState,
    isOppositeDirection: isOppositeDirection,
    isSameCell: isSameCell,
  };
});
