// create the world
const { Engine, World, Render, Bodies, Runner, Body, Events } = Matter;

const cellsHorizontal = 12;
const cellsVertical = 5;
const width = window.innerWidth;
const height = window.innerHeight;

const lengthX = width / cellsHorizontal;
const lengthY = height / cellsVertical;

const engine = Engine.create();

const { world } = engine;
engine.world.gravity.y = 1;
const render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width,
    height,
    showAngleIndicator: false,
    showCollisions: false,
    wireframes: false,
  },
});
Render.run(render);
Runner.run(Runner.create(), engine);

// define car body and wheel
const carBody = Bodies.rectangle(
  lengthX / 2,
  lengthY / 2,
  lengthX * 0.7,
  lengthY * 0.2,
  {
    density: 0.002,
    label: "car",
  }
);

const wheelRadius = Math.min(lengthX, lengthY) / 8;
const wheelA = Bodies.circle(lengthX / 4, lengthY / 2 + 20, wheelRadius, {
  friction: 1,
});
const wheelB = Bodies.circle((lengthX * 3) / 4, lengthY / 2 + 20, wheelRadius, {
  friction: 1,
});

const axelA = Matter.Constraint.create({
  bodyA: carBody,
  pointA: { x: (-lengthX * 0.7) / 4, y: lengthY * 0.1 },
  bodyB: wheelA,
  stiffness: 0.4,
});
const axelB = Matter.Constraint.create({
  bodyA: carBody,
  pointA: { x: (lengthX * 0.7) / 4, y: lengthY * 0.1 },
  bodyB: wheelB,
  stiffness: 0.4,
});

const wholeCar = [carBody, wheelA, wheelB, axelA, axelB];
World.add(world, wholeCar);

// Walls
const walls = [
  Bodies.rectangle(width / 2, 0, width, 2, {
    isStatic: true,
  }),
  Bodies.rectangle(width / 2, height, width, 2, {
    isStatic: true,
  }),
  Bodies.rectangle(0, height / 2, 2, height, {
    isStatic: true,
  }),
  Bodies.rectangle(width, height / 2, 2, height, {
    isStatic: true,
  }),
];
World.add(world, walls);

// grid generate
const shuffle = (arr) => {
  let counter = arr.length;

  while (counter > 0) {
    const index = Math.floor(Math.random() * counter);

    counter--;

    const temp = arr[counter];
    arr[counter] = arr[index];
    arr[index] = temp;
  }

  return arr;
};

const grid = Array(cellsVertical)
  .fill(false)
  .map(() => Array(cellsHorizontal).fill(false));

const verticals = Array(cellsVertical)
  .fill(null)
  .map(() => Array(cellsHorizontal - 1).fill(false));

const horizontals = Array(cellsVertical - 1)
  .fill(null)
  .map(() => Array(cellsHorizontal).fill(false));

const startRow = Math.floor(Math.random() * cellsVertical);
const startColumn = Math.floor(Math.random() * cellsHorizontal);

const stepThroughCell = (row, column) => {
  // if I have visited the cell at [row, column], then return
  if (grid[row][column]) {
    return;
  }

  // Mark this cell as being visited
  grid[row][column] = true;

  // Assemble randomly-ordered list of neighbors
  const neighbors = shuffle([
    [row + 1, column, "down"],
    [row, column + 1, "right"],
    [row - 1, column, "up"],
    [row, column - 1, "left"],
  ]);

  // For each neighbor...
  for (let neighbor of neighbors) {
    const [nextRow, nextColumn, direction] = neighbor;

    // See if that neighbor is out of bounds
    if (
      nextRow < 0 ||
      nextRow >= cellsVertical ||
      nextColumn < 0 ||
      nextColumn >= cellsHorizontal
    ) {
      continue;
    }

    // If we have visited that neighbor, continue to next neighbor
    if (grid[nextRow][nextColumn]) {
      continue;
    }

    // Remove a wall from either horizontals or verticals
    if (direction === "right") {
      verticals[row][column] = true;
    } else if (direction === "left") {
      verticals[row][column - 1] = true;
    } else if (direction === "up") {
      horizontals[row - 1][column] = true;
    } else if (direction === "down") {
      horizontals[row][column] = true;
    }

    // Visit next cell
    stepThroughCell(nextRow, nextColumn);
  }
};

stepThroughCell(startRow, startColumn);

// drawing the wall
horizontals.forEach((row, rowIndex) => {
  row.forEach((open, columnIndex) => {
    if (open) {
      return;
    }

    const wall = Bodies.rectangle(
      columnIndex * lengthX + lengthX / 2,
      rowIndex * lengthY + lengthY,
      lengthX,
      30,
      {
        isStatic: true,
        render: {
          fillStyle: "gold",
        },
        label: "wall",
      }
    );

    World.add(world, wall);
  });
});

verticals.forEach((row, rowIndex) => {
  row.forEach((open, columnIndex) => {
    if (open) {
      return;
    }

    const wall = Bodies.rectangle(
      columnIndex * lengthX + lengthX,
      rowIndex * lengthY + lengthY / 2,
      30,
      lengthY,
      {
        isStatic: true,
        render: {
          fillStyle: "gold",
        },
        label: "wall",
      }
    );

    World.add(world, wall);
  });
});

// drawing the goal
const goal = Bodies.rectangle(
  width - lengthX / 2,
  height - lengthY / 2,
  lengthX * 0.7,
  lengthY * 0.7,
  {
    isStatic: true,
    render: {
      fillStyle: "lightGreen",
    },
    label: "goal",
  }
);

World.add(world, goal);

// press keyboard to control
document.addEventListener("keyup", (event) => {
  const { x, y } = carBody.velocity;

  if (event.key === "W" || event.key === "w") {
    Body.setVelocity(carBody, { x, y: y - 5 });
    Body.setVelocity(wheelA, { x, y: y - 5 });
    Body.setVelocity(wheelB, { x, y: y - 5 });
  }
  if (event.key === "a" || event.key === "A") {
    Body.setVelocity(carBody, { x: x - 5, y });
    Body.setVelocity(wheelA, { x: x - 5, y });
    Body.setVelocity(wheelB, { x: x - 5, y });
  }
  if (event.key === "s" || event.key === "S") {
    Body.setVelocity(carBody, { x, y: y + 5 });
    Body.setVelocity(wheelA, { x, y: y + 5 });
    Body.setVelocity(wheelB, { x, y: y + 5 });
  }
  if (event.key === "d" || event.key === "D") {
    Body.setVelocity(carBody, { x: x + 5, y });
    Body.setVelocity(wheelA, { x: x + 5, y });
    Body.setVelocity(wheelB, { x: x + 5, y });
  }
});

// Win condition
Events.on(engine, "collisionStart", (event) => {
  event.pairs.forEach((collision) => {
    const labels = ["car", "goal"];

    if (
      labels.includes(collision.bodyA.label) &&
      labels.includes(collision.bodyB.label)
    ) {
      document.querySelector(".winner").classList.remove("hidden");
      world.gravity.y = 0.1; // 讓牆壁掉落更慢

      world.bodies.forEach((body) => {
        if (body.label === "wall") {
          body.render.fillStyle = "white";
          return Body.setStatic(body, false);
        }
      });
    }
  });
});
