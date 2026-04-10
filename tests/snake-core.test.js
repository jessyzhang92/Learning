const test = require("node:test");
const assert = require("node:assert/strict");

const {
  advanceState,
  createInitialState,
  placeFood,
  queueDirection,
} = require("../src/snake-core.js");

test("advanceState moves the snake one cell in the active direction", function () {
  const state = createInitialState({
    width: 8,
    height: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 7, y: 7 },
    status: "running",
  });

  const nextState = advanceState(state, () => 0);

  assert.deepEqual(nextState.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ]);
  assert.equal(nextState.score, 0);
  assert.equal(nextState.status, "running");
});

test("queueDirection blocks instant reversal", function () {
  const state = createInitialState({
    direction: "right",
    status: "running",
  });

  const nextState = queueDirection(state, "left");

  assert.equal(nextState.queuedDirection, "right");
});

test("advanceState grows the snake and increments score when food is eaten", function () {
  const state = createInitialState({
    width: 8,
    height: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
    ],
    direction: "right",
    food: { x: 4, y: 3 },
    status: "running",
  });

  const nextState = advanceState(state, (cells) =>
    cells.findIndex((cell) => cell.x === 0 && cell.y === 0)
  );

  assert.equal(nextState.snake.length, 4);
  assert.equal(nextState.score, 1);
  assert.deepEqual(nextState.food, { x: 0, y: 0 });
});

test("advanceState ends the game on wall collision", function () {
  const state = createInitialState({
    width: 4,
    height: 4,
    snake: [
      { x: 3, y: 2 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
    ],
    direction: "right",
    food: { x: 0, y: 0 },
    status: "running",
  });

  const nextState = advanceState(state, () => 0);

  assert.equal(nextState.status, "over");
  assert.equal(nextState.score, 0);
});

test("advanceState ends the game on self collision", function () {
  const state = createInitialState({
    width: 6,
    height: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
    ],
    direction: "left",
    food: { x: 5, y: 5 },
    status: "running",
  });

  const nextState = advanceState(state, () => 0);

  assert.equal(nextState.status, "over");
});

test("placeFood never returns an occupied snake cell", function () {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];

  const food = placeFood(4, 4, snake, () => 0);

  assert.deepEqual(food, { x: 3, y: 0 });
});
