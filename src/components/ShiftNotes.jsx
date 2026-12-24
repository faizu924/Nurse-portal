import { useState } from "react";
import { SquarePen, Plus, Trash2 } from "lucide-react";
import Modal from "./Modal";
import { useNurse } from "../context/NurseContext";
import "./ListCards.css";

export default function ShiftNotes() {
  const { notes, setNotes, toast, uid } = useNurse();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState([]);
  const [newNote, setNewNote] = useState("");

  const open = () => {
    setDraft(notes.map((n) => ({ ...n })));
    setNewNote("");
    setEditing(true);
  };

  const addDraft = () => {
    if (!newNote.trim()) return;
    setDraft((d) => [...d, { id: uid("n"), text: newNote.trim() }]);
    setNewNote("");
  };

  const save = () => {
    const cleaned = draft.filter((n) => n.text.trim());
    setNotes(cleaned);
    toast("Shift notes updated");
    setEditing(false);
  };

  return (
    <section className="nd-card list-card">
      <header className="card-head">
        <h3 className="lg">Shift Notes</h3>
        <button type="button" className="icon-edit" aria-label="Edit shift notes" onClick={open}>
          <SquarePen size={16} />
        </button>
      </header>

      {notes.length === 0 ? (
        <p className="nd-empty">No shift notes yet. Use the edit icon to add one.</p>
      ) : (
        <ul className="bullet-list">
          {notes.map((n) => (
            <li key={n.id}>{n.text}</li>
          ))}
        </ul>
      )}

      {editing && (
        <Modal
          title="Edit Shift Notes"
          subtitle="Add, change or remove notes for this shift."
          onClose={() => setEditing(false)}
          footer={
            <>
              <button type="button" className="nd-btn ghost" onClick={() => setEditing(false)}>Cancel</button>
              <button type="button" className="nd-btn primary" onClick={save}>Save notes</button>
            </>
          }
        >
          <ul className="edit-list">
            {draft.map((n) => (
              <li key={n.id}>
                <input
                  className="nd-input"
                  value={n.text}
                  aria-label="Note text"
                  onChange={(e) => setDraft((d) => d.map((x) => (x.id === n.id ? { ...x, text: e.target.value } : x)))}
                />
                <button type="button" className="row-del" aria-label="Delete note" onClick={() => setDraft((d) => d.filter((x) => x.id !== n.id))}>
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
          <div className="add-row">
            <input
              className="nd-input"
              placeholder="Write a new note"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addDraft()}
            />
            <button type="button" className="nd-btn ghost" onClick={addDraft}>
              <Plus size={14} /> Add
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
