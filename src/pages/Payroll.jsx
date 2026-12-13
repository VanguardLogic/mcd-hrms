import { useState, useEffect } from "react";
import { Wallet, Pencil } from "lucide-react";
import { showStaff, getPayrollData, updatePayroll, getMyPayroll } from "../backend";

function Payroll({ role, user }) {
  const [employees, setEmployees] = useState([]);
  const [payrollData, setPayrollData] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [myPayroll, setMyPayroll] = useState(null);

  useEffect(() => {
    if (role === "admin") {
      getPayrollData().then(setPayrollData);
      const unsubscribe = showStaff((list) => {
        setEmployees(list);
      });
      return () => {
        if (typeof unsubscribe === "function") unsubscribe();
      };
    }
  }, [role]);

  useEffect(() => {
    if ((role === "employee" || role === "hr") && user?.email) {
      getMyPayroll(user.email).then(setMyPayroll);
    }
  }, [role, user]);

  async function handleSave(e, empId) {
    e.preventDefault();
    setSaving(true);

    const basic = Number(e.target.basic.value) || 0;
    const da = Number(e.target.da.value) || 0;
    const hra = Number(e.target.hra.value) || 0;

    try {
      await updatePayroll(empId, basic, da, hra);
      setPayrollData((old) => ({
        ...old,
        [empId]: { basic, da, hra, total: basic + da + hra },
      }));
      setEditingId(null);
    } catch (error) {
      alert("Error saving: " + error.message);
    } finally {
      setSaving(false);
    }
  }

  function getTotal(empId) {
    const data = payrollData[empId];
    if (!data) return 0;
    return (data.basic || 0) + (data.da || 0) + (data.hra || 0);
  }

  if (role === "employee" || role === "hr") {
    return (
      <div>
        <div className="d-flex align-items-center gap-2 mb-4">
          <Wallet size={20} strokeWidth={1.75} className="text-primary" />
          <h4 className="fw-semibold mb-0">My salary</h4>
        </div>

        {!myPayroll ? (
          <div className="card rounded-4 p-5 text-center bg-white">
            <p className="text-muted mb-0">Salary details not available yet. Contact HR.</p>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-md-6">
              <div className="card rounded-4 p-4 bg-white h-100">
                <h5 className="fw-semibold mb-4">Salary breakdown</h5>
                <table className="table table-borderless mb-0">
                  <tbody>
                    <tr>
                      <td className="text-muted">Basic salary</td>
                      <td className="text-end fw-medium tabular-nums">₹{(myPayroll.basic || 0).toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Dearness allowance (DA)</td>
                      <td className="text-end fw-medium tabular-nums">₹{(myPayroll.da || 0).toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">House rent allowance (HRA)</td>
                      <td className="text-end fw-medium tabular-nums">₹{(myPayroll.hra || 0).toLocaleString()}</td>
                    </tr>
                    <tr className="border-top">
                      <td className="fw-semibold pt-3">
                        Total monthly salary
                        <div className="small fw-normal text-muted mt-1">Credited on last working day</div>
                      </td>
                      <td className="text-end fw-semibold text-success fs-4 pt-3 tabular-nums">
                        ₹{((myPayroll.basic || 0) + (myPayroll.da || 0) + (myPayroll.hra || 0)).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card rounded-4 p-4 h-100 text-white" style={{ backgroundColor: "#1a237e" }}>
                <h5 className="fw-semibold mb-3">Annual package</h5>
                <div className="display-5 fw-semibold tabular-nums mb-2">
                  ₹{(((myPayroll.basic || 0) + (myPayroll.da || 0) + (myPayroll.hra || 0)) * 12).toLocaleString()}
                </div>
                <p className="opacity-75 small mb-0">Gross annual compensation before deductions</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-1">
        <Wallet size={20} strokeWidth={1.75} className="text-primary" />
        <h4 className="fw-semibold mb-0">Payroll &amp; compensation</h4>
      </div>
      <p className="text-muted small mb-4">Attendance-linked monthly salary structure across staff.</p>

      <div className="card rounded-4 overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="py-3">Department</th>
                <th className="py-3 text-end">Basic (₹)</th>
                <th className="py-3 text-end">DA (₹)</th>
                <th className="py-3 text-end">HRA (₹)</th>
                <th className="py-3 text-end">Total (₹)</th>
                <th className="py-3 text-center">Edit</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No employees found
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="align-middle">
                    {editingId === emp.id ? (
                      <td colSpan="7" className="p-3">
                        <form className="row g-2 align-items-center" onSubmit={(e) => handleSave(e, emp.id)}>
                          <div className="col-12 col-sm-auto">
                            <strong>{emp.name}</strong>
                          </div>
                          <div className="col-4 col-sm">
                            <input
                              type="number"
                              name="basic"
                              className="form-control form-control-sm"
                              placeholder="Basic"
                              defaultValue={payrollData[emp.id]?.basic || ""}
                            />
                          </div>
                          <div className="col-4 col-sm">
                            <input
                              type="number"
                              name="da"
                              className="form-control form-control-sm"
                              placeholder="DA"
                              defaultValue={payrollData[emp.id]?.da || ""}
                            />
                          </div>
                          <div className="col-4 col-sm">
                            <input
                              type="number"
                              name="hra"
                              className="form-control form-control-sm"
                              placeholder="HRA"
                              defaultValue={payrollData[emp.id]?.hra || ""}
                            />
                          </div>
                          <div className="col-12 col-sm-auto d-flex gap-2">
                            <button className="btn btn-sm btn-success" disabled={saving}>
                              Save
                            </button>
                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setEditingId(null)}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      </td>
                    ) : (
                      <>
                        <td className="px-4 fw-medium">{emp.name}</td>
                        <td>{emp.dept}</td>
                        <td className="text-end tabular-nums">{payrollData[emp.id]?.basic?.toLocaleString() || "-"}</td>
                        <td className="text-end tabular-nums">{payrollData[emp.id]?.da?.toLocaleString() || "-"}</td>
                        <td className="text-end tabular-nums">{payrollData[emp.id]?.hra?.toLocaleString() || "-"}</td>
                        <td className="text-end fw-semibold text-success tabular-nums">
                          ₹{getTotal(emp.id).toLocaleString()}
                        </td>
                        <td className="text-center">
                          {emp.email === user.email ? (
                            <span className="badge bg-light text-muted border">Self</span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                              onClick={() => setEditingId(emp.id)}
                            >
                              <Pencil size={13} strokeWidth={1.75} />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Payroll;
