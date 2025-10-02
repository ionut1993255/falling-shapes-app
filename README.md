# Falling Shapes App

Welcome to **Falling Shapes**, a fun and interactive web application built with **PIXI.js**.  
The app generates random shapes that fall from the top of a canvas and respond to user interactions.

## How to Run

Open file **index.html** in browser.

## Key Features

- **`Random Shape Generation`**: Generates triangles, rectangles, pentagons, hexagons, circles, ellipses, stars and
  irregular shapes.
- **`Falling Shapes`**: Shapes fall from top to bottom, masked outside the canvas area.
- **`Click Interaction`**:
    - Click on canvas to spawn shapes at the mouse position.
    - Click on a shape to remove it.
- **`Shape Stats`**: Displays total number of shapes and the total area they occupy in px².
- **`Controls`**: Adjust gravity and shapes-per-second using HTML buttons.
- **`Mobile-Friendly`**: FPS limited on mobile devices for better performance.
- **`Memory Management`**: Shapes are destroyed properly when leaving the canvas to avoid memory leaks.
- **`Responsive Design`**: The canvas and controls automatically adjust to the window and device size.

## Configuration

- **`CONFIG.gravity`**: Controls falling speed (1–10).
- **`CONFIG.spawnRate`**: Controls spawn interval in ms (0.1–1 shapes/sec).
- **`CONFIG.maxShapes`**: Maximum number of shapes on screen.

## Project Structure

- **`script.js`**: Main application logic with classes for shapes and game management.
- **`Shape`** classes: **Circle**, **Ellipse**, **Rect**, **Polygon**, **Star** and **Irregular**.
- **`ShapeFactory`**: Generates random or irregular shapes.
- **`GameApp`**: Handles rendering, shape spawning, user input and UI updates.

## Technologies Used

- **`PIXI.js`**: Graphics rendering and animation.
- **`HTML & CSS`**: Controls, layout and styling.
- **`JavaScript (ES6 / OOP)`**: Application logic.

## Demo

You can view a live demo of the project here: <a href="https://falling-shapes.netlify.app/">
`https://falling-shapes.netlify.app/`</a>.

## Conclusion

**Falling Shapes** is a lightweight and interactive demo showcasing the power of PIXI.js and object-oriented design.
Enjoy creating and interacting with shapes and customize gravity and spawn rate for different effects!
Check out the custom favicon 😉