import { Hono } from 'hono';
import { serve } from 'bun';
import { cors } from 'hono/cors';

// Use JSON file storage for now (simulates MySQL)
import { promises as fs } from 'fs';
const DATA_FILE = './data/tasks.json';

const app = new Hono();
app.use('*', cors());

async function readTasks() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// Get all tasks
app.get('/tasks', async (c) => {
  const tasks = await readTasks();
  return c.json(tasks);
});

// Add a new task
app.post('/tasks', async (c) => {
  const body = await c.req.json();
  const tasks = await readTasks();
  const newTask = {
    id: Date.now(),
    title: body.title || 'Untitled Task',
    completed: false,
  };
  tasks.push(newTask);
  await writeTasks(tasks);
  return c.json(newTask);
});

// Delete a task
app.delete('/tasks/:id', async (c) => {
  const id = Number(c.req.param('id'));
  let tasks = await readTasks();
  tasks = tasks.filter(t => t.id !== id);
  await writeTasks(tasks);
  return c.json({ success: true });
});

// Toggle task completion
app.patch('/tasks/:id/toggle', async (c) => {
  const id = Number(c.req.param('id'));
  const tasks = await readTasks();
  const task = tasks.find(t => t.id === id);
  if (task) task.completed = !task.completed;
  await writeTasks(tasks);
  return c.json(task || { error: 'Not found' });
});

// Start server
serve({
  fetch: app.fetch,
  port: 3000,
});

console.log('🚀 Server running at http://localhost:3000');
