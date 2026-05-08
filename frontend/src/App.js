﻿import { useEffect, useState } from "react";
import io from "socket.io-client";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./styles.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
const SOCKET_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000/api"
).replace("/api", "");

const CONTRACT_TYPES = [
  "CDI",
  "CDD",
  "Stage",
  "Intérim",
  "Consultant",
  "Apprentissage",
];

const ICONS = {
  home: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  profile: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
  contracts: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  settings: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>),
  addEmployee: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>),
  absenteeism: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>),
  attendance: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>),
  employeesList: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>),
  notifications: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>),
  refresh: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>),
  logout: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  menu: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>),
};

const RH_TABS = [
  {
    id: "addEmployee",
    label: "Ajouter un employé",
    shortLabel: "Ajouter",
    icon: ICONS.addEmployee,
    title: "RH - Ajouter un employé",
  },
  {
    id: "absenteeism",
    label: "Rapport absentéisme",
    shortLabel: "Absences",
    icon: ICONS.absenteeism,
    title: "RH - Rapport absentéisme",
  },
  {
    id: "attendance",
    label: "Pointage",
    shortLabel: "Pointage",
    icon: ICONS.attendance,
    title: "RH - Pointage",
  },
  {
    id: "employeesList",
    label: "Liste des employés",
    shortLabel: "Employés",
    icon: ICONS.employeesList,
    title: "RH - Liste des employés",
  },
];

// Top-level component so React doesn't remount it on every App re-render
function EmployeeFormFields({
  form,
  setForm,
  file,
  setFile,
  previewUrl,
  setPreviewUrl,
  editingId,
  employees,
  cancelEdit,
}) {
  return (
    <>
      <div className="form-section-title">Informations générales</div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Nom complet *</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Prénom Nom"
            required
          />
        </div>
        <div>
          <label className="form-label">Email professionnel</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="email@entreprise.com"
          />
        </div>
      </div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Poste *</label>
          <input
            className="input"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            placeholder="Ex: Développeur"
            required
          />
        </div>
        <div>
          <label className="form-label">Département</label>
          <input
            className="input"
            value={form.dept}
            onChange={(e) => setForm({ ...form, dept: e.target.value })}
            placeholder="Ex: Informatique"
          />
        </div>
      </div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Salaire (FCFA)</label>
          <input
            className="input"
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            placeholder="Ex: 500000"
          />
        </div>
        <div>
          <label className="form-label">Type de contrat</label>
          <select
            className="input"
            value={form.contractType}
            onChange={(e) => setForm({ ...form, contractType: e.target.value })}
          >
            <option value="">— Sélectionner —</option>
            {CONTRACT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="form-section-title" style={{ marginTop: 16 }}>
        Informations personnelles
      </div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Sexe</label>
          <select
            className="input"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          >
            <option value="">— Sélectionner —</option>
            <option value="Masculin">Masculin</option>
            <option value="Féminin">Féminin</option>
          </select>
        </div>
        <div>
          <label className="form-label">Téléphone</label>
          <input
            className="input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Ex: +225 07 07 07 07"
          />
        </div>
      </div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Date de naissance</label>
          <input
            className="input"
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
          />
        </div>
        <div>
          <label className="form-label">Lieu de naissance</label>
          <input
            className="input"
            value={form.birthPlace}
            onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
            placeholder="Ex: Abidjan"
          />
        </div>
      </div>
      <div>
        <label className="form-label">Lieu d'habitation</label>
        <input
          className="input"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          placeholder="Ex: Cocody, Abidjan"
        />
      </div>
      <div className="form-section-title" style={{ marginTop: 16 }}>
        Congés et permissions
      </div>
      <div className="form-row-2">
        <div>
          <label className="form-label">Jours de congé annuel autorisés</label>
          <input
            className="input"
            type="number"
            value={form.annualLeaveAllowed || 22}
            onChange={(e) =>
              setForm({
                ...form,
                annualLeaveAllowed: parseInt(e.target.value) || 22,
              })
            }
            min="0"
            max="120"
          />
        </div>
        <div>
          <label className="form-label">Jours de permission autorisés</label>
          <input
            className="input"
            type="number"
            value={form.permissionDaysAllowed || 5}
            onChange={(e) =>
              setForm({
                ...form,
                permissionDaysAllowed: parseInt(e.target.value) || 5,
              })
            }
            min="0"
            max="30"
          />
        </div>
      </div>
      <div className="form-section-title" style={{ marginTop: 16 }}>
        Photo de profil
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input
          className="file"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files[0];
            setFile(f);
            if (f) setPreviewUrl(URL.createObjectURL(f));
          }}
        />
        {previewUrl ? (
          <img src={previewUrl} className="img-preview" alt="preview" />
        ) : editingId &&
          employees.find((x) => x.id === editingId)?.profileImage ? (
          <img
            src={`${API.replace("/api", "")}${employees.find((x) => x.id === editingId).profileImage}`}
            className="img-preview"
            alt="current"
          />
        ) : (
          <div
            style={{
              width: 96,
              height: 96,
              background: "#f1f5f9",
              borderRadius: 8,
            }}
          />
        )}
      </div>
      <div
        style={{ gridColumn: "1/-1", display: "flex", gap: 8, marginTop: 8 }}
      >
        <button className="btn btn-primary" type="submit">
          {editingId ? "Mettre à jour" : "Enregistrer"}
        </button>
        {editingId && (
          <button type="button" className="btn" onClick={cancelEdit}>
            Annuler
          </button>
        )}
      </div>
    </>
  );
}

function App() {
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [name, setName] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [register, setRegister] = useState({
    email: "",
    password: "",
    name: "",
    role: "employee",
  });
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [employees, setEmployees] = useState([]);
  const [employeeRecord, setEmployeeRecord] = useState(null);
  const [profEditOpen, setProfEditOpen] = useState(false);
  const [profEditForm, setProfEditForm] = useState({ name: "", phone: "", address: "", birthDate: "", birthPlace: "", gender: "" });
  const [profEditFile, setProfEditFile] = useState(null);
  const [profEditPreview, setProfEditPreview] = useState(null);
  const [profEditLoading, setProfEditLoading] = useState(false);
  const [profEditError, setProfEditError] = useState("");
  const [form, setForm] = useState({
    name: "",
    position: "",
    dept: "",
    salary: "",
    email: "",
    birthDate: "",
    birthPlace: "",
    contractType: "",
    phone: "",
    address: "",
    gender: "",
    annualLeaveAllowed: 22,
    permissionDaysAllowed: 5,
  });
  const [editingId, setEditingId] = useState(null);
  const [file, setFile] = useState(null);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [attendanceForm, setAttendanceForm] = useState({
    employeeId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
    hoursWorked: 8,
  });
  const [attendanceRange, setAttendanceRange] = useState(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const lastDay = String(new Date(y, d.getMonth() + 1, 0).getDate()).padStart(
      2,
      "0",
    );
    return {
      startDate: `${y}-${m}-01`,
      endDate: `${y}-${m}-${lastDay}`,
    };
  });
  const [attendanceReport, setAttendanceReport] = useState([]);
  const [myAttendance, setMyAttendance] = useState({
    totals: { presentDays: 0, absentDays: 0, workedHours: 0 },
    rows: [],
  });
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  // Employee dashboard
  const [empTab, setEmpTab] = useState("home"); // home | profile | contracts | settings
  const [rhTab, setRhTab] = useState("addEmployee"); // addEmployee | absenteeism | attendance | employeesList
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [contracts, setContracts] = useState([]);
  const [settingsForm, setSettingsForm] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [pwdForm, setPwdForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [leaveAvailable, setLeaveAvailable] = useState(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [tempPassword, setTempPassword] = useState("");

  // Toast helper
  function pushToast(message, type = "info", duration = 3000) {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), duration);
  }

  // Registration handler
  async function handleRegister(e) {
    e.preventDefault();
    setRegisterError("");
    if (!register.email || !register.password || !register.name) {
      setRegisterError("Tous les champs sont requis");
      return;
    }
    setRegisterLoading(true);
    try {
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        if (data.token) {
          const normalizedRole = String(register.role || "employee")
            .trim()
            .toLowerCase();
          setToken(data.token);
          setRole(normalizedRole === "hr" ? "rh" : normalizedRole);
          setName(register.name);
          pushToast("Compte créé et connecté", "success");
        } else {
          pushToast("Compte créé, vous pouvez vous connecter", "success");
          setRegisterError("");
        }

        setRegister({
          email: "",
          password: "",
          name: "",
          role: "employee",
        });
      } else {
        setRegisterError(data.message || "Erreur lors de l'inscription");
      }
    } catch {
      setRegisterError("Serveur indisponible. Réessayez dans un instant.");
    } finally {
      setRegisterLoading(false);
    }
  }

  // Login handler
  async function handleLogin(e) {
    e.preventDefault();
    if (!login.email || !login.password) {
      pushToast("Email et mot de passe requis", "error");
      return;
    }
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login),
    });
    if (res.ok) {
      const data = await res.json();
      const normalizedRole = String(data.role || "")
        .trim()
        .toLowerCase();
      setToken(data.token);
      setRole(normalizedRole === "hr" ? "rh" : normalizedRole);
      setName(data.name);
      setLogin({ email: "", password: "" });
      pushToast("Connecté", "success");
    } else {
      const err = await res.json();
      pushToast(err.message || "Erreur de connexion", "error");
    }
  }

  // WebSocket real-time sync (only on localhost, polling handles production)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const isLocal = window.location.hostname === "localhost";
    if (!isLocal) return; // On production, polling interval handles sync

    const socket = io(SOCKET_URL, {
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionDelay: 3000,
      reconnectionDelayMax: 10000,
      reconnectionAttempts: 3,
      timeout: 20000,
    });

    socket.on("connect_error", () => {
      // Silent - fallback to polling interval
    });

    socket.on("employeeAdded", (employee) => {
      setEmployees((prev) => [...prev, employee]);
    });

    socket.on("employeeUpdated", (employee) => {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === employee.id ? employee : emp)),
      );
      if (employeeRecord && employeeRecord.id === employee.id) {
        setEmployeeRecord(employee);
      }
    });

    socket.on("employeeDeleted", (data) => {
      setEmployees((prev) => prev.filter((emp) => emp.id !== data.id));
    });

    socket.on("leaveStatusChanged", () => {
      fetchLeaveAvailable();
      fetchLeaves();
    });

    return () => socket.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load data after login
  useEffect(() => {
    if (token && role) {
      fetchEmployees();
      fetchLeaves();
      if (role === "rh" || role === "admin" || role === "manager") {
        fetchAttendanceReport();
      }
      if (role === "employee") {
        fetchNotifications();
        fetchContracts();
        fetchLeaveAvailable();
        fetchMyAttendance();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, role]);

  // Auto-refresh employees on all devices (every 30 seconds for RH, 60 for employees)
  useEffect(() => {
    if (!token || !role) return;

    const interval = setInterval(
      () => {
        fetchEmployees();
        if (role === "rh" || role === "admin" || role === "manager") {
          fetchAttendanceReport();
        }
        if (role === "employee") {
          fetchMyAttendance();
          fetchLeaveAvailable();
          fetchNotifications();
          fetchContracts();
          fetchLeaves();
        }
      },
      role === "rh" || role === "admin" ? 30000 : 60000,
    );

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, role]);

  async function fetchEmployees() {
    if (!token) return;
    if (role === "employee") {
      const res = await fetch(`${API}/employees/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });
      if (res.ok) {
        const data = await res.json();
        setEmployeeRecord(data);
        setEmployees([data]);
        setSettingsForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } else {
        setEmployeeRecord(null);
        setEmployees([]);
      }
    } else {
      const res = await fetch(`${API}/employees`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });
      if (res.ok) setEmployees(await res.json());
    }
  }

  async function fetchNotifications() {
    const res = await fetch(`${API}/notifications`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) setNotifications(await res.json());
  }

  async function fetchContracts() {
    const res = await fetch(`${API}/contracts/my`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) setContracts(await res.json());
  }

  async function fetchLeaveAvailable() {
    if (!token) return;
    const res = await fetch(`${API}/leaves/available`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) {
      const data = await res.json();
      setLeaveAvailable(data);
    }
  }

  async function markAllNotifRead() {
    await fetch(`${API}/notifications/read-all`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((n) => n.map((x) => ({ ...x, isRead: 1 })));
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const isRhWorkspace = role === "rh" || role === "admin";
  const currentRhTitle =
    RH_TABS.find((tab) => tab.id === rhTab)?.title || "RH - Tableau de bord";
  const todayLabel = new Date().toLocaleDateString("fr-FR");
  const annualAvailable = leaveAvailable?.annualLeaveAvailable ?? 52;
  const permissionAvailable = leaveAvailable?.permissionDaysAvailable ?? 10;
  const activeContracts = contracts.filter((c) => c.isActive).length;
  const personalIndex = Math.max(
    45,
    Math.min(
      98,
      72 +
        (myAttendance?.totals?.presentDays || 0) -
        (myAttendance?.totals?.absentDays || 0) * 2,
    ),
  );

  function resetForm() {
    setForm({
      name: "",
      position: "",
      dept: "",
      salary: "",
      email: "",
      birthDate: "",
      birthPlace: "",
      contractType: "",
      phone: "",
      address: "",
      gender: "",
      annualLeaveAllowed: 22,
      permissionDaysAllowed: 5,
    });
    setFile(null);
    setPreviewUrl(null);
  }

  async function handleAddEmployee(e) {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") data.append(k, v);
    });
    if (file) data.append("profilePicture", file);
    const res = await fetch(`${API}/employees`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: data,
    });
    if (res.ok) {
      pushToast("Employé ajouté", "success");
      resetForm();
      fetchEmployees();
    } else {
      const err = await res.json();
      pushToast("Erreur: " + (err.message || "erreur"), "error");
    }
  }

  async function handleUpdateEmployee(e) {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== undefined && v !== null) data.append(k, v);
    });
    if (file) data.append("profilePicture", file);
    const res = await fetch(`${API}/employees/${editingId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: data,
    });
    if (res.ok) {
      pushToast("Employé mis à jour", "success");
      cancelEdit();
      fetchEmployees();
    } else {
      const err = await res.json();
      pushToast("Erreur: " + (err.message || "erreur"), "error");
    }
  }

  function handleEditClick(emp) {
    setEditingId(emp.id);
    setForm({
      name: emp.name || "",
      position: emp.position || "",
      dept: emp.dept || "",
      salary: emp.salary !== null ? emp.salary : "",
      email: emp.email || "",
      birthDate: emp.birthDate || "",
      birthPlace: emp.birthPlace || "",
      contractType: emp.contractType || "",
      phone: emp.phone || "",
      address: emp.address || "",
      gender: emp.gender || "",
      annualLeaveAllowed: emp.annualLeaveAllowed || 22,
      permissionDaysAllowed: emp.permissionDaysAllowed || 5,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    setModal({
      title: "Supprimer employé",
      message: "Confirmer la suppression de cet employé ?",
      async onConfirm() {
        setModal(null);
        const res = await fetch(`${API}/employees/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          pushToast("Employé supprimé", "success");
          fetchEmployees();
        } else {
          const err = await res.json();
          pushToast(
            "Erreur suppression: " + (err.message || "erreur"),
            "error",
          );
        }
      },
      onCancel() {
        setModal(null);
      },
    });
  }

  function cancelEdit() {
    setEditingId(null);
    resetForm();
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    const res = await fetch(`${API}/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      pushToast("Profil mis à jour", "success");
      fetchEmployees();
    } else pushToast("Erreur lors de la mise à jour", "error");
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (!pwdForm.current || !pwdForm.next) {
      pushToast("Remplissez tous les champs", "error");
      return;
    }
    if (pwdForm.next !== pwdForm.confirm) {
      pushToast("Les mots de passe ne correspondent pas", "error");
      return;
    }
    const res = await fetch(`${API}/change-password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword: pwdForm.current,
        newPassword: pwdForm.next,
      }),
    });
    if (res.ok) {
      pushToast("Mot de passe modifié", "success");
      setPwdForm({ current: "", next: "", confirm: "" });
    } else {
      const err = await res.json();
      pushToast("Erreur: " + (err.message || "erreur"), "error");
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault();
    if (!forgotEmail) {
      pushToast("Entrez votre adresse email", "error");
      return;
    }
    const res = await fetch(`${API}/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: forgotEmail }),
    });
    const data = await res.json();
    if (res.ok) {
      setTempPassword(data.tempPassword || "");
    } else {
      pushToast(data.message || "Erreur lors de la réinitialisation", "error");
    }
  }

  async function fetchLeaves() {
    if (!token) return;
    const endpoint = role === "employee" ? `${API}/leaves/my` : `${API}/leaves`;
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) setLeaves(await res.json());
  }

  function openProfEdit() {
    if (!employeeRecord) return;
    setProfEditForm({
      name: employeeRecord.name || "",
      phone: employeeRecord.phone || "",
      address: employeeRecord.address || "",
      birthDate: employeeRecord.birthDate || "",
      birthPlace: employeeRecord.birthPlace || "",
      gender: employeeRecord.gender || "",
    });
    setProfEditFile(null);
    setProfEditPreview(null);
    setProfEditError("");
    setProfEditOpen(true);
  }

  async function saveProfileEdit(e) {
    e.preventDefault();
    setProfEditLoading(true);
    setProfEditError("");
    const fd = new FormData();
    Object.entries(profEditForm).forEach(([k, v]) => fd.append(k, v));
    if (profEditFile) fd.append("profilePicture", profEditFile);
    try {
      const res = await fetch(`${API}/employees/me/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Erreur serveur");
      if (json.data) setEmployeeRecord(json.data);
      setProfEditOpen(false);
    } catch (err) {
      setProfEditError(err.message);
    } finally {
      setProfEditLoading(false);
    }
  }

  async function fetchAttendanceReport() {
    if (!token) return;
    const params = new URLSearchParams({
      startDate: attendanceRange.startDate,
      endDate: attendanceRange.endDate,
    });
    const res = await fetch(`${API}/attendance/report?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) {
      const data = await res.json();
      setAttendanceReport(data.data || []);
    }
  }

  async function markAttendance(e) {
    e.preventDefault();
    if (!attendanceForm.employeeId || !attendanceForm.date) {
      pushToast("Sélectionnez un employé et une date", "error");
      return;
    }
    const res = await fetch(`${API}/attendance/mark`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        employeeId: Number(attendanceForm.employeeId),
        date: attendanceForm.date,
        status: attendanceForm.status,
        hoursWorked:
          attendanceForm.status === "PRESENT"
            ? Number(attendanceForm.hoursWorked || 8)
            : 0,
      }),
    });

    if (res.ok) {
      pushToast("Pointage enregistré", "success");
      fetchAttendanceReport();
    } else {
      const err = await res.json();
      pushToast(err.message || "Erreur lors du pointage", "error");
    }
  }

  async function fetchMyAttendance() {
    if (!token) return;
    const res = await fetch(`${API}/attendance/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });
    if (res.ok) {
      setMyAttendance(await res.json());
    } else {
      setMyAttendance({
        totals: { presentDays: 0, absentDays: 0, workedHours: 0 },
        rows: [],
      });
    }
  }

  async function approveLeave(id) {
    const res = await fetch(`${API}/leaves/${id}/approve`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      pushToast("Demande approuvée", "success");
      fetchLeaves();
    } else {
      const err = await res.json();
      pushToast("Erreur approbation: " + (err.message || "erreur"), "error");
    }
  }

  async function rejectLeave(id) {
    const res = await fetch(`${API}/leaves/${id}/reject`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      pushToast("Demande rejetée", "success");
      fetchLeaves();
    } else {
      const err = await res.json();
      pushToast("Erreur rejet: " + (err.message || "erreur"), "error");
    }
  }

  if (!token) {
    if (showRegister) {
      return (
        <div className="auth-bg">
          <div className="auth-card">
            <div className="auth-logo">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                <rect width="36" height="36" rx="10" fill="#2563eb" />
                <path
                  d="M10 26v-2a6 6 0 0112 0v2"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="18" cy="14" r="4" stroke="#fff" strokeWidth="2.2" />
              </svg>
              <span className="auth-logo-text">HRSuite</span>
            </div>
            <h2 className="auth-title">Créer un compte</h2>
            <p className="auth-subtitle">Rejoignez votre équipe RH</p>
            <form onSubmit={handleRegister} className="auth-form">
              <div className="auth-field">
                <label className="auth-label">Nom complet</label>
                <input
                  className="auth-input"
                  value={register.name}
                  onChange={(e) =>
                    setRegister({ ...register, name: e.target.value })
                  }
                  placeholder="Jean Dupont"
                  autoComplete="name"
                />
              </div>
              <div className="auth-field">
                <label className="auth-label">Adresse email</label>
                <input
                  className="auth-input"
                  value={register.email}
                  onChange={(e) =>
                    setRegister({ ...register, email: e.target.value })
                  }
                  type="email"
                  placeholder="jean@entreprise.com"
                  autoComplete="email"
                />
              </div>
              <div className="auth-field">
                <label className="auth-label">Mot de passe</label>
                <input
                  className="auth-input"
                  value={register.password}
                  onChange={(e) =>
                    setRegister({ ...register, password: e.target.value })
                  }
                  type="password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
              {registerError && (
                <div className="auth-error">{registerError}</div>
              )}
              <button
                className="auth-btn"
                type="submit"
                disabled={registerLoading}
              >
                {registerLoading ? "Création en cours..." : "Créer mon compte"}
              </button>
              <button
                type="button"
                className="auth-link"
                onClick={() => {
                  setRegisterError("");
                  setShowRegister(false);
                }}
              >
                Déjà un compte ? <strong>Se connecter</strong>
              </button>
            </form>
          </div>
          <div className="toasts" aria-live="polite">
            {toasts.map((t) => (
              <div key={t.id} className={`toast ${t.type}`}>
                {t.message}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="auth-bg">
        <div className="auth-card">
          <div className="auth-logo">
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <rect width="36" height="36" rx="10" fill="#2563eb" />
              <path
                d="M10 26v-2a6 6 0 0112 0v2"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="18" cy="14" r="4" stroke="#fff" strokeWidth="2.2" />
            </svg>
            <span className="auth-logo-text">HRSuite</span>
          </div>
          <h2 className="auth-title">Bienvenue </h2>
          <p className="auth-subtitle">Connectez-vous à votre espace RH</p>
          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label className="auth-label">Adresse email</label>
              <input
                className="auth-input"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
                type="email"
                placeholder="admin@insuite.ci"
                autoComplete="email"
              />
            </div>
            <div className="auth-field">
              <label className="auth-label">Mot de passe</label>
              <div className="auth-input-wrap">
                <input
                  className="auth-input"
                  value={login.password}
                  onChange={(e) =>
                    setLogin({ ...login, password: e.target.value })
                  }
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Afficher/masquer le mot de passe"
                >
                  {showPassword ? "Cacher" : "Voir"}
                </button>
              </div>
            </div>
            <div className="auth-forgot">
              <button
                type="button"
                className="auth-link-sm"
                onClick={() => setShowForgotModal(true)}
              >
                Mot de passe oublié ?
              </button>
            </div>
            <button className="auth-btn" type="submit">
              Se connecter
            </button>
            <button
              type="button"
              className="auth-link"
              onClick={() => {
                setRegisterError("");
                setShowRegister(true);
              }}
            >
              Pas encore de compte ? <strong>Créer un compte</strong>
            </button>
          </form>
        </div>
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`}>
              {t.message}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // —— Main app ——
  return (
    <div className={`app${isIOS ? " ios-device" : ""}`}>
      {/* Mobile topbar */}
      <div className="mobile-topbar">
        <div className="brand">
          <svg width="22" height="22" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="9" fill="#4f46e5"/>
            <path d="M10 26v-2a6 6 0 0112 0v2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
            <circle cx="18" cy="14" r="4" stroke="#fff" strokeWidth="2.2"/>
          </svg>
          HRSuite
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {role === "employee" && (
            <button
              className="notif-btn"
              onClick={() => {
                setNotifOpen((o) => !o);
                if (!notifOpen) fetchNotifications();
              }}
              aria-label="Notifications"
            >
              
              {unreadCount > 0 && (
                <span className="notif-badge">{unreadCount}</span>
              )}
            </button>
          )}
          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
      )}
      <aside className={`sidebar${menuOpen ? " sidebar-open" : ""}`}>
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="9" fill="#4f46e5"/>
            <path d="M10 26v-2a6 6 0 0112 0v2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
            <circle cx="18" cy="14" r="4" stroke="#fff" strokeWidth="2.2"/>
          </svg>
          HRSuite
        </div>
        <div className="user">
          <div className="user-avatar">
            {(name || "U").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
          </div>
          <div className="user-info">
            <div className="user-name">{name || "utilisateur"}</div>
            <div className="user-role">
              {role === "rh" ? "Responsable RH" : role === "admin" ? "Administrateur" : role === "manager" ? "Manager" : "Employé"}
            </div>
          </div>
        </div>
        {role === "employee" && (
          <nav className="emp-nav">
            {[
              { id: "home", label: "Accueil", icon: ICONS.home },
              { id: "profile", label: "Mon Profil", icon: ICONS.profile },
              { id: "contracts", label: "Mes Contrats", icon: ICONS.contracts },
              { id: "settings", label: "Paramètres", icon: ICONS.settings },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`emp-nav-btn${empTab === tab.id ? " active" : ""}`}
                onClick={() => {
                  setEmpTab(tab.id);
                  setMenuOpen(false);
                }}
              >
                {tab.icon}{tab.label}
              </button>
            ))}
          </nav>
        )}
        {isRhWorkspace && (
          <nav className="emp-nav">
            {RH_TABS.map((tab) => (
              <button
                type="button"
                key={tab.id}
                className={`emp-nav-btn${rhTab === tab.id ? " active" : ""}`}
                onClick={() => {
                  setRhTab(tab.id);
                  setMenuOpen(false);
                }}
              >
                {tab.icon}{tab.label}
              </button>
            ))}
          </nav>
        )}
        <div className="side-actions">
          {role === "employee" && (
            <button
              className="notif-sidebar-btn"
              onClick={() => {
                setNotifOpen((o) => !o);
                fetchNotifications();
                setMenuOpen(false);
              }}
            >
              {ICONS.notifications} Notifications{" "}
              {unreadCount > 0 && (
                <span className="notif-badge-inline">{unreadCount}</span>
              )}
            </button>
          )}
          <button
            className="btn btn-ghost"
            onClick={() => {
              fetchEmployees();
              fetchLeaves();
              if (role === "rh" || role === "admin" || role === "manager") {
                fetchAttendanceReport();
              }
              setMenuOpen(false);
            }}
          >
            {ICONS.refresh} Rafraîchir
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              setToken(null);
              setRole(null);
              setMenuOpen(false);
            }}
          >
            {ICONS.logout} Déconnexion
          </button>
        </div>
      </aside>

      {/* iOS bottom navigation bar */}
      {isIOS && (
        <nav className="ios-bottom-nav">
          {role === "employee" && [
            { id: "home", label: "Accueil", icon: ICONS.home },
            { id: "profile", label: "Profil", icon: ICONS.profile },
            { id: "contracts", label: "Contrats", icon: ICONS.contracts },
            { id: "settings", label: "Réglages", icon: ICONS.settings },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`ios-bottom-nav-btn${empTab === tab.id ? " active" : ""}`}
              onClick={() => { setEmpTab(tab.id); setMenuOpen(false); }}
            >
              {tab.icon}{tab.label}
            </button>
          ))}
          {isRhWorkspace && RH_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`ios-bottom-nav-btn${rhTab === tab.id ? " active" : ""}`}
              onClick={() => { setRhTab(tab.id); setMenuOpen(false); }}
            >
              {tab.icon}{tab.shortLabel}
            </button>
          ))}
          {(role === "admin" || role === "manager") && !isRhWorkspace && (
            <button
              className="ios-bottom-nav-btn"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {ICONS.menu}Menu
            </button>
          )}
        </nav>
      )}

      {/* Notification panel */}
      {notifOpen && (
        <div className="notif-panel">
          <div className="notif-panel-header">
            <span>Notifications</span>
            <div style={{ display: "flex", gap: 8 }}>
              {unreadCount > 0 && (
                <button
                  className="btn"
                  style={{ fontSize: 12, padding: "2px 8px" }}
                  onClick={markAllNotifRead}
                >
                  Tout lire
                </button>
              )}
              <button
                className="btn"
                style={{ fontSize: 12, padding: "2px 8px" }}
                onClick={() => setNotifOpen(false)}
              >
                ×
              </button>
            </div>
          </div>
          {notifications.length === 0 ? (
            <div className="notif-empty">Aucune notification</div>
          ) : (
            <div className="notif-list">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-item${n.isRead ? "" : " unread"}`}
                >
                  <div className="notif-msg">{n.message}</div>
                  <div className="notif-date">
                    {n.createdAt
                      ? new Date(n.createdAt).toLocaleDateString("fr-FR")
                      : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <main className="main">
        <div className="container">
          <div className="header">
            <div className="title">
              {role === "employee" &&
                (empTab === "home"
                  ? "Tableau de bord"
                  : empTab === "profile"
                    ? "Mon Profil"
                    : empTab === "contracts"
                      ? "Mes Contrats"
                      : "Paramètres")}
              {role === "manager" && "Gestion du Personnel"}
              {isRhWorkspace && currentRhTitle}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {role === "employee" && (
                <button
                  className="notif-btn"
                  style={{ display: "none" }}
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    fetchNotifications();
                  }}
                >
                  
                  {unreadCount > 0 && (
                    <span className="notif-badge">{unreadCount}</span>
                  )}
                </button>
              )}
              <div style={{ color: "var(--text-muted)" }}>Système RH</div>
            </div>
          </div>

          {/* ==== EMPLOYEE DASHBOARD ==== */}
          {role === "employee" && (
            <>
              {/* Desktop tab bar */}
              <div className="emp-tab-bar">
                {[
                  { id: "home", label: " Accueil" },
                  { id: "profile", label: " Mon Profil" },
                  { id: "contracts", label: " Mes Contrats" },
                  { id: "settings", label: " Paramètres" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`emp-tab-btn${empTab === tab.id ? " active" : ""}`}
                    onClick={() => setEmpTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* —— HOME TAB —— */}
              {empTab === "home" && (
                <div className="emp-home">
                  <div className="emp-home-breadcrumb">Accueil</div>

                  <section className="emp-special-hero">
                    <div className="hero-orb hero-orb-top" />
                    <div className="hero-orb hero-orb-bottom" />

                    <div className="emp-special-tag">MON ESPACE</div>
                    <h1 className="emp-special-title">
                      Tableau de bord personnel
                    </h1>
                    <p className="emp-special-subtitle">
                      Un espace plus clair pour piloter vos congés, vos
                      contrats, vos activités récentes et vos actions utiles du
                      quotidien.
                    </p>

                    <div className="emp-special-metrics">
                      <button
                        type="button"
                        className="emp-special-chip"
                        onClick={() => {
                          fetchLeaveAvailable();
                          setShowLeaveModal(true);
                        }}
                      >
                        <span>Indice personnel</span>
                        <strong>{personalIndex}%</strong>
                      </button>
                      <button
                        type="button"
                        className="emp-special-chip"
                        onClick={() => {
                          fetchLeaveAvailable();
                          setShowLeaveModal(true);
                        }}
                      >
                        <span>Congés restants</span>
                        <strong>{annualAvailable} j</strong>
                      </button>
                      <button
                        type="button"
                        className="emp-special-chip"
                        onClick={() => {
                          fetchLeaveAvailable();
                          setShowLeaveModal(true);
                        }}
                      >
                        <span>Permissions</span>
                        <strong>{permissionAvailable}</strong>
                      </button>
                    </div>

                    <article className="emp-special-profile-card">
                      <header className="emp-special-profile-top">
                        <span className="emp-special-greeting">BONJOUR</span>
                        <span className="emp-special-date">
                          <svg
                            viewBox="0 0 24 24"
                            className="emp-special-inline-icon"
                            aria-hidden="true"
                          >
                            <path
                              d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm12 8H5v9h14v-9ZM6 6h12V5H6v1Z"
                              fill="currentColor"
                            />
                          </svg>
                          {todayLabel}
                        </span>
                      </header>

                      <div className="emp-special-profile-main">
                        <div className="emp-special-avatar">
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4 0-7 2-7 4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5C19 16 16 14 12 14Z"
                              fill="currentColor"
                            />
                          </svg>
                        </div>
                        <div>
                          <div className="emp-special-employee-name">
                            {(
                              employeeRecord?.name ||
                              name ||
                              "Employé"
                            ).toUpperCase()}
                          </div>
                          <div className="emp-special-employee-meta">
                            employee · {employeeRecord?.dept || "NON RENSEIGNÉ"}
                          </div>
                        </div>
                      </div>

                      <div className="emp-special-summary-grid">
                        <div>
                          <p>ACTIVITÉS</p>
                          <strong>{(myAttendance?.rows || []).length}</strong>
                        </div>
                        <div>
                          <p>CONTRATS ACTIFS</p>
                          <strong>{activeContracts}</strong>
                        </div>
                        <div>
                          <p>ALERTES</p>
                          <strong>{unreadCount}</strong>
                        </div>
                        <div>
                          <p>DÉPARTS</p>
                          <strong>
                            {
                              leaves.filter((l) => l.status === "rejected")
                                .length
                            }
                          </strong>
                        </div>
                      </div>
                    </article>
                  </section>
                </div>
              )}

              {/* —— PROFILE TAB —— */}
              {empTab === "profile" && (
                <div className="prof-page">
                  {employeeRecord ? (
                    <>
                      {/* ——— Hero banner ——— */}
                      <div className="prof-hero">
                        <div className="prof-hero-bg" />
                        <div className="prof-hero-content">
                          <div className="prof-avatar-wrap" style={{ position: "relative", cursor: "pointer" }} onClick={openProfEdit} title="Modifier la photo">
                            {employeeRecord.profileImage ? (
                              <img
                                src={`${API.replace("/api", "")}${employeeRecord.profileImage}`}
                                alt="profile"
                                className="prof-avatar-img"
                              />
                            ) : (
                              <div className="prof-avatar-initials">
                                {employeeRecord.name
                                  ? employeeRecord.name
                                      .split(" ")
                                      .map((w) => w[0])
                                      .slice(0, 2)
                                      .join("")
                                      .toUpperCase()
                                  : "?"}
                              </div>
                            )}
                            <span className="prof-avatar-status" />
                            <div className="prof-avatar-edit-overlay">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                            </div>
                          </div>
                          <div className="prof-hero-info">
                            <h2 className="prof-hero-name">
                              {employeeRecord.name}
                            </h2>
                            <div className="prof-hero-meta">
                              <span className="prof-hero-badge">
                                {employeeRecord.position || "Employé"}
                              </span>
                              {employeeRecord.dept && (
                                <span className="prof-hero-dept">
                                   {employeeRecord.dept}
                                </span>
                              )}
                              <span className="prof-hero-status-chip">
                                {employeeRecord.status || "Actif"}
                              </span>
                            </div>
                            {employeeRecord.email && (
                              <p className="prof-hero-email">
                                 {employeeRecord.email}
                              </p>
                            )}
                          </div>
                          <button className="btn btn-primary prof-edit-btn" onClick={openProfEdit}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            Modifier
                          </button>
                        </div>
                      </div>

                      {/* ——— KPI cards ——— */}
                      <div className="prof-kpi-row">
                        {[
                          {
                            icon: "",
                            label: "Jours présents",
                            value: myAttendance?.totals?.presentDays ?? 0,
                            color: "#22c55e",
                          },
                          {
                            icon: "",
                            label: "Jours absents",
                            value: myAttendance?.totals?.absentDays ?? 0,
                            color: "#ef4444",
                          },
                          {
                            icon: "",
                            label: "Heures travaillées",
                            value: `${myAttendance?.totals?.workedHours ?? 0} h`,
                            color: "#3b82f6",
                          },
                          {
                            icon: "",
                            label: "Congés restants",
                            value: `${leaveAvailable?.annualLeaveAvailable ?? "—"} j`,
                            color: "#a855f7",
                          },
                          {
                            icon: "",
                            label: "Contrats actifs",
                            value: activeContracts,
                            color: "#f59e0b",
                          },
                        ].map((kpi) => (
                          <div className="prof-kpi-card" key={kpi.label}>
                            <div
                              className="prof-kpi-icon"
                              style={{ background: kpi.color + "22", color: kpi.color }}
                            >
                              {kpi.icon}
                            </div>
                            <div className="prof-kpi-val">{kpi.value}</div>
                            <div className="prof-kpi-label">{kpi.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* ——— Charts row ——— */}
                      <div className="prof-charts-row">
                        {/* Donut : Présence / Absence */}
                        <div className="prof-chart-card">
                          <div className="prof-chart-title">
                             Présence vs Absence
                          </div>
                          {(myAttendance?.totals?.presentDays ?? 0) +
                            (myAttendance?.totals?.absentDays ?? 0) >
                          0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                              <PieChart>
                                <Pie
                                  data={[
                                    {
                                      name: "Présents",
                                      value:
                                        myAttendance?.totals?.presentDays ?? 0,
                                    },
                                    {
                                      name: "Absents",
                                      value:
                                        myAttendance?.totals?.absentDays ?? 0,
                                    },
                                  ]}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={90}
                                  paddingAngle={4}
                                  dataKey="value"
                                >
                                  <Cell fill="#22c55e" />
                                  <Cell fill="#ef4444" />
                                </Pie>
                                <Tooltip
                                  formatter={(v) => [`${v} jour(s)`, ""]}
                                />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                          ) : (
                            <div className="prof-chart-empty">
                              Aucun pointage enregistré
                            </div>
                          )}
                        </div>

                        {/* Bar : Statuts des demandes de congé */}
                        <div className="prof-chart-card">
                          <div className="prof-chart-title">
                             Demandes de congé
                          </div>
                          {leaves.length > 0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                              <BarChart
                                data={[
                                  {
                                    name: "Approuvées",
                                    total: leaves.filter(
                                      (l) => l.status === "approved",
                                    ).length,
                                  },
                                  {
                                    name: "En attente",
                                    total: leaves.filter(
                                      (l) => l.status === "pending",
                                    ).length,
                                  },
                                  {
                                    name: "Rejetées",
                                    total: leaves.filter(
                                      (l) => l.status === "rejected",
                                    ).length,
                                  },
                                ]}
                                barSize={36}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="rgba(0,0,0,0.06)"
                                />
                                <XAxis
                                  dataKey="name"
                                  tick={{ fontSize: 12 }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis
                                  allowDecimals={false}
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 12 }}
                                />
                                <Tooltip
                                  formatter={(v) => [`${v} demande(s)`, ""]}
                                />
                                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                                  <Cell fill="#22c55e" />
                                  <Cell fill="#f59e0b" />
                                  <Cell fill="#ef4444" />
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          ) : (
                            <div className="prof-chart-empty">
                              Aucune demande de congé
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ——— Progress bars ——— */}
                      <div className="prof-progress-card">
                        <div className="prof-chart-title">
                          Indicateurs personnels
                        </div>
                        <div className="prof-progress-list">
                          {[
                            {
                              label: "Indice de présence",
                              value: personalIndex,
                              max: 100,
                              color: "linear-gradient(90deg,#3b82f6,#06b6d4)",
                              suffix: "%",
                            },
                            {
                              label: `Congés annuels utilisés (${leaveAvailable?.annualLeaveUsed ?? 0} / ${leaveAvailable?.annualLeaveAllowed ?? 22})`,
                              value: leaveAvailable?.annualLeaveUsed ?? 0,
                              max: leaveAvailable?.annualLeaveAllowed ?? 22,
                              color: "linear-gradient(90deg,#a855f7,#ec4899)",
                              suffix: " j",
                            },
                            {
                              label: `Permissions utilisées (${leaveAvailable?.permissionDaysUsed ?? 0} / ${leaveAvailable?.permissionDaysAllowed ?? 5})`,
                              value: leaveAvailable?.permissionDaysUsed ?? 0,
                              max: leaveAvailable?.permissionDaysAllowed ?? 5,
                              color: "linear-gradient(90deg,#f59e0b,#ef4444)",
                              suffix: " j",
                            },
                          ].map((bar) => {
                            const pct =
                              bar.max > 0
                                ? Math.min(
                                    100,
                                    Math.round((bar.value / bar.max) * 100),
                                  )
                                : 0;
                            return (
                              <div key={bar.label} className="prof-progress-item">
                                <div className="prof-progress-header">
                                  <span>{bar.label}</span>
                                  <span>
                                    {bar.value}
                                    {bar.suffix}
                                  </span>
                                </div>
                                <div className="prof-progress-track">
                                  <div
                                    className="prof-progress-fill"
                                    style={{
                                      width: `${pct}%`,
                                      background: bar.color,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* ——— Personal info grid ——— */}
                      <div className="prof-info-card">
                        <div className="prof-chart-title">
                          Informations personnelles
                        </div>
                        <div className="prof-info-grid">
                          {[
                            {
                              icon: "",
                              label: "Nom complet",
                              value: employeeRecord.name,
                            },
                            {
                              icon: "",
                              label: "Poste",
                              value: employeeRecord.position,
                            },
                            {
                              icon: "",
                              label: "Département",
                              value: employeeRecord.dept,
                            },
                            {
                              icon: "",
                              label: "Type de contrat",
                              value: employeeRecord.contractType,
                            },
                            {
                              icon: "",
                              label: "Sexe",
                              value: employeeRecord.gender,
                            },
                            {
                              icon: "",
                              label: "Téléphone",
                              value: employeeRecord.phone,
                            },
                            {
                              icon: "",
                              label: "Date de naissance",
                              value: employeeRecord.birthDate,
                            },
                            {
                              icon: "",
                              label: "Lieu de naissance",
                              value: employeeRecord.birthPlace,
                            },
                            {
                              icon: "",
                              label: "Adresse",
                              value: employeeRecord.address,
                            },
                            {
                              icon: "",
                              label: "Email",
                              value: employeeRecord.email,
                            },
                            {
                              icon: "",
                              label: "Salaire",
                              value:
                                employeeRecord.salary != null &&
                                employeeRecord.salary !== ""
                                  ? `${Number(employeeRecord.salary).toLocaleString("fr-FR")} FCFA`
                                  : null,
                            },
                          ]
                            .filter((f) => f.value)
                            .map((f) => (
                              <div className="prof-info-item" key={f.label}>
                                <div className="prof-info-icon">{f.icon}</div>
                                <div>
                                  <div className="prof-info-label">
                                    {f.label}
                                  </div>
                                  <div className="prof-info-value">
                                    {f.value}
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="prof-not-linked">
                      <div className="prof-not-linked-icon"></div>
                      <div className="prof-not-linked-title">
                        Fiche non liée
                      </div>
                      <div className="prof-not-linked-desc">
                        Contactez le service RH en leur donnant votre adresse
                        email afin qu'ils puissent lier votre compte à votre
                        fiche employé.
                      </div>
                    </div>
                  )}

                  {/* ——— Modal édition profil ——— */}
                  {profEditOpen && (
                    <div className="prof-edit-modal-overlay" onClick={() => setProfEditOpen(false)}>
                      <div className="prof-edit-modal" onClick={e => e.stopPropagation()}>
                        <div className="prof-edit-modal-header">
                          <h3>Modifier mon profil</h3>
                          <button className="prof-edit-modal-close" onClick={() => setProfEditOpen(false)}>×</button>
                        </div>
                        <form onSubmit={saveProfileEdit} className="prof-edit-form">
                          <div className="prof-edit-photo-row">
                            <label className="prof-edit-photo-label" htmlFor="profPhotoInput">
                              {profEditPreview ? (
                                <img src={profEditPreview} alt="preview" className="prof-edit-photo-preview" />
                              ) : employeeRecord?.profileImage ? (
                                <img src={`${API.replace("/api", "")}${employeeRecord.profileImage}`} alt="actuelle" className="prof-edit-photo-preview" />
                              ) : (
                                <div className="prof-edit-photo-placeholder">
                                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                                  <span>Ajouter une photo</span>
                                </div>
                              )}
                              <div className="prof-edit-photo-overlay-btn">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                                Changer
                              </div>
                            </label>
                            <input id="profPhotoInput" type="file" accept="image/*" style={{ display: "none" }}
                              onChange={e => {
                                const f = e.target.files[0];
                                if (f) { setProfEditFile(f); setProfEditPreview(URL.createObjectURL(f)); }
                              }}
                            />
                          </div>
                          <div className="prof-edit-grid">
                            <div className="prof-edit-field">
                              <label>Nom complet</label>
                              <input className="input" value={profEditForm.name} onChange={e => setProfEditForm(f => ({...f, name: e.target.value}))} placeholder="Nom complet" />
                            </div>
                            <div className="prof-edit-field">
                              <label>Téléphone</label>
                              <input className="input" value={profEditForm.phone} onChange={e => setProfEditForm(f => ({...f, phone: e.target.value}))} placeholder="+225 XXXXXXXXXX" />
                            </div>
                            <div className="prof-edit-field">
                              <label>Adresse</label>
                              <input className="input" value={profEditForm.address} onChange={e => setProfEditForm(f => ({...f, address: e.target.value}))} placeholder="Adresse" />
                            </div>
                            <div className="prof-edit-field">
                              <label>Date de naissance</label>
                              <input className="input" type="date" value={profEditForm.birthDate} onChange={e => setProfEditForm(f => ({...f, birthDate: e.target.value}))} />
                            </div>
                            <div className="prof-edit-field">
                              <label>Lieu de naissance</label>
                              <input className="input" value={profEditForm.birthPlace} onChange={e => setProfEditForm(f => ({...f, birthPlace: e.target.value}))} placeholder="Ville" />
                            </div>
                            <div className="prof-edit-field">
                              <label>Sexe</label>
                              <select className="input" value={profEditForm.gender} onChange={e => setProfEditForm(f => ({...f, gender: e.target.value}))}>
                                <option value="">-- Sélectionner --</option>
                                <option value="Masculin">Masculin</option>
                                <option value="Féminin">Féminin</option>
                              </select>
                            </div>
                          </div>
                          {profEditError && <div className="prof-edit-error">{profEditError}</div>}
                          <div className="prof-edit-actions">
                            <button type="button" className="btn" style={{color:"#374151",borderColor:"#d1d5db",background:"#f9fafb"}} onClick={() => setProfEditOpen(false)}>Annuler</button>
                            <button type="submit" className="btn btn-primary" disabled={profEditLoading}>
                              {profEditLoading ? "Enregistrement..." : "Enregistrer"}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* —— CONTRACTS TAB —— */}
              {empTab === "contracts" && (
                <div className="contracts-page">
                  {contracts.length === 0 ? (
                    <div className="contracts-empty">
                      <div className="contracts-empty-icon"></div>
                      <div className="contracts-empty-text">Aucun contrat enregistré pour votre compte.</div>
                    </div>
                  ) : (
                    <>
                      {contracts.filter((c) => c.isActive).length > 0 && (
                        <>
                          <div className="contracts-section-label">Contrat en cours</div>
                          {contracts
                            .filter((c) => c.isActive)
                            .map((c) => (
                              <div className="contract-card contract-active" key={c.id}>
                                <div className="contract-badge">Contrat actif</div>
                                <div className="contract-type">{c.type}</div>
                                <div className="contract-dates">
                                  <span>Début : {c.startDate || "—"}</span>
                                  {c.endDate && <span>Fin : {c.endDate}</span>}
                                </div>
                                {c.notes && <div className="contract-notes">{c.notes}</div>}
                              </div>
                            ))}
                        </>
                      )}
                      {contracts.filter((c) => !c.isActive).length > 0 && (
                        <>
                          <div className="contracts-section-label">Contrats précédents</div>
                          {contracts
                            .filter((c) => !c.isActive)
                            .map((c) => (
                              <div className="contract-card" key={c.id}>
                                <div className="contract-type">{c.type}</div>
                                <div className="contract-dates">
                                  <span>Début : {c.startDate || "—"}</span>
                                  {c.endDate && <span>Fin : {c.endDate}</span>}
                                </div>
                                {c.notes && <div className="contract-notes">{c.notes}</div>}
                              </div>
                            ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* —— SETTINGS TAB —— */}
              {empTab === "settings" && (
                <div className="settings-page">
                  <div className="settings-section">
                    <div className="settings-section-header">
                      <div className="settings-section-icon"></div>
                      <div>
                        <div className="settings-section-title">Informations personnelles</div>
                        <div className="settings-section-desc">Mettez à jour votre nom, téléphone et adresse</div>
                      </div>
                    </div>
                    <div className="settings-section-body">
                      <form onSubmit={handleSaveSettings} className="settings-form">
                        <div>
                          <label className="form-label">Nom complet</label>
                          <input
                            className="input"
                            value={settingsForm.name}
                            onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="form-label">Téléphone</label>
                          <input
                            className="input"
                            value={settingsForm.phone}
                            onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                            placeholder="+225 07 07 07 07"
                          />
                        </div>
                        <div>
                          <label className="form-label">Lieu d&apos;habitation</label>
                          <input
                            className="input"
                            value={settingsForm.address}
                            onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                            placeholder="Cocody, Abidjan"
                          />
                        </div>
                        <button className="btn btn-primary" type="submit">
                          Enregistrer les modifications
                        </button>
                      </form>
                    </div>
                  </div>
                  <div className="settings-section">
                    <div className="settings-section-header">
                      <div className="settings-section-icon"></div>
                      <div>
                        <div className="settings-section-title">Sécurité du compte</div>
                        <div className="settings-section-desc">Modifiez votre mot de passe de connexion</div>
                      </div>
                    </div>
                    <div className="settings-section-body">
                      <form onSubmit={handleChangePassword} className="settings-form">
                        <div>
                          <label className="form-label">Mot de passe actuel</label>
                          <input
                            className="input"
                            type="password"
                            value={pwdForm.current}
                            onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="form-label">Nouveau mot de passe</label>
                          <input
                            className="input"
                            type="password"
                            value={pwdForm.next}
                            onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="form-label">Confirmer le nouveau mot de passe</label>
                          <input
                            className="input"
                            type="password"
                            value={pwdForm.confirm}
                            onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                          />
                        </div>
                        <button className="btn btn-primary" type="submit">
                          Modifier le mot de passe
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==== RH VIEW (TABS) ==== */}
          {isRhWorkspace && (
            <>
              <div className="emp-tab-bar" style={{ marginTop: 16 }}>
                {RH_TABS.map((tab) => (
                  <button
                    type="button"
                    key={tab.id}
                    className={`emp-tab-btn${rhTab === tab.id ? " active" : ""}`}
                    onClick={() => setRhTab(tab.id)}
                  >
                    {tab.icon}{tab.label}
                  </button>
                ))}
              </div>

              {rhTab === "addEmployee" && (
                <div className="card" style={{ marginTop: 18 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {editingId ? "Modifier l'employé" : "âž• Ajouter un employé"}
                      </div>
                      <div className="card-subtitle">
                        {editingId ? "Modifiez les informations du collaborateur" : "Enregistrez un nouveau collaborateur dans le système"}
                      </div>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) =>
                      editingId ? handleUpdateEmployee(e) : handleAddEmployee(e)
                    }
                    className="emp-form"
                  >
                    <EmployeeFormFields
                      form={form}
                      setForm={setForm}
                      file={file}
                      setFile={setFile}
                      previewUrl={previewUrl}
                      setPreviewUrl={setPreviewUrl}
                      editingId={editingId}
                      employees={employees}
                      cancelEdit={cancelEdit}
                    />
                  </form>
                </div>
              )}

              {rhTab === "absenteeism" && (
                <div className="card" style={{ marginTop: 18 }}>
                  <h3 style={{ marginTop: 0 }}>Rapport d'absentéisme</h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(170px, 1fr))",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <input
                      className="input"
                      type="date"
                      value={attendanceRange.startDate}
                      onChange={(e) =>
                        setAttendanceRange({
                          ...attendanceRange,
                          startDate: e.target.value,
                        })
                      }
                    />
                    <input
                      className="input"
                      type="date"
                      value={attendanceRange.endDate}
                      onChange={(e) =>
                        setAttendanceRange({
                          ...attendanceRange,
                          endDate: e.target.value,
                        })
                      }
                    />
                    <button
                      className="btn"
                      type="button"
                      onClick={fetchAttendanceReport}
                    >
                      Charger le rapport
                    </button>
                  </div>

                  <div className="leave-list">
                    {attendanceReport.length === 0 && (
                      <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                        Aucun pointage sur cette période.
                      </div>
                    )}
                    {attendanceReport.map((row) => (
                      <div className="leave-item" key={row.employeeId}>
                        <div className="leave-item-dates">
                          {row.employeeName}
                        </div>
                        <div className="leave-item-reason">
                          Présence: <strong>{row.presentDays || 0}</strong> j |
                          Absence: <strong>{row.absentDays || 0}</strong> j |
                          Heures: <strong>{row.workedHours || 0}h</strong>
                        </div>
                        <div className="leave-status leave-status-pending">
                          Taux d'absentéisme: {row.absenteeismRate || 0}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rhTab === "attendance" && (
                <div className="card" style={{ marginTop: 18 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title"> Pointage de présence</div>
                      <div className="card-subtitle">Enregistrez les présences et absences des employés</div>
                    </div>
                  </div>
                  <form
                    onSubmit={markAttendance}
                    className="filter-bar"
                  >
                    <select
                      className="input"
                      value={attendanceForm.employeeId}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          employeeId: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Employé</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </select>
                    <input
                      className="input"
                      type="date"
                      value={attendanceForm.date}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          date: e.target.value,
                        })
                      }
                      required
                    />
                    <select
                      className="input"
                      value={attendanceForm.status}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="PRESENT">Présent</option>
                      <option value="ABSENT">Absent</option>
                    </select>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={attendanceForm.hoursWorked}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          hoursWorked: e.target.value,
                        })
                      }
                      disabled={attendanceForm.status !== "PRESENT"}
                    />
                    <button className="btn btn-primary" type="submit">
                      Enregistrer le pointage
                    </button>
                  </form>
                </div>
              )}

              {rhTab === "employeesList" && (
                <div className="card" style={{ marginTop: 18 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">Liste des employés</div>
                      <div className="card-subtitle">{employees.length} collaborateur{employees.length !== 1 ? "s" : ""} enregistré{employees.length !== 1 ? "s" : ""}</div>
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employé</th>
                        <th>Poste</th>
                        <th>Département</th>
                        <th>Salaire</th>
                        <th>Contrat</th>
                        <th>Email</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ color: "var(--text-muted)" }}>
                            Aucun employé enregistré.
                          </td>
                        </tr>
                      )}
                      {employees.map((e) => (
                        <tr key={e.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {e.profileImage ? (
                                <img
                                  src={`${API.replace("/api", "")}${e.profileImage}`}
                                  alt="p"
                                  style={{ width: 38, height: 38, objectFit: "cover", borderRadius: "50%", flexShrink: 0 }}
                                />
                              ) : (
                                <div className="emp-avatar-sm">
                                  {(e.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                                </div>
                              )}
                              <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{e.name || "—"}</span>
                            </div>
                          </td>
                          <td>{e.position || "—"}</td>
                          <td>{e.dept || "—"}</td>
                          <td>
                            {e.salary != null && e.salary !== ""
                              ? `${Number(e.salary).toLocaleString("fr-FR")} FCFA`
                              : "—"}
                          </td>
                          <td>
                            <span className="contract-tag">
                              {e.contractType || "—"}
                            </span>
                          </td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {e.email || "—"}
                          </td>
                          <td>
                            <button
                              className="btn"
                              onClick={() => {
                                handleEditClick(e);
                                setRhTab("addEmployee");
                              }}
                            >
                              Modifier
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => handleDelete(e.id)}
                              style={{ marginLeft: 8 }}
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ==== MANAGER VIEW ==== */}
          {role === "manager" && (
            <div className="grid-2" style={{ marginTop: 18 }}>
              <div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {editingId ? "Modifier l'employé" : "âž• Ajouter un employé"}
                      </div>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) =>
                      editingId ? handleUpdateEmployee(e) : handleAddEmployee(e)
                    }
                    className="emp-form"
                  >
                    <EmployeeFormFields
                      form={form}
                      setForm={setForm}
                      file={file}
                      setFile={setFile}
                      previewUrl={previewUrl}
                      setPreviewUrl={setPreviewUrl}
                      editingId={editingId}
                      employees={employees}
                      cancelEdit={cancelEdit}
                    />
                  </form>
                </div>
                <div className="card" style={{ marginTop: 16 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">Collaborateurs ({employees.length})</div>
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employé</th>
                        <th>Poste</th>
                        <th>Dépt</th>
                        <th>Contrat</th>
                        <th>Email</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((e) => (
                        <tr key={e.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {e.profileImage ? (
                                <img
                                  src={`${API.replace("/api", "")}${e.profileImage}`}
                                  alt="p"
                                  style={{ width: 38, height: 38, objectFit: "cover", borderRadius: "50%", flexShrink: 0 }}
                                />
                              ) : (
                                <div className="emp-avatar-sm">
                                  {(e.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                                </div>
                              )}
                              <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{e.name}</span>
                            </div>
                          </td>
                          <td>{e.position}</td>
                          <td>{e.dept}</td>
                          <td>
                            <span className="contract-tag">
                              {e.contractType || "—"}
                            </span>
                          </td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {e.email || "—"}
                          </td>
                          <td>
                            <button
                              className="btn btn-sm"
                              onClick={() => handleEditClick(e)}
                            >
                              Modifier
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(e.id)}
                              style={{ marginLeft: 6 }}
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>
              <div>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title"> Pointage &amp; Absenteisme</div>
                    </div>
                  </div>
                  <form
                    onSubmit={markAttendance}
                    className="filter-bar"
                    style={{ marginBottom: 12 }}
                  >
                    <select
                      className="input"
                      value={attendanceForm.employeeId}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          employeeId: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Employé</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name}
                        </option>
                      ))}
                    </select>
                    <input
                      className="input"
                      type="date"
                      value={attendanceForm.date}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          date: e.target.value,
                        })
                      }
                      required
                    />
                    <select
                      className="input"
                      value={attendanceForm.status}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          status: e.target.value,
                        })
                      }
                    >
                      <option value="PRESENT">Présent</option>
                      <option value="ABSENT">Absent</option>
                    </select>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={attendanceForm.hoursWorked}
                      onChange={(e) =>
                        setAttendanceForm({
                          ...attendanceForm,
                          hoursWorked: e.target.value,
                        })
                      }
                      disabled={attendanceForm.status !== "PRESENT"}
                    />
                    <button className="btn btn-primary" type="submit">
                      Enregistrer le pointage
                    </button>
                  </form>

                  <div style={{ marginTop: 12, marginBottom: 6, fontWeight: 700, fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px" }}>Rapport d'absentéisme</div>
                  <div className="filter-bar">
                    <input
                      className="input"
                      type="date"
                      value={attendanceRange.startDate}
                      onChange={(e) =>
                        setAttendanceRange({
                          ...attendanceRange,
                          startDate: e.target.value,
                        })
                      }
                    />
                    <input
                      className="input"
                      type="date"
                      value={attendanceRange.endDate}
                      onChange={(e) =>
                        setAttendanceRange({
                          ...attendanceRange,
                          endDate: e.target.value,
                        })
                      }
                    />
                    <button
                      className="btn btn-primary"
                      type="button"
                      onClick={fetchAttendanceReport}
                    >
                      Charger
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
                    {attendanceReport.length === 0 && (
                      <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                        Aucun pointage sur cette période.
                      </div>
                    )}
                    {attendanceReport.map((row) => (
                      <div className="absenteeism-card" key={row.employeeId}>
                        <div>
                          <div className="absenteeism-name">{row.employeeName}</div>
                          <div className="absenteeism-stats">
                            <span><strong>{row.presentDays || 0}</strong> j prés.</span>
                            <span><strong>{row.absentDays || 0}</strong> j abs.</span>
                            <span><strong>{row.workedHours || 0}h</strong></span>
                          </div>
                        </div>
                        <div className="absenteeism-rate">
                          {row.absenteeismRate || 0}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Demandes de congé</div>
                    </div>
                  </div>
                  <div className="leave-list">
                    {leaves.length === 0 && (
                      <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                        Aucune demande.
                      </div>
                    )}
                    {leaves.map((l) => (
                      <div className="leave-item" key={l.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                          }}
                        >
                          <div>
                            <div className="leave-item-dates">
                              {l.startDate} â†’ {l.endDate}{" "}
                              <span className="leave-days">({l.days}j)</span>
                            </div>
                            {l.leaveType && (
                              <span className="leave-type-badge">
                                {l.leaveType}
                              </span>
                            )}
                            <div className="leave-item-reason">
                              {l.reason} — Emp. #{l.employeeId}
                            </div>
                            {(l.interimName || l.interimFunction) && (
                              <div className="leave-item-interim">
                                Intérimaire :{" "}
                                <strong>{l.interimName}</strong>
                                {l.interimFunction
                                  ? ` — ${l.interimFunction}`
                                  : ""}
                              </div>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            {l.status === "pending" && (
                              <>
                                <button
                                  className="btn btn-primary"
                                  style={{ fontSize: 12 }}
                                  onClick={() => approveLeave(l.id)}
                                >
                                  Approuver
                                </button>
                                <button
                                  className="btn"
                                  style={{ fontSize: 12 }}
                                  onClick={() => rejectLeave(l.id)}
                                >
                                  Refuser
                                </button>
                              </>
                            )}
                            {l.status !== "pending" && (
                              <span
                                className={`leave-status leave-status-${l.status}`}
                              >
                                {l.status === "approved"
                                  ? "Approuvé"
                                  : "Refusé"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==== ADMIN VIEW ==== */}
          {role === "admin" && !isRhWorkspace && (
            <div className="grid-2" style={{ marginTop: 18 }}>
              <div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {editingId ? "Modifier l'employé" : "Ajouter un employé"}
                      </div>
                      <div className="card-subtitle">
                        {editingId ? "Modifiez les informations du collaborateur" : "Enregistrez un nouveau collaborateur"}
                      </div>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) =>
                      editingId ? handleUpdateEmployee(e) : handleAddEmployee(e)
                    }
                    className="emp-form"
                  >
                    <EmployeeFormFields
                      form={form}
                      setForm={setForm}
                      file={file}
                      setFile={setFile}
                      previewUrl={previewUrl}
                      setPreviewUrl={setPreviewUrl}
                      editingId={editingId}
                      employees={employees}
                      cancelEdit={cancelEdit}
                    />
                  </form>
                </div>
                <div className="card" style={{ marginTop: 16 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">Tous les employés</div>
                      <div className="card-subtitle">{employees.length} collaborateur{employees.length !== 1 ? "s" : ""}</div>
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employé</th>
                        <th>Poste</th>
                        <th>Dépt</th>
                        <th>Contrat</th>
                        <th>Salaire</th>
                        <th>Email</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((e) => (
                        <tr key={e.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {e.profileImage ? (
                                <img
                                  src={`${API.replace("/api", "")}${e.profileImage}`}
                                  alt="p"
                                  style={{ width: 38, height: 38, objectFit: "cover", borderRadius: "50%", flexShrink: 0 }}
                                />
                              ) : (
                                <div className="emp-avatar-sm">
                                  {(e.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                                </div>
                              )}
                              <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{e.name}</span>
                            </div>
                          </td>
                          <td>{e.position || "—"}</td>
                          <td>{e.dept || "—"}</td>
                          <td>
                            <span className="contract-tag">
                              {e.contractType || "—"}
                            </span>
                          </td>
                          <td>
                            {e.salary != null && e.salary !== ""
                              ? `${Number(e.salary).toLocaleString("fr-FR")} FCFA`
                              : "—"}
                          </td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {e.email || "—"}
                          </td>
                          <td>
                            <button
                              className="btn btn-sm"
                              onClick={() => handleEditClick(e)}
                            >
                              Modifier
                            </button>
                            {role === "admin" && (
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(e.id)}
                                style={{ marginLeft: 6 }}
                              >
                                Supprimer
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>
              <div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">Demandes de congé</div>
                      <div className="card-subtitle">{leaves.length} demande{leaves.length !== 1 ? "s" : ""}</div>
                    </div>
                  </div>
                  <div className="leave-list">
                    {leaves.length === 0 && (
                      <div style={{ color: "var(--text-muted)", fontSize: 14, padding: "16px 0" }}>
                        Aucune demande.
                      </div>
                    )}
                    {leaves.map((l) => (
                      <div className="leave-item" key={l.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                          }}
                        >
                          <div>
                            <div className="leave-item-dates">
                              {l.startDate} → {l.endDate}{" "}
                              <span className="leave-days">({l.days}j)</span>
                            </div>
                            {l.leaveType && (
                              <span className="leave-type-badge">
                                {l.leaveType}
                              </span>
                            )}
                            <div className="leave-item-reason">
                              {l.reason} — Emp. #{l.employeeId}
                            </div>
                            {(l.interimName || l.interimFunction) && (
                              <div className="leave-item-interim">
                                Intérimaire :{" "}
                                <strong>{l.interimName}</strong>
                                {l.interimFunction
                                  ? ` — ${l.interimFunction}`
                                  : ""}
                              </div>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                            {l.status === "pending" && (
                              <>
                                <button
                                  className="btn btn-success btn-sm"
                                  onClick={() => approveLeave(l.id)}
                                >
                                  Approuver
                                </button>
                                <button
                                  className="btn btn-sm"
                                  onClick={() => rejectLeave(l.id)}
                                >
                                  Refuser
                                </button>
                              </>
                            )}
                            {l.status !== "pending" && (
                              <span
                                className={`leave-status leave-status-${l.status}`}
                              >
                                {l.status === "approved"
                                  ? "Approuvé"
                                  : "Refusé"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
      {modal ? (
        <div className="modal-backdrop">
          <div className="modal">
            <h4>{modal.title}</h4>
            <p>{modal.message}</p>
            <div className="modal-actions">
              <button className="btn" onClick={modal.onCancel}>
                Annuler
              </button>
              <button className="btn btn-danger" onClick={modal.onConfirm}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Leave Available Modal */}
      {showLeaveModal && leaveAvailable && (
        <div className="modal-overlay" onClick={() => setShowLeaveModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2> Détail de vos jours disponibles</h2>
              <button
                className="modal-close"
                onClick={() => setShowLeaveModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 20 }}>
                <h3 style={{ marginTop: 0, color: "var(--primary)" }}>
                   Congés annuels
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Autorisés
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {leaveAvailable.annualLeaveAllowed}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Utilisés
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 600,
                        color: "var(--warning)",
                      }}
                    >
                      {leaveAvailable.annualLeaveUsed}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Disponibles
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 600,
                        color: "var(--success)",
                      }}
                    >
                      {leaveAvailable.annualLeaveAvailable}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ marginTop: 0, color: "var(--primary)" }}>
                   Permissions exceptionnelles
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Autorisées
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {leaveAvailable.permissionDaysAllowed}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Utilisées
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 600,
                        color: "var(--warning)",
                      }}
                    >
                      {leaveAvailable.permissionDaysUsed}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: 12,
                      background: "var(--bg-hover)",
                      borderRadius: 6,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      Disponibles
                    </div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 600,
                        color: "var(--success)",
                      }}
                    >
                      {leaveAvailable.permissionDaysAvailable}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-ghost"
                onClick={() => setShowLeaveModal(false)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowForgotModal(false);
            setForgotEmail("");
            setTempPassword("");
          }}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Mot de passe oublié</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setShowForgotModal(false);
                  setForgotEmail("");
                  setTempPassword("");
                }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {!tempPassword ? (
                <form
                  onSubmit={handleForgotPassword}
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 14 }}>
                    Entrez votre adresse email pour recevoir un mot de passe
                    temporaire.
                  </p>
                  <div>
                    <label className="form-label">Adresse email</label>
                    <input
                      className="auth-input"
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="votre@email.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <button className="btn btn-primary" type="submit">
                    Réinitialiser le mot de passe
                  </button>
                </form>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 36, color: "var(--success)" }}>OK</div>
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    Mot de passe temporaire :
                  </p>
                  <div
                    style={{
                      padding: "12px 24px",
                      background: "var(--bg-hover)",
                      borderRadius: 8,
                      fontFamily: "monospace",
                      fontSize: 20,
                      fontWeight: 700,
                      letterSpacing: 2,
                      color: "var(--primary)",
                    }}
                  >
                    {tempPassword}
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
                    Connectez-vous avec ce mot de passe puis changez-le dans les
                    paramètres.
                  </p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowForgotModal(false);
                  setForgotEmail("");
                  setTempPassword("");
                }}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
