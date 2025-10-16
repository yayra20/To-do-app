const readline = require("readline");

let tasks = [
  { title: "Learn Bun", completed: true },
  { title: "Build a task manager", completed: false },
];

let selectedIndex = 0;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function displayTasks() {
  console.clear();
  console.log("Tasks:\n");

  if (tasks.length === 0) {
    console.log("No tasks available. Press 'A' to add a task.\n");
  } else {
    tasks.forEach((task, index) => {
      const pointer = index === selectedIndex ? ">" : " ";
      const status = task.completed ? "✓" : " ";
      console.log(`${pointer} [${status}] ${index + 1}. ${task.title}`);
    });
  }

  console.log("\nCommands: W=Up | S=Down | A=Add | D=Delete | Q=Quit | Enter=Toggle Complete");
}

function promptUser() {
  displayTasks();
  rl.question("\nEnter command: ", (input) => {
    const command = input.trim().toUpperCase();

    switch (command) {
      case "W": // Move up
        if (tasks.length) selectedIndex = selectedIndex > 0 ? selectedIndex - 1 : tasks.length - 1;
        break;
      case "S": // Move down
        if (tasks.length) selectedIndex = selectedIndex < tasks.length - 1 ? selectedIndex + 1 : 0;
        break;
      case "A": // Add task
        rl.question("Enter task title: ", (title) => {
          title = title.trim();
          if (title) tasks.push({ title, completed: false });
          selectedIndex = tasks.length - 1;
          promptUser();
        });
        return; // wait for input
      case "D": // Delete task
        if (tasks.length) {
          tasks.splice(selectedIndex, 1);
          if (selectedIndex >= tasks.length) selectedIndex = tasks.length - 1;
        }
        break;
      case "Q": // Quit
        rl.close();
        return;
      case "": // Enter toggles completion
        if (tasks[selectedIndex]) tasks[selectedIndex].completed = !tasks[selectedIndex].completed;
        break;
      default:
        console.log("Unknown command!");
    }

    promptUser();
  });
}

promptUser();

