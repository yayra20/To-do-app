import fs from "fs";
import readlineSync from "readline-sync";
import chalk from "chalk";

const tasksFile = "./data/tasks.json";

// Load tasks if available
let tasks = [];
if (fs.existsSync(tasksFile)) {
  tasks = JSON.parse(fs.readFileSync(tasksFile, "utf-8"));
}

// Save tasks
function saveTasks() {
  fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
}

// Display task list
function displayTasks(selectedIndex) {
  console.clear();
  const width = 58; // Adjusted for perfect alignment
  const topBorder = "╔" + "═".repeat(width - 2) + "╗";
  const midBorder = "╠" + "═".repeat(width - 2) + "╣";
  const bottomBorder = "╚" + "═".repeat(width - 2) + "╝";

  console.log(chalk.cyan.bold(topBorder));
  console.log(
    chalk.cyan.bold(
      "║" +
        " TASK LIST ".padStart((width + " TASK LIST ".length) / 2).padEnd(width - 2) +
        "║"
    )
  );
  console.log(chalk.cyan.bold(midBorder));

  if (tasks.length === 0) {
    console.log(chalk.gray(`║  No tasks available.`.padEnd(width - 2) + "║"));
  } else {
    tasks.forEach((task, index) => {
      const prefix = index === selectedIndex ? ">" : " ";
      const status = task.completed ? chalk.green("[✔]") : chalk.white("[ ]");
      const taskLine = `${prefix} ${status} ${index + 1}. ${task.name}`;
      const paddedLine = `║ ${taskLine.padEnd(width - 4)} ║`;
      console.log(chalk.white(paddedLine));
    });
  }

  console.log(chalk.cyan.bold(bottomBorder));
  console.log("");
  console.log(chalk.white("Commands:"));
  console.log(chalk.white("W : Move Up"));
  console.log(chalk.white("S : Move Down"));
  console.log(chalk.white("A : Add Task"));
  console.log(chalk.white("D : Delete Task"));
  console.log(chalk.white("Enter : Toggle Complete"));
  console.log(chalk.white("Q : Quit"));
  console.log("");
  process.stdout.write(chalk.cyan("Enter command: "));
}

// Main logic
function runTaskManager() {
  let selectedIndex = 0;

  while (true) {
    displayTasks(selectedIndex);
    const command = readlineSync.keyIn("", {
      hideEchoBack: true,
      mask: "",
      limit: "wasdq\r",
    });

    switch (command.toLowerCase()) {
      case "w":
        selectedIndex = (selectedIndex - 1 + tasks.length) % tasks.length;
        break;

      case "s":
        selectedIndex = (selectedIndex + 1) % tasks.length;
        break;

      case "a": {
        const newTask = readlineSync.question(chalk.white("\nEnter new task: "));
        if (newTask.trim()) {
          tasks.push({ name: newTask.trim(), completed: false });
          saveTasks();
        }
        break;
      }

      case "d":
        if (tasks.length > 0) {
          tasks.splice(selectedIndex, 1);
          selectedIndex = Math.max(0, selectedIndex - 1);
          saveTasks();
        }
        break;

      case "\r": // Enter key
        if (tasks.length > 0) {
          tasks[selectedIndex].completed = !tasks[selectedIndex].completed;
          saveTasks();
        }
        break;

      case "q":
        console.log(chalk.cyan("\nGoodbye!"));
        return;
    }
  }
}

runTaskManager();
