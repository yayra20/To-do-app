import readlineSync from "readline-sync";
import fs from "fs";

// Path to local data file
const filePath = "./data/tasks.json";

// Load tasks from file (or start empty if not found)
function loadTasks() {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([]));
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error loading tasks:", error);
    return [];
  }
}

// Save tasks to file
function saveTasks(tasks) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error("Error saving tasks:", error);
  }
}

// Display the list of tasks
function displayTasks(tasks) {
  console.clear();
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                         TASK LIST                          ║");
  console.log("╠════════════════════════════════════════════════════════════╣");

  if (tasks.length === 0) {
    console.log("║                    No tasks available                      ║");
  } else {
    tasks.forEach((task, i) => {
      const status = task.completed ? "✔" : " ";
      console.log(`║  [${status}] ${i + 1}. ${task.title.padEnd(50)}║`);
    });
  }

  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("\nCommands:");
  console.log("W : Move Up");
  console.log("S : Move Down");
  console.log("A : Add Task");
  console.log("D : Delete Task");
  console.log("Enter : Toggle Complete");
  console.log("Q : Quit");
}

// Main loop
function main() {
  let tasks = loadTasks();
  let running = true;

  while (running) {
    displayTasks(tasks);
    const command = readlineSync.question("Enter command: ").trim().toUpperCase();

    switch (command) {
      case "A": {
        const title = readlineSync.question("Enter new task: ").trim();
        if (title) {
          tasks.push({ title, completed: false });
          saveTasks(tasks);
        }
        break;
      }

      case "D": {
        const num = readlineSync.questionInt("Enter task number to delete: ");
        if (num > 0 && num <= tasks.length) {
          tasks.splice(num - 1, 1);
          saveTasks(tasks);
        } else {
          console.log("Invalid task number!");
          readlineSync.question("Press Enter to continue...");
        }
        break;
      }

      case "": { // ENTER key toggles completion
        const num = readlineSync.questionInt("Enter task number to toggle: ");
        if (num > 0 && num <= tasks.length) {
          tasks[num - 1].completed = !tasks[num - 1].completed;
          saveTasks(tasks);
        } else {
          console.log("Invalid task number!");
          readlineSync.question("Press Enter to continue...");
        }
        break;
      }

      case "Q":
        running = false;
        console.log("Goodbye!");
        break;

      default:
        console.log("Unknown command!");
        readlineSync.question("Press Enter to continue...");
    }
  }
}

main();
