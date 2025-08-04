// create the world
const { Engine, World, Render, Bodies, Runner, Body, Events } = Matter;

const cells = 5;
const width = 1000;
const height = 1000;
const unitLength = width / cells;

const engine = Engine.create();

const { world } = engine;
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
  unitLength / 2,
  unitLength / 2,
  unitLength * 0.7,
  unitLength * 0.2,
  {
    density: 0.002,
    label: "car",
  }
);
const wheelA = Bodies.circle(
  unitLength / 4,
  unitLength / 2 + 20,
  unitLength * 0.1,
  {
    friction: 1,
  }
);
const wheelB = Bodies.circle(
  (unitLength * 3) / 4,
  unitLength / 2 + 20,
  unitLength * 0.1,
  {
    friction: 1,
  }
);

const axelA = Matter.Constraint.create({
  bodyA: carBody,
  pointA: { x: (-unitLength * 0.7) / 4, y: unitLength * 0.1 },
  bodyB: wheelA,
  stiffness: 0.4,
});
const axelB = Matter.Constraint.create({
  bodyA: carBody,
  pointA: { x: (unitLength * 0.7) / 4, y: unitLength * 0.1 },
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

const grid = Array(cells)
  .fill(false)
  .map(() => Array(cells).fill(false));

const verticals = Array(cells)
  .fill(null)
  .map(() => Array(cells - 1).fill(false));

const horizontals = Array(cells - 1)
  .fill(null)
  .map(() => Array(cells).fill(false));

const startRow = Math.floor(Math.random() * cells);
const startColumn = Math.floor(Math.random() * cells);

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
      nextRow >= cells ||
      nextColumn < 0 ||
      nextColumn >= cells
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
      columnIndex * unitLength + unitLength / 2,
      rowIndex * unitLength + unitLength,
      unitLength,
      10,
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
      columnIndex * unitLength + unitLength,
      rowIndex * unitLength + unitLength / 2,
      10,
      unitLength,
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
  width - unitLength / 2,
  width - unitLength / 2,
  unitLength * 0.7,
  unitLength * 0.7,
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
      world.gravity.y = 1;

      world.bodies.forEach((body) => {
        if (body.label === "wall") {
          body.render.fillStyle = "red";
          Body.setStatic(body, false);
        }
      });
    }
  });
});
