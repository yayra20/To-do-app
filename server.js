import { serve } from "bun";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "your_mysql_password", // replace this with your MySQL password
  database: "tasks_db",
});

serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);

    if (req.method === "GET" && url.pathname === "/tasks") {
      const [rows] = await connection.query("SELECT * FROM tasks");
      return new Response(JSON.stringify(rows), { headers: { "Content-Type": "application/json" } });
    }

    if (req.method === "POST" && url.pathname === "/tasks") {
      const { title } = await req.json();
      await connection.query("INSERT INTO tasks (title, completed) VALUES (?, ?)", [title, false]);
      return new Response(JSON.stringify({ message: "Task added" }), { status: 201 });
    }

    if (req.method === "PUT" && url.pathname.startsWith("/tasks/")) {
      const id = url.pathname.split("/")[2];
      const { completed } = await req.json();
      await connection.query("UPDATE tasks SET completed=? WHERE id=?", [completed, id]);
      return new Response(JSON.stringify({ message: "Task updated" }));
    }

    if (req.method === "DELETE" && url.pathname.startsWith("/tasks/")) {
      const id = url.pathname.split("/")[2];
      await connection.query("DELETE FROM tasks WHERE id=?", [id]);
      return new Response(JSON.stringify({ message: "Task deleted" }));
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log("🚀 Server running on http://localhost:3000");
