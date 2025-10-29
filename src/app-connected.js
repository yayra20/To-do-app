import fs from "fs";
import readlineSync from "readline-sync";
import chalk from "chalk";

const DATA_FILE = "./data/tasks.json";
const INNER_WIDTH = 56; // visible characters inside the box

// --- file helpers
function ensureData() {
  if (!fs.existsSync("./data")) fs.mkdirSync("./data");
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}
function loadTasks() {
  try {
    ensureData();
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}
function saveTasks(tasks) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to save tasks:", e);
  }
}

// --- visible-length helpers (plain strings)
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
const visibleLen = (s) => stripAnsi(s).length;

// Pad a plain (uncolored) string to exact width
function padVisible(str, width) {
  const v = str.length;
  if (v >= width) return str.slice(0, width);
  return str + " ".repeat(width - v);
}

// Build a plain raw visible line and return padded visible string and index positions
function buildPaddedRawLine(prefixChar, statusChar, numStr, titleRaw) {
  // prefixChar: ">" or " "
  // statusChar: single char "✔" or " "
  // numStr: "1." etc
  // titleRaw: raw title plain text (we will trim if too long)
  // compute fixed pieces lengths
  // raw template: "<prefix> [<status>] <numStr> <title>"
  const leftParts = `${prefixChar} [${statusChar}] ${numStr} `;
  const leftLen = leftParts.length;
  const maxTitle = Math.max(0, INNER_WIDTH - leftLen);
  const safeTitle = titleRaw.length > maxTitle ? titleRaw.slice(0, maxTitle - 1) + "…" : titleRaw;
  const raw = leftParts + safeTitle;
  const padded = padVisible(raw, INNER_WIDTH);
  // compute indices for parts in the padded string (all plain)
  const statusIndex = leftParts.indexOf(statusChar) === -1 ? leftLen - (safeTitle.length + 1) : leftParts.indexOf(statusChar);
  // simpler: status char index is at leftParts.indexOf('[')+1
  const statusPos = leftParts.indexOf("[") + 1; // position inside raw where statusChar sits
  const numPos = leftParts.length - (safeTitle.length + 1) + (leftParts.indexOf(numStr) >= 0 ? leftParts.indexOf(numStr) : leftLen - safeTitle.length - numStr.length - 1);
  // Actually easier: compute exact positions directly:
  const prefixPos = 0;
  const bracketOpenPos = raw.indexOf("["); // should be 2 normally
  const statusCharPos = bracketOpenPos + 1;
  const numStartPos = raw.indexOf(numStr);
  const titleStartPos = numStartPos + numStr.length + 1; // +1 for space
  return {
    padded, // plain padded string
    positions: {
      statusCharPos,
      titleStartPos,
      titleLen: safeTitle.length,
    },
    safeTitle,
  };
}

// --- rendering
function displayTasks(tasks, selectedIndex) {
  console.clear();

  const top = "╔" + "═".repeat(INNER_WIDTH) + "╗";
  const mid = "╠" + "═".repeat(INNER_WIDTH) + "╣";
  const bottom = "╚" + "═".repeat(INNER_WIDTH) + "╝";

  console.log(chalk.cyan(top));

  // header centered
  const header = "TASK LIST";
  const leftPad = Math.floor((INNER_WIDTH - header.length) / 2);
  const headerLine = " ".repeat(leftPad) + header + " ".repeat(INNER_WIDTH - leftPad - header.length);
  console.log(chalk.cyan("║") + chalk.bold.white(headerLine) + chalk.cyan("║"));

  console.log(chalk.cyan(mid));

  if (!tasks || tasks.length === 0) {
    const empty = padVisible("No tasks available", INNER_WIDTH);
    console.log(chalk.cyan("║") + chalk.gray(empty) + chalk.cyan("║"));
  } else {
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      const prefix = i === selectedIndex ? ">" : " ";
      const statusChar = t.completed ? "✔" : " ";
      const numStr = `${i + 1}.`;
      const { padded, positions, safeTitle } = buildPaddedRawLine(prefix, statusChar, numStr, t.title);

      // Now insert colored fragments at exact positions (plain indexes)
      const leftPart = padded.slice(0, positions.statusCharPos - 1); // up to char before status
      const coloredStatus = t.completed ? chalk.greenBright(statusChar) : chalk.white(statusChar);
      const between = padded.slice(positions.statusCharPos + 1, positions.titleStartPos); // includes "] <num> "
      const titlePlain = padded.slice(positions.titleStartPos, positions.titleStartPos + positions.titleLen); // title visible chunk
      const coloredTitle = t.completed ? chalk.greenBright(titlePlain.trimEnd()) : chalk.white(titlePlain.trimEnd());
      const trailingSpaces = padded.slice(positions.titleStartPos + positions.titleLen); // remaining spaces to fill width

      // Compose: keep left/right borders cyan, entire composed content must be visible width
      const content = leftPart + "[" + coloredStatus + "]" + between.slice(1) + coloredTitle + trailingSpaces;
      console.log(chalk.cyan("║") + content + chalk.cyan("║"));
    }
  }

  console.log(chalk.cyan(bottom));
  console.log("");
  console.log(chalk.gray("Commands:"));
  console.log(chalk.gray("  W : Move Up"));
  console.log(chalk.gray("  S : Move Down"));
  console.log(chalk.gray("  A : Add Task"));
  console.log(chalk.gray("  D : Delete Task"));
  console.log(chalk.gray("  Enter : Toggle Complete"));
  console.log(chalk.gray("  Q : Quit"));
}

// --- main loop (prints colored prompt then reads plain)
function main() {
  let tasks = loadTasks();
  let selectedIndex = 0;

  while (true) {
    tasks = loadTasks();
    if (tasks.length === 0) selectedIndex = 0;
    if (selectedIndex >= tasks.length) selectedIndex = Math.max(0, tasks.length - 1);

    displayTasks(tasks, selectedIndex);

    // Print a colored prompt, then read a plain response
    process.stdout.write(chalk.cyan("\nEnter command: "));
    const cmdRaw = readlineSync.question(""); // plain input (no color codes)
    const cmd = (cmdRaw || "").trim().toUpperCase();

    if (cmd === "W") {
      if (tasks.length > 0) selectedIndex = (selectedIndex - 1 + tasks.length) % tasks.length;
    } else if (cmd === "S") {
      if (tasks.length > 0) selectedIndex = (selectedIndex + 1) % tasks.length;
    } else if (cmd === "A") {
      process.stdout.write(chalk.green("Enter new task: "));
      const title = readlineSync.question("");
      if ((title || "").trim()) {
        tasks.push({ title: title.trim(), completed: false });
        saveTasks(tasks);
        selectedIndex = tasks.length - 1;
      }
    } else if (cmd === "D") {
      if (tasks.length > 0) {
        tasks.splice(selectedIndex, 1);
        saveTasks(tasks);
        if (selectedIndex >= tasks.length) selectedIndex = Math.max(0, tasks.length - 1);
      }
    } else if (cmd === "") {
      if (tasks.length > 0) {
        tasks[selectedIndex].completed = !tasks[selectedIndex].completed;
        saveTasks(tasks);
      }
    } else if (cmd === "Q") {
      console.log("\n" + chalk.yellow("Goodbye!"));
      break;
    } else {
      console.log(chalk.red("Unknown command"));
    }
  }
}

main();
