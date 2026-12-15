import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import React from 'react';
const API = 'http://localhost:3001/api';
const emptyForm = { name: '', email: '' };

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [emailSearch, setEmailSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const fetchStudents = useCallback(async (search = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/students`, { params: { email: search } });
      setStudents(response.data);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Unable to load students. Is the backend running?' });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStudents(''); }, [fetchStudents]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingId === null) {
        const response = await axios.post(`${API}/students`, form);
        setMessage({ type: 'success', text: response.data.message });
      } else {
        const response = await axios.put(`${API}/students/${editingId}`, form);
        setMessage({ type: 'success', text: response.data.message });
      }
      setForm(emptyForm); setEditingId(null); await fetchStudents(emailSearch);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Operation failed. Please try again.' });
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({ name: student.name, email: student.email });
    setMessage({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      const response = await axios.delete(`${API}/students/${id}`);
      setMessage({ type: 'success', text: response.data.message });
      if (editingId === id) { setEditingId(null); setForm(emptyForm); }
      await fetchStudents(emailSearch);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Could not delete student' });
    }
  };

  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };

  return (
    <main className="page">
      <header className="header">
        <div className="eyebrow">SED-312 · ADVANCED WEB ENGINEERING · LAB #09</div>
        <h1>Student Management</h1>
        <p>Advanced CRUD operations, email search, and MySQL indexing</p>
      </header>

      <section className="panel">
        <h2>{editingId === null ? 'Add New Student' : `Update Student #${editingId}`}</h2>
        <form onSubmit={handleSubmit} className="student-form">
          <label>Full name<input required maxLength="100" value={form.name} placeholder="e.g. Abdullah Mohsin" onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email address<input required type="email" maxLength="100" value={form.email} placeholder="student@example.com" onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <div className="form-actions">
            <button className="primary" type="submit">{editingId === null ? 'Add Student' : 'Save Changes'}</button>
            {editingId !== null && <button className="secondary" type="button" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
        {message.text && <div role="alert" className={`notice ${message.type}`}>{message.text}</div>}
      </section>

      <section className="panel">
        <div className="list-heading"><div><h2>Registered Students</h2><p>{students.length} result(s)</p></div></div>
        <div className="search-row">
          <input aria-label="Search by email" value={emailSearch} placeholder="Search students by email..." onChange={e => setEmailSearch(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') fetchStudents(emailSearch); }} />
          <button className="primary" onClick={() => fetchStudents(emailSearch)}>Search</button>
          <button className="secondary" onClick={() => { setEmailSearch(''); fetchStudents(''); }}>Clear</button>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="4" className="empty">Loading students...</td></tr> : students.length === 0 ? <tr><td colSpan="4" className="empty">No students found.</td></tr> : students.map(student => (
              <tr key={student.id}><td>#{student.id}</td><td>{student.name}</td><td>{student.email}</td><td className="actions"><button className="edit" onClick={() => handleEdit(student)}>Edit</button><button className="delete" onClick={() => handleDelete(student.id)}>Delete</button></td></tr>
            ))}
          </tbody>
        </table></div>
      </section>
      <footer>Student CRUD · React + Express.js + MySQL</footer>
    </main>
  );
}
