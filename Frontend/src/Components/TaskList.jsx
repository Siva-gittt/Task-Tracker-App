import React from "react";

function TaskList({ tasks, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return <p className="no-tasks">No tasks found.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((item) => (
        <div className="task-card" key={item._id}>
          <div className="task-card-top">
            <h3>{item.title}</h3>

            <span className={`priority ${item.priority}`}>{item.priority}</span>
          </div>

          <p>{item.description || "No description"}</p>

          <div className="task-details">
            <span className={`status ${item.status}`}>{item.status}</span>

            <span>
              Due:{" "}
              {item.dueDate
                ? new Date(item.dueDate).toLocaleDateString()
                : "Not set"}
            </span>
          </div>

          <div className="task-actions">
            <button className="edit-btn" onClick={() => onEdit(item)}>
              Edit
            </button>

            <button className="delete-btn" onClick={() => onDelete(item._id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default TaskList;
