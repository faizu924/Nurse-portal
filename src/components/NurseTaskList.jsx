import { useState, useRef, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import Modal from "./Modal";
import { useNurse } from "../context/NurseContext";
import "./NurseTaskList.css";

const PAGE = 8;

export default function NurseTaskList() {
  const { tasks, toggleTask, addTask, deleteTask, toast } = useNurse();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  /* Infinite scroll: a sentinel at the bottom of the list reveals the next batch
     (unique tasks only, taken in order from the task array) when it scrolls into view. */
  const sentinelRef = useRef(null);
  const hasMore = visible < tasks.length;
  useEffect(() => {
    const node = sentinelRef.current;
    const root = listRef.current;
    if (!node || !root || !hasMore) return undefined;
    let timer;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          setLoading(true);
          timer = setTimeout(() => {
            setVisible((v) => Math.min(v + PAGE, tasks.length));
            setLoading(false);
          }, 300);
        }
      },
      { root, rootMargin: "0px 0px 24px 0px", threshold: 0.1 }
    );
    io.observe(node);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [hasMore, loading, visible, tasks.length]);

  const submit = () => {
    if (!text.trim()) {
      setError("Please enter a task.");
      return;
    }
    addTask(text.trim());
    setVisible(tasks.length + 1);
    requestAnimationFrame(() => listRef.current && (listRef.current.scrollTop = listRef.current.scrollHeight));
    toast("Task added");
    setText("");
    setError("");
    setAdding(false);
  };

  return (
    <section className="nd-card ntl">
      <header className="card-head">
        <h3>Nurse Task List</h3>
        <button type="button" className="nd-btn outline small" onClick={() => setAdding(true)}>
          <Plus size={11} /> Add Task
        </button>
      </header>

      {tasks.length === 0 ? (
        <p className="nd-empty">All caught up. Add a task to get started.</p>
      ) : (
        <ul className="ntl-list" ref={listRef}>
          {tasks.slice(0, visible).map((t) => (
            <li key={t.id} className={t.done ? "done" : ""}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                <span>{t.text}</span>
              </label>
              <button type="button" className="ntl-del" aria-label={`Delete ${t.text}`} onClick={() => deleteTask(t.id)}>
                <Trash2 size={13} />
              </button>
            </li>
          ))}
          {hasMore && <li className="ntl-more" ref={sentinelRef}>{loading ? "Loading more tasks…" : "Scroll for more tasks"}</li>}
        </ul>
      )}

      {adding && (
        <Modal
          title="Add Task"
          onClose={() => {
            setAdding(false);
            setError("");
          }}
          width={440}
          footer={
            <>
              <button type="button" className="nd-btn ghost" onClick={() => setAdding(false)}>Cancel</button>
              <button type="button" className="nd-btn primary" onClick={submit}>Add Task</button>
            </>
          }
        >
          <div className="nd-field">
            <label htmlFor="task-text">Task</label>
            <input
              id="task-text"
              className="nd-input"
              autoFocus
              placeholder="e.g. Check Bp for Bed 104"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            {error && <span className="nd-error">{error}</span>}
          </div>
        </Modal>
      )}
    </section>
  );
}
