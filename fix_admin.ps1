$path = "C:\Users\ITC-PROBOOK_2\Desktop\HRSuite_Project\frontend\src\App.js"
$content = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)

$adminStart = $content.IndexOf('{role === "admin" && !isRhWorkspace && (')
$mainEnd = $content.IndexOf('</main>', $adminStart) + '</main>'.Length

$before = $content.Substring(0, $adminStart)
$after = $content.Substring($mainEnd)

$newAdmin = @'
{role === "admin" && !isRhWorkspace && (
            <div className="grid-2" style={{ marginTop: 18 }}>
              <div>
                <div className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {editingId ? "✏️ Modifier l'employé" : "➕ Ajouter un employé"}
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
                      <div className="card-title">👥 Tous les employés</div>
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
                      <div className="card-title">🗓️ Demandes de congé</div>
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
                                🔄 Intérimaire :{" "}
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
                                  ? "✅ Approuvé"
                                  : "❌ Refusé"}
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
'@

$newContent = $before + $newAdmin + $after
[System.IO.File]::WriteAllText($path, $newContent, [System.Text.Encoding]::UTF8)
Write-Host "Done! File size: $($newContent.Length) chars"
