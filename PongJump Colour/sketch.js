//pretty basic jumping game idk how to make it more interesting tbh
//controls are deliberately basic. Left and right arrow keys to move.
//if you lose, press any key to try again.
//score goes up in single intervals, inspired by pong and doodle jump.

function setup() {
  createCanvas(400, 600);
  noStroke();
  textAlign(CENTER);
  textSize(24);

  stars = [];

  for (let i = 0; i < 50; i++) {
    stars.push(createVector(random(400), random(600)));
  }

  reset();
}



function randomSpeed() {
  if (random() < 0.15) {
    return random([-1, 1]) * random(0.8, 1.5);
  // 15% of platforms move. The direction is random and they do eventually loop around. Deliberately slow as I didn't want it too difficult.
  }

  return 0;
}

function reset() {
  p = createVector(200, 560);
  v = 0;
  score = -1;
  over = false;
  pc = color(255); // player colour, starts white
  plats = [];

  for (let i = 0; i < 8; i++) {
    let x;
    let speed;

    if (i == 0) {
      x = 170;
      speed = 0; // made it so the starting platform never moves, for obvious reasons.
      
    } else {
      x = random(325);
      speed = randomSpeed();
    }

    let y = 580 - i * 80;
    let q = createVector(x, y);

    q.speed = speed;
    plats.push(q);
  }
  //loop influences how the platforms work.
}

function keyPressed() {
  if (over) {
    reset();
    
  }
}

function draw() {
  background(0);
  fill(255);

  if (over) {
    text("sucks to suck.\nSCORE = " + score + "\n Press any key to try again.", 200, 250);
    return;
  }

  // horizontal movement with screen wrap.
  let direction = keyIsDown(RIGHT_ARROW) - keyIsDown(LEFT_ARROW);
  p.x = p.x + 6 * direction;
  p.x = (p.x + 400) % 400;

  // gravity. Struggled to find a good balance with this. 
  v += 0.35;
  p.y += v;

  // camera scroll: if the player rises above y=250, push everything down
  let d = max(0, 250 - p.y);
  p.y += d;

  // stars are drawn first so they sit behind everything. I think this adds a nice yet simple visual effect.
  fill(100);

  for (let s of stars) {
    s.y += d * 0.1;

    if (s.y > 600) {
      s.y = 0;
      s.x = random(400);
    }

    rect(s.x, s.y, 2, 2);
  }

  for (let q of plats) {
    q.y += d;

    // recycle platforms that fall off the bottom
    if (q.y > 600) {
      q.y -= 640;
      q.x = random(340);
      q.speed = randomSpeed();
      q.hit = false;
    }

    // slide moving platforms and bounce them off the walls
    q.x += q.speed;

    if (q.x < 0 || q.x > 340) {
      q.speed = -q.speed;
      q.x = constrain(q.x, 0, 340);
    }

    // moving platforms are light blue, normal ones are white. Thought it was better for clarity.
    if (q.speed != 0) {
      fill(120, 200, 255);
    } else {
      fill(255);
    }

    rect(q.x, q.y, 60, 8);

    let fallingDown = v > 0;
    let overlapsX = p.x + 16 > q.x && p.x < q.x + 60;
    let feetAtOrBelowPlatform = p.y + 16 >= q.y;
    let feetWereAbovePlatform = p.y + 16 - v <= q.y;

    if (fallingDown && overlapsX && feetAtOrBelowPlatform && feetWereAbovePlatform) {
      v = -12;
      pc = color(random(100, 255), random(100, 255), random(100, 255)); // NEW: new colour on every bounce

      if (!q.hit) {
        q.hit = true;
        score++;
      }
    }
  }

  if (p.y > 600) {
    over = true;
  }

  fill(pc); //draw the player in its current colour
  rect(p.x, p.y, 16, 16);

  fill(255); // back to white for the score
  text(score, 200, 30);
}