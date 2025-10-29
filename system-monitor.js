import os from "os";
import chalk from "chalk";

function formatLine(label, value, width = 25) {
  const spacing = " ".repeat(Math.max(1, width - label.length));
  return `${chalk.white(label)}${spacing}${chalk.white(value)}`;
}

function displaySystemMonitor() {
  console.clear();

  console.log(chalk.cyan.bold("\n=== SYSTEM MONITOR ===\n"));

  const uptimeHours = Math.floor(os.uptime() / 3600);
  const uptimeMinutes = Math.floor((os.uptime() % 3600) / 60);
  const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
  const freeMem = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);

  console.log(formatLine("Operating System:", `${os.type()} ${os.release()}`));
  console.log(formatLine("Architecture:", os.arch()));
  console.log(formatLine("CPU Cores:", os.cpus().length));
  console.log(formatLine("Total Memory:", `${totalMem} GB`));
  console.log(formatLine("Free Memory:", `${freeMem} GB`));
  console.log(formatLine("System Uptime:", `${uptimeHours} hrs ${uptimeMinutes} mins`));
  console.log(formatLine("Host Name:", os.hostname()));

  console.log("\nPress Q to quit.\n");
}

// Run monitor once
displaySystemMonitor();

// Exit on Q key press
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.on("data", (key) => {
  if (key.toString().toLowerCase() === "q") {
    console.clear();
    console.log(chalk.cyan("Goodbye!\n"));
    process.exit();
  }
});
