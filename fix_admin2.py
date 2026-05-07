# -*- coding: utf-8 -*-
path = r'C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Find boundaries
admin_marker = 'role === "admin" && !isRhWorkspace && ('
# Include the { before
start = content.find('{' + admin_marker) 
if start == -1:
    start = content.find(admin_marker) - 1

main_end_marker = '</main>'
end = content.find(main_end_marker, start) + len(main_end_marker)

print(f"Admin section: chars {start} to {end} ({end-start} chars)")
print("First 100 chars of section:", repr(content[start:start+100]))

before = content[:start]
after = content[end:]

new_admin = r"""{role === "admin" && !isRhWorkspace && (
            <div className="grid-2" style={{ marginTop: 18 }}>
              <div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {editingId ? "\u270f\ufe0f Modifier l'employ\u00e9" : "\u2795 Ajouter un employ\u00e9"}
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
                      <div className="card-title">\U0001f465 Tous les employ\u00e9s</div>
                      <div className="card-subtitle">{employees.length} collaborateur{employees.length !== 1 ? "s" : ""}</div>
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Employ\u00e9</th>
                        <th>Poste</th>
                        <th>D\u00e9pt</th>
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
                          <td>{e.position || "\u2014"}</td>
                          <td>{e.dept || "\u2014"}</td>
                          <td>
                            <span className="contract-tag">
                              {e.contractType || "\u2014"}
                            </span>
                          </td>
                          <td>
                            {e.salary != null && e.salary !== ""
                              ? `${Number(e.salary).toLocaleString("fr-FR")} FCFA`
                              : "\u2014"}
                          </td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {e.email || "\u2014"}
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
                      <div className="card-title">\U0001f5d3\ufe0f Demandes de cong\u00e9</div>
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
                              {l.startDate} \u2192 {l.endDate}{" "}
                              <span className="leave-days">({l.days}j)</span>
                            </div>
                            {l.leaveType && (
                              <span className="leave-type-badge">
                                {l.leaveType}
                              </span>
                            )}
                            <div className="leave-item-reason">
                              {l.reason} \u2014 Emp. #{l.employeeId}
                            </div>
                            {(l.interimName || l.interimFunction) && (
                              <div className="leave-item-interim">
                                \U0001f504 Int\u00e9rimaire :{" "}
                                <strong>{l.interimName}</strong>
                                {l.interimFunction
                                  ? ` \u2014 ${l.interimFunction}`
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
                                  ? "\u2705 Approuv\u00e9"
                                  : "\u274c Refus\u00e9"}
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
      </main>"""

new_content = before + new_admin + after
with open(path, 'w', encoding='utf-8', newline='') as f:
    f.write(new_content)

print(f"Written: {len(new_content)} chars")
print("Admin section sample:", repr(new_admin[:200]))
