import fs from "fs";
import path from "path";

const FILE_PATH = path.resolve("tasks.json");

// Test data to save
const tasks = [
  { name: "Learn Bun", completed: false },
  { name: "Build a task manager", completed: true },
];

try {
  // Save the file
  fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2), "utf8");
  console.log("✅ File saved successfully at:", FILE_PATH);

  // Read it back
  const data = fs.readFileSync(FILE_PATH, "utf8");
  console.log("📂 File content:\n", data);
} catch (err) {
  console.error("⚠️ Error writing/reading file:", err);
}
