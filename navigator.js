import fs from "fs";
import path from "path";
import readlineSync from "readline-sync";
import chalk from "chalk";

function displayDirectory(currentPath, items, filter) {
  console.clear();

  const title = `DIRECTORY: ${currentPath}`;
  const width = 58;

  const top = "╔" + "═".repeat(width) + "╗";
  const divider = "╠" + "═".repeat(width) + "╣";
  const bottom = "╚" + "═".repeat(width) + "╝";

  console.log(top);
  console.log(`║ ${title.padEnd(width - 1)}║`);
  console.log(divider);

  if (items.length === 0) {
    console.log(`║ ${"No files or folders found".padEnd(width - 1)}║`);
  } else {
    items.forEach((item, index) => {
      const icon = item.isDirectory() ? "📁" : "📄";
      const color = item.isDirectory() ? chalk.cyan : chalk.white;
      const name = item.name.length > 40 ? item.name.slice(0, 37) + "..." : item.name;
      const line = `[${index + 1}] ${icon} ${name}`;
      console.log(`║ ${color(line.padEnd(width - 1))}║`);
    });
  }

  console.log(bottom);
  console.log(`
Commands:
${chalk.green("O <number>")} → Open Folder/File
${chalk.red("D <number>")} → Delete File/Folder
${chalk.yellow("N")} → Create New Folder
${chalk.cyan("F")} → Create New File
${chalk.cyan("R <number>")} → Rename File/Folder
${chalk.cyan("S <keyword>")} → Search / Filter
${chalk.gray("C")} → Clear Filter
${chalk.cyan("..")} → Go Up One Level
${chalk.gray("Q")} → Quit
`);

  if (filter) {
    console.log(chalk.gray(`Filter active: "${filter}"`));
  }
}

function runNavigator(startPath) {
  let currentPath = startPath;
  let filter = "";

  while (true) {
    let items = fs.readdirSync(currentPath, { withFileTypes: true });
    if (filter) {
      const keyword = filter.toLowerCase();
      items = items.filter((i) => i.name.toLowerCase().includes(keyword));
    }

    displayDirectory(currentPath, items, filter);
    const input = readlineSync.question("Enter command: ").trim();

    if (input.toLowerCase() === "q") {
      console.log("Goodbye!");
      break;
    }

    if (input === "..") {
      const parent = path.dirname(currentPath);
      if (parent !== currentPath) currentPath = parent;
      continue;
    }

    if (input.toLowerCase() === "c") {
      filter = "";
      continue;
    }

    const [cmd, arg] = input.split(" ");
    const allItems = fs.readdirSync(currentPath, { withFileTypes: true });

    switch (cmd.toLowerCase()) {
      case "s": // search/filter
        filter = arg || readlineSync.question("Enter search keyword: ").trim();
        continue;

      case "o": { // open
        const index = parseInt(arg) - 1;
        if (!isNaN(index) && items[index]) {
          const target = path.join(currentPath, items[index].name);
          if (items[index].isDirectory()) currentPath = target;
          else {
            console.clear();
            console.log(chalk.green(`\n📄 ${items[index].name}\n`));
            console.log(fs.readFileSync(target, "utf8"));
            readlineSync.question("\nPress Enter to return...");
          }
        }
        break;
      }

      case "d": { // delete
        const index = parseInt(arg) - 1;
        if (!isNaN(index) && items[index]) {
          const target = path.join(currentPath, items[index].name);
          const confirm = readlineSync.question(`Are you sure you want to delete "${items[index].name}"? (y/n): `);
          if (confirm.toLowerCase() === "y") {
            if (items[index].isDirectory()) fs.rmSync(target, { recursive: true, force: true });
            else fs.unlinkSync(target);
          }
        }
        break;
      }

      case "n": { // new folder
        const folderName = readlineSync.question("Enter new folder name: ").trim();
        if (folderName) {
          fs.mkdirSync(path.join(currentPath, folderName));
        }
        break;
      }

      case "f": { // new file
        const fileName = readlineSync.question("Enter new file name (with extension): ").trim();
        if (fileName) {
          fs.writeFileSync(path.join(currentPath, fileName), "");
        }
        break;
      }

      case "r": { // rename
        const index = parseInt(arg) - 1;
        if (!isNaN(index) && items[index]) {
          const oldPath = path.join(currentPath, items[index].name);
          const newName = readlineSync.question("Enter new name: ").trim();
          if (newName) {
            const newPath = path.join(currentPath, newName);
            fs.renameSync(oldPath, newPath);
          }
        }
        break;
      }

      default:
        console.log(chalk.red("Invalid command."));
        readlineSync.question("Press Enter to continue...");
    }
  }
}

runNavigator(process.cwd());
