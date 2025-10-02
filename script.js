const CONFIG = { gravity: 1, spawnRate: 1000, maxShapes: 100 };

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomColor() {
  return Math.floor(Math.random() * 0xffffff);
}

class Shape extends PIXI.Graphics {
  constructor(x, y, color) {
    super();

    this.x = x;
    this.y = y;
    this.vy = CONFIG.gravity;
    this.color = color;
    this.isDestroyed = false;
  }

  update() {
    this.y += this.vy;
  }

  getArea() {
    return 0;
  }

  makeInteractive() {
    this.eventMode = "static";
    this.cursor = "pointer";

    this.on("pointerdown", () => {
      this.destroyShape();
    });
  }

  destroyShape() {
    this.isDestroyed = true;

    if (this.parent) this.parent.removeChild(this);

    this.destroy({ children: true, texture: true, baseTexture: true });
  }
}

class Circle extends Shape {
  constructor(x, y, radius, color) {
    super(x, y, color);

    this.radius = radius;
    this.clear();
    this.beginFill(color);
    this.drawCircle(0, 0, radius);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return Math.PI * this.radius ** 2;
  }
}

class Ellipse extends Shape {
  constructor(x, y, rx, ry, color) {
    super(x, y, color);

    this.rx = rx;
    this.ry = ry;
    this.clear();
    this.beginFill(color);
    this.drawEllipse(0, 0, rx, ry);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return Math.PI * this.rx * this.ry;
  }
}

class Rect extends Shape {
  constructor(x, y, w, h, color) {
    super(x, y, color);

    this.w = w;
    this.h = h;
    this.clear();
    this.beginFill(color);
    this.drawRect(-w / 2, -h / 2, w, h);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return this.w * this.h;
  }
}

class Polygon extends Shape {
  constructor(x, y, sides, radius, color) {
    super(x, y, color);

    this.sides = sides;
    this.radius = radius;

    const pts = [];
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * 2 * Math.PI;
      pts.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }

    this.clear();
    this.beginFill(color);
    this.drawPolygon(pts);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return (
      (this.sides * this.radius ** 2 * Math.sin((2 * Math.PI) / this.sides)) / 2
    );
  }
}

class Star extends Shape {
  constructor(x, y, points, outer, inner, color) {
    super(x, y, color);

    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const angle = (i / (points * 2)) * 2 * Math.PI;
      pts.push(Math.cos(angle) * r, Math.sin(angle) * r);
    }

    this.clear();
    this.beginFill(color);
    this.drawPolygon(pts);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return 0;
  }
}

class Irregular extends Shape {
  constructor(x, y, color) {
    super(x, y, color);

    const sides = randomInt(5, 6);

    const pts = [];
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * 2 * Math.PI;
      const r = randomInt(10, 25);
      pts.push(Math.cos(angle) * r, Math.sin(angle) * r);
    }

    this.clear();
    this.beginFill(color);
    this.drawPolygon(pts);
    this.endFill();
    this.makeInteractive();
  }

  getArea() {
    return 0;
  }
}

class ShapeFactory {
  static createRandomShape(x, y) {
    const type = randomInt(0, 6),
      color = randomColor();
    switch (type) {
      case 0:
        return new Polygon(x, y, 3, randomInt(15, 30), color);
      case 1:
        return new Rect(x, y, randomInt(20, 40), randomInt(20, 40), color);
      case 2:
        return new Polygon(x, y, 5, randomInt(20, 30), color);
      case 3:
        return new Polygon(x, y, 6, randomInt(20, 30), color);
      case 4:
        return new Circle(x, y, randomInt(10, 30), color);
      case 5:
        return new Ellipse(x, y, randomInt(15, 30), randomInt(10, 20), color);
      case 6:
        return new Star(x, y, 5, randomInt(20, 30), randomInt(10, 20), color);
    }
  }

  static createIrregular(x, y) {
    return new Irregular(x, y, randomColor());
  }
}

class GameApp {
  constructor() {
    this.app = new PIXI.Application({
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x202020,
      resizeTo: window,
    });

    if (/Mobi|Android/i.test(navigator.userAgent)) {
      this.app.ticker.maxFPS = 30;
    }

    document.body.appendChild(this.app.view);

    this.shapesContainer = new PIXI.Container();
    this.app.stage.addChild(this.shapesContainer);

    const maskRect = new PIXI.Graphics();
    maskRect.beginFill(0xffffff);
    maskRect.drawRect(0, 0, this.app.renderer.width, this.app.renderer.height);
    maskRect.endFill();
    this.shapesContainer.mask = maskRect;
    this.app.stage.addChild(maskRect);

    this.shapes = [];
    this.lastSpawn = 0;

    this.shapeCountText = document.getElementById("shapeCount");
    this.areaText = document.getElementById("area");
    this.spawnValueText = document.getElementById("spawnValue");
    this.gravityValueText = document.getElementById("gravityValue");

    this.createControls();

    this.app.stage.eventMode = "static";

    this.app.stage.on("pointerdown", (e) => {
      const pos = e.data.global;
      if (Math.random() < 0.2) this.addIrregular(pos.x, pos.y);
      else this.addShape(pos.x, pos.y);
    });

    this.app.ticker.add(() => this.update());
  }

  addShape(x, y) {
    if (this.shapes.length >= CONFIG.maxShapes) return;

    const s = ShapeFactory.createRandomShape(x, y);
    this.shapesContainer.addChild(s);
    this.shapes.push(s);
  }

  addIrregular(x, y) {
    if (this.shapes.length >= CONFIG.maxShapes) return;

    const s = ShapeFactory.createIrregular(x, y);
    this.shapesContainer.addChild(s);
    this.shapes.push(s);
  }

  update() {
    if (Date.now() - this.lastSpawn > CONFIG.spawnRate) {
      this.addShape(randomInt(20, this.app.renderer.width - 20), -30);
      this.lastSpawn = Date.now();
    }

    let totalArea = 0;
    this.shapes = this.shapes.filter((s) => {
      if (!s.isDestroyed) {
        s.vy = CONFIG.gravity;
        s.update();
        totalArea += s.getArea();

        if (s.y > this.app.renderer.height + 50) {
          s.destroyShape();
          return false;
        }
        return true;
      }
      return false;
    });

    this.shapeCountText.textContent = `${this.shapes.length}`;
    this.areaText.textContent = `${Math.round(totalArea)}`;
  }

  createControls() {
    const updateUI = () => {
      this.spawnValueText.textContent = (1000 / CONFIG.spawnRate).toFixed(1);
      this.gravityValueText.textContent = CONFIG.gravity;
    };

    document.getElementById("spawnPlus").onclick = () => {
      let shapesPerSec = Math.min(1000 / CONFIG.spawnRate + 0.1, 1.0);
      CONFIG.spawnRate = 1000 / shapesPerSec;
      updateUI();
    };

    document.getElementById("spawnMinus").onclick = () => {
      let shapesPerSec = Math.max(1000 / CONFIG.spawnRate - 0.1, 0.1);
      CONFIG.spawnRate = 1000 / shapesPerSec;
      updateUI();
    };

    document.getElementById("gravityMinus").onclick = () => {
      CONFIG.gravity = Math.max(CONFIG.gravity - 1, 1);
      updateUI();
    };

    document.getElementById("gravityPlus").onclick = () => {
      CONFIG.gravity = Math.min(CONFIG.gravity + 1, 10);
      updateUI();
    };

    updateUI();
  }
}

new GameApp();
