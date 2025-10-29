import fs from "fs";
import readlineSync from "readline-sync";
import chalk from "chalk";

const dataPath = "./data/tasks.json";

// Load tasks
function loadTasks() {
  if (!fs.existsSync(dataPath)) return [];
  try {
    const data = fs.readFileSync(dataPath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save tasks
function saveTasks(tasks) {
  fs.writeFileSync(dataPath, JSON.stringify(tasks, null, 2));
}

// Display tasks
function displayTasks(tasks) {
  console.clear();
  console.log(chalk.cyan("╔══════════════════════════════════════════════════════════╗"));
  console.log(chalk.cyan("║                         TASK LIST                        ║"));
  console.log(chalk.cyan("╠══════════════════════════════════════════════════════════╣"));

  if (tasks.length === 0) {
    console.log(chalk.yellow("║                  No tasks available                      ║"));
  } else {
    tasks.forEach((task, i) => {
      const status = task.completed ? chalk.green("✔") : chalk.red(" ");
      const line = `║  [${status}] ${i + 1}. ${task.title.padEnd(45)}║`;
      console.log(line);
    });
  }

  console.log(chalk.cyan("╚══════════════════════════════════════════════════════════╝"));
  console.log("");
  console.log("Commands:");
  console.log("W : Move Up");
  console.log("S : Move Down");
  console.log("A : Add Task");
  console.log("D : Delete Task");
  console.log("Enter : Toggle Complete");
  console.log("Q : Quit");
  process.stdout.write(chalk.cyan("\nEnter command: "));
}

function main() {
  let tasks = loadTasks();
  let selected = 0;

  while (true) {
    displayTasks(tasks);
    const command = readlineSync.keyIn("", { hideEchoBack: true, mask: "", limit: "wsadq\r" });

    if (command === "q") {
      console.log("\nGoodbye!");
      break;
    }

    if (command === "w" && selected > 0) selected--;
    if (command === "s" && selected < tasks.length - 1) selected++;

    if (command === "a") {
      const title = readlineSync.question("Enter new task: ");
      if (title.trim()) {
        tasks.push({ title, completed: false });
        saveTasks(tasks);
      }
    }

    if (command === "d" && tasks[selected]) {
      tasks.splice(selected, 1);
      saveTasks(tasks);
    }

    if (command === "\r" && tasks[selected]) {
      tasks[selected].completed = !tasks[selected].completed;
      saveTasks(tasks);
    }
  }
}

main();
