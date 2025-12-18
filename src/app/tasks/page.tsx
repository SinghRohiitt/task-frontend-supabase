"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Task } from "@/types/task";
import { useRouter } from "next/navigation";

export default function TasksPage() {
  const router = useRouter();

  // task list
  const [tasks, setTasks] = useState<Task[]>([]);

  // create task
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // edit task
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  // fetch tasks
  const fetchTasks = async () => {
    try {
      const res = await api.get<Task[]>("/tasks");
      setTasks(res.data);
    } catch {
      router.push("/login");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // create task
  const createTask = async () => {
    if (!title || !description) {
      return alert("Title and description required");
    }

    await api.post("/tasks", { title, description });

    setTitle("");
    setDescription("");
    fetchTasks();
  };

  // start edit
  const startEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  // save edit
  const saveEdit = async (taskId: string) => {
    if (!editTitle || !editDescription) {
      return alert("All fields required");
    }

    await api.put(`/tasks/${taskId}`, {
      title: editTitle,
      description: editDescription,
    });

    setEditingTaskId(null);
    setEditTitle("");
    setEditDescription("");
    fetchTasks();
  };

  // cancel edit
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle("");
    setEditDescription("");
  };

  // toggle status
  const toggleStatus = async (task: Task) => {
    await api.put(`/tasks/${task.id}`, {
      status: task.status === "Pending" ? "Completed" : "Pending",
    });
    fetchTasks();
  };
  const logout = async () => {
    await api.post("/auth/logout");
    router.push("/login");
  };
  // delete task
  const deleteTask = async (id: string) => {
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">My Tasks</h1>
      <button onClick={logout} className="text-red-600 border px-3 py-1">
        Logout
      </button>
      {/* CREATE TASK */}
      <div className="space-y-2 border p-4">
        <input
          className="w-full border p-2"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="w-full border p-2"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button onClick={createTask} className="bg-black text-white px-4 py-2">
          Add Task
        </button>
      </div>

      {/* TASK LIST */}
      <ul className="space-y-3">
        {tasks.map((task) => (
          <li key={task.id} className="border p-4 space-y-2">
            {editingTaskId === task.id ? (
              <>
                {/* EDIT MODE */}
                <input
                  className="w-full border p-2"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />

                <textarea
                  className="w-full border p-2"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                />

                <div className="space-x-2">
                  <button
                    onClick={() => saveEdit(task.id)}
                    className="text-green-600"
                  >
                    Save
                  </button>
                  <button onClick={cancelEdit} className="text-gray-600">
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* VIEW MODE */}
                <div>
                  <h2 className="font-semibold">{task.title}</h2>
                  <p className="text-sm text-gray-600">{task.description}</p>
                  <span
                    className={`text-xs ${
                      task.status === "Completed"
                        ? "text-green-600"
                        : "text-orange-600"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="space-x-3">
                  <button
                    onClick={() => startEdit(task)}
                    className="text-blue-600"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => toggleStatus(task)}
                    className="text-purple-600"
                  >
                    Toggle
                  </button>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
