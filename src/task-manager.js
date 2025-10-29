import fs from "fs";
import readline from "readline";

const FILE_PATH = "./tasks.json";

// --- Load tasks from file ---
function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE_PATH, "utf8"));
  } catch {
    return [];
  }
}

// --- Save tasks to file ---
function save(tasks) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
}

let tasks = load();
let selected = 0;

function render() {
  console.clear();

  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                         TASK LIST                          ║");
  console.log("╠════════════════════════════════════════════════════════════╣");

  if (tasks.length === 0) {
    console.log("║                    No tasks yet. Add one!                   ║");
  } else {
    tasks.forEach((task, i) => {
      const indicator = i === selected ? ">" : " ";
      const status = task.completed ? "[✓]" : "[ ]";
      const line = `${indicator} ${status} ${i + 1}. ${task.name}`.padEnd(58);
      console.log(`║ ${line} ║`);
    });
  }

  console.log("╚════════════════════════════════════════════════════════════╝\n");

  console.log("Commands:");
  console.log("W : Move Up");
  console.log("S : Move Down");
  console.log("A : Add Task");
  console.log("D : Delete Task");
  console.log("Enter : Toggle Complete");
  console.log("Q : Quit\n");

  process.stdout.write("Enter command: ");
}

function main() {
  render();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.on("line", (input) => {
    const cmd = input.trim().toLowerCase();

    if (cmd === "w" && selected > 0) selected--;
    else if (cmd === "s" && selected < tasks.length - 1) selected++;
    else if (cmd === "enter" || cmd === "toggle") {
      if (tasks[selected]) tasks[selected].completed = !tasks[selected].completed;
    } else if (cmd === "d" && tasks[selected]) {
      tasks.splice(selected, 1);
      if (selected >= tasks.length) selected = tasks.length - 1;
    } else if (cmd === "a") {
      rl.question("\nType new task: ", (taskName) => {
        const name = taskName.trim();
        if (name) {
          tasks.push({ name, completed: false });
          selected = tasks.length - 1;
          save(tasks);
        }
        render();
      });
      return;
    } else if (cmd === "q") {
      save(tasks);
      console.log("\nTasks saved. Goodbye!\n");
      rl.close();
      process.exit();
    }

    save(tasks);
    render();
  });
}

main();
