import React, { useState, useEffect } from 'react';
import { studentAdminApi, feeStructureApi, departmentApi, accountsApi } from '../../services/api';
import {
  Users,
  UserPlus,
  Search,
  Percent,
  ShieldAlert,
  CheckCircle2,
  X,
  AlertCircle,
  Building,
  DollarSign,
  GraduationCap,
  Sparkles,
  Upload,
  FileSpreadsheet,
  Download,
  FileText
} from 'lucide-react';

const SAMPLE_BATCH_CSV = `studentIdNumber,fullName,email,programmeCode,batchNumber,currentSemester,tuitionWaiverPercentage,scholarshipCategory
231-115-101,Tahmid Hasan,tahmid101@metrouni.edu.bd,BSC_CSE,56,7,20,MERIT
231-115-102,Nusrat Jahan,nusrat102@metrouni.edu.bd,BSC_CSE,56,7,15,FEMALE_WAIVER
231-115-103,Tanvir Ahmed,tanvir103@metrouni.edu.bd,BBA,56,5,0,NONE
231-115-104,Sadia Rahman,sadia104@metrouni.edu.bd,BSC_SWE,56,6,25,MERIT`;

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterWaiver, setFilterWaiver] = useState('ALL'); // 'ALL' | 'WITH_WAIVER' | 'NO_WAIVER'
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterBatch, setFilterBatch] = useState('ALL');
  const [filterPreset, setFilterPreset] = useState('ALL');
  const [departments, setDepartments] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);

  // Create Student Modal
  const [createModal, setCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [previewFee, setPreviewFee] = useState(null);

  const [form, setForm] = useState({
    studentIdNumber: '',
    fullName: '',
    email: '',
    phoneNumber: '',
    departmentId: '',
    programmeCode: 'BSC_CSE',
    degreeType: 'UNDERGRADUATE',
    batchNumber: 56,
    intake: 56,
    currentSemester: 7,
    academicStatus: 'REGULAR',
    guardianName: '',
    guardianPhone: '',
    address: 'Sylhet, Bangladesh',
    tuitionWaiverPercentage: 0,
    waiverStartDate: '2026-01-01',
    waiverExpiryDate: '2026-12-31',
    scholarshipCategory: 'NONE',
    fineException: false,
    specialAdjustmentBdt: 0
  });

  // Bulk CSV Import Modal
  const [csvModal, setCsvModal] = useState(false);
  const [csvContent, setCsvContent] = useState(SAMPLE_BATCH_CSV);
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvResult, setCsvResult] = useState(null);

  // Waiver Edit Modal
  const [waiverModal, setWaiverModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [waiverForm, setWaiverForm] = useState({
    waiverPercentage: 0,
    scholarshipCategory: 'MERIT',
    reason: 'Updated based on Academic Council approval',
    startDate: '2026-01-01',
    expiryDate: '2026-12-31'
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [sRes, dRes, fRes] = await Promise.all([
        studentAdminApi.list(),
        departmentApi.list(),
        feeStructureApi.list()
      ]);

      if (sRes.data.success) setStudents(sRes.data.students);
      if (dRes.data.success) {
        setDepartments(dRes.data.departments);
        if (dRes.data.departments.length > 0 && !form.departmentId) {
          const cseDept = dRes.data.departments.find((d) => d.code === 'CSE') || dRes.data.departments[0];
          setForm((prev) => ({ ...prev, departmentId: cseDept.id }));
        }
      }
      if (fRes.data.success) {
        setFeeStructures(fRes.data.feeStructures);
        const defStructure = fRes.data.feeStructures.find((f) => f.programmeCode === 'BSC_CSE');
        if (defStructure) setPreviewFee(defStructure);
      }
    } catch (err) {
      console.error('Error fetching student admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProgrammeChange = (code) => {
    const selected = feeStructures.find((f) => f.programmeCode === code);
    setPreviewFee(selected || null);
    const isGrad = selected?.degreeLevel === 'GRADUATE';
    setForm((prev) => ({
      ...prev,
      programmeCode: code,
      degreeType: isGrad ? 'GRADUATE' : 'UNDERGRADUATE'
    }));
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const res = await studentAdminApi.create(form);
      if (res.data.success) {
        setCreateModal(false);
        fetchInitialData();
        alert(
          `Student ${res.data.student.studentIdNumber} registered! They can now log in directly using their Student ID without a password.`
        );
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvContent(String(reader.result || ''));
      setCsvResult(null);
    };
    reader.readAsText(file);
  };

  const handleBulkCsvSubmit = async (e) => {
    e.preventDefault();
    if (!csvContent.trim()) return;
    try {
      setImportingCsv(true);
      const res = await studentAdminApi.bulkImport({ csvContent });
      if (res.data.success) {
        setCsvResult(res.data);
        fetchInitialData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Bulk CSV import failed.');
    } finally {
      setImportingCsv(false);
    }
  };

  const downloadReportWithAuth = async (url, filename) => {
    try {
      const token = localStorage.getItem('cpcs_token');
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to export report');
      const blob = await res.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(err.message || 'Export failed.');
    }
  };

  const openWaiverModal = (student) => {
    setSelectedStudent(student);
    setWaiverForm({
      waiverPercentage: Number(student.tuitionWaiverPercentage) || 0,
      scholarshipCategory: student.scholarshipCategory || 'MERIT',
      reason: 'Academic Excellence & Merit Award',
      startDate: student.waiverStartDate ? student.waiverStartDate.split('T')[0] : '2026-01-01',
      expiryDate: student.waiverExpiryDate ? student.waiverExpiryDate.split('T')[0] : '2026-12-31'
    });
    setWaiverModal(true);
  };

  const handleSaveWaiver = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      const res = await studentAdminApi.assignWaiver(selectedStudent.id, waiverForm);
      if (res.data.success) {
        setWaiverModal(false);
        fetchInitialData();
        alert(res.data.message || 'Waiver updated successfully.');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update waiver.');
    }
  };

  // Filter students with multi-query support
  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    const matchQuery =
      s.studentIdNumber.toLowerCase().includes(q) ||
      (s.user?.fullName && s.user.fullName.toLowerCase().includes(q)) ||
      (s.user?.email && s.user.email.toLowerCase().includes(q)) ||
      (s.programme?.title && s.programme.title.toLowerCase().includes(q)) ||
      (s.programme?.code && s.programme.code.toLowerCase().includes(q)) ||
      (s.programme?.department?.code && s.programme.department.code.toLowerCase().includes(q));

    if (!matchQuery) return false;

    if (filterWaiver === 'WITH_WAIVER' && Number(s.tuitionWaiverPercentage) === 0) return false;
    if (filterWaiver === 'NO_WAIVER' && Number(s.tuitionWaiverPercentage) > 0) return false;

    if (filterDept !== 'ALL') {
      const deptCode = s.programme?.department?.code || '';
      if (deptCode.toUpperCase() !== filterDept.toUpperCase()) return false;
    }

    if (filterBatch !== 'ALL') {
      if (String(s.batchNumber) !== filterBatch) return false;
    }

    if (filterPreset === 'CLEARED_CONVOCATION') return s.studentIdNumber === '231-115-115';
    if (filterPreset === 'PENDING_SLIP') return s.studentIdNumber === '232-118-055';
    if (filterPreset === 'OVERDUE_FINES') return s.studentIdNumber === '233-112-019';
    if (filterPreset === 'LIBRARY_HOLDS') return s.studentIdNumber === '223-116-088';
    if (filterPreset === 'BANGLA_QR') return s.studentIdNumber === '231-120-007';
    if (filterPreset === 'FRESH_INTAKE') return s.studentIdNumber === '241-114-033';
    if (filterPreset === 'FULL_WAIVER') return Number(s.tuitionWaiverPercentage) === 100;

    return true;
  });

  // Calculate live preview financial numbers
  const baseTuition = previewFee ? Number(previewFee.monthlyCreditFee) : 8000;
  const waiverPct = Number(form.tuitionWaiverPercentage) || 0;
  const discountAmt = Math.round((baseTuition * waiverPct) / 100);
  const netMonthlyTuition = baseTuition - discountAmt;

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Student Management, Batch Onboarding & Financial Reports
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Passwordless Student ID Access • Bulk CSV Intake Onboarding • Programme Fee & Waiver Controls • Batch PDF/CSV Exports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => downloadReportWithAuth(accountsApi.exportDefaultersPdfUrl, 'MU_Defaulters_Report.pdf')}
            className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Defaulters PDF
          </button>

          <button
            onClick={() => downloadReportWithAuth(accountsApi.exportDefaultersCsvUrl, 'MU_Defaulters_Report.csv')}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            Defaulters CSV
          </button>

          <button
            onClick={() => downloadReportWithAuth(accountsApi.exportCollectionsPdfUrl, 'MU_Collections_Report.pdf')}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-xl text-xs transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Collection Report PDF
          </button>

          <button
            onClick={() => {
              setCsvResult(null);
              setCsvModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs transition shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-300" />
            Bulk CSV Import
          </button>

          <button
            onClick={() => setCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0f2b5c] hover:bg-[#1a3d7c] text-white font-bold rounded-2xl text-xs transition shadow-md"
          >
            <UserPlus className="w-4 h-4 text-amber-400" />
            Register Student
          </button>
        </div>
      </div>

      {/* Quick Preset Query Pills */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Demo Student Queries & Scenarios
          </span>
          <span className="text-[11px] text-slate-400 font-medium">Click any preset to filter immediately</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {[
            { id: 'ALL', label: `All Roster (${students.length})`, color: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
            { id: 'CLEARED_CONVOCATION', label: '🎯 Graduating Cleared (Chaity)', color: 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100' },
            { id: 'PENDING_SLIP', label: '💰 Pending Bank Slip (Tanvir)', color: 'bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100' },
            { id: 'OVERDUE_FINES', label: '⚠️ Overdue Late Fine (Sadia)', color: 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100' },
            { id: 'LIBRARY_HOLDS', label: '📚 Library Flagged Hold (Mahdi)', color: 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100' },
            { id: 'BANGLA_QR', label: '⚡ Bangla QR Settled (Nusrat)', color: 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100' },
            { id: 'FRESH_INTAKE', label: '🌱 Fresh Intake (Rashed)', color: 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100' },
            { id: 'FULL_WAIVER', label: '⭐ 100% Full Waiver (Farhana)', color: 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100' }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setFilterPreset(pill.id);
                if (pill.id === 'ALL') {
                  setFilterDept('ALL');
                  setFilterBatch('ALL');
                  setFilterWaiver('ALL');
                  setSearch('');
                }
              }}
              className={`px-3 py-1.5 rounded-xl transition text-xs font-bold ${
                filterPreset === pill.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : pill.color
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Filter and Search Bar */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by ID, Name or Email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-semibold shrink-0">Dept:</span>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
            >
              <option value="ALL">All Departments</option>
              <option value="CSE">CSE (Computer Science)</option>
              <option value="SWE">SWE (Software Engg)</option>
              <option value="EEE">EEE (Electrical)</option>
              <option value="BBA">BBA (Business Admin)</option>
              <option value="LAW">LAW (Law & Justice)</option>
              <option value="ENG">ENG (English)</option>
              <option value="ECO">ECO (Economics)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-semibold shrink-0">Batch:</span>
            <select
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
            >
              <option value="ALL">All Batches</option>
              <option value="55">Batch 55 (7th/8th Sem)</option>
              <option value="56">Batch 56 (8th Sem)</option>
              <option value="57">Batch 57 (6th Sem)</option>
              <option value="58">Batch 58 (3rd/4th Sem)</option>
              <option value="59">Batch 59 (2nd Sem)</option>
              <option value="60">Batch 60 (1st Sem)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-semibold shrink-0">Waiver:</span>
            <select
              value={filterWaiver}
              onChange={(e) => setFilterWaiver(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700"
            >
              <option value="ALL">All Waivers</option>
              <option value="WITH_WAIVER">Has Waiver (&gt; 0%)</option>
              <option value="NO_WAIVER">Standard (0% Waiver)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Students Directory Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Student ID & Name</th>
                <th className="py-3 px-4">Programme & Dept</th>
                <th className="py-3 px-4">Batch / Sem</th>
                <th className="py-3 px-4">Tuition Waiver %</th>
                <th className="py-3 px-4">Login Mode</th>
                <th className="py-3 px-4">Academic Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    Loading student directory...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    No students matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900 text-[13px]">{s.studentIdNumber}</div>
                      <div className="font-semibold text-slate-700">{s.user?.fullName}</div>
                      <div className="text-[10px] text-slate-400">{s.user?.email}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{s.programme?.title || s.programme?.name || s.programme?.code}</div>
                      <div className="text-[10px] text-slate-500 font-medium">{s.programme?.department?.name}</div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-600">
                      <div>Batch {s.batchNumber || '—'}</div>
                      <div className="text-[10px] text-slate-400">Sem {s.currentSemester || '—'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      {Number(s.tuitionWaiverPercentage) > 0 ? (
                        <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold">
                          <Percent className="w-3 h-3 text-emerald-600" />
                          {Number(s.tuitionWaiverPercentage)}% Waiver
                        </div>
                      ) : (
                        <span className="text-slate-400 font-medium">0% (Standard)</span>
                      )}
                      {s.scholarshipCategory && s.scholarshipCategory !== 'NONE' && (
                        <div className="text-[9px] text-emerald-600 font-semibold mt-0.5 uppercase tracking-wide">
                          {s.scholarshipCategory.replace('_', ' ')}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        Direct ID Login
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                          s.academicStatus === 'REGULAR'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {s.academicStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openWaiverModal(s)}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold flex items-center gap-1 transition"
                          title="Assign or modify tuition waiver"
                        >
                          <Percent className="w-3 h-3" />
                          Configure Waiver
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BULK CSV IMPORT MODAL */}
      {csvModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                  Bulk Student Batch Onboarding (CSV Import)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automatically provisions Student IDs (passwordless login), programme fees, waivers, and 4-installment invoices
                </p>
              </div>
              <button
                onClick={() => setCsvModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkCsvSubmit} className="space-y-4 mt-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-bold transition">
                  <Upload className="w-4 h-4" />
                  Upload .CSV File
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setCsvContent(SAMPLE_BATCH_CSV);
                    setCsvResult(null);
                  }}
                  className="text-blue-600 hover:underline font-bold"
                >
                  Reset to Sample Batch 56 CSV Template
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  CSV Batch Content (Editable)
                </label>
                <textarea
                  rows="7"
                  value={csvContent}
                  onChange={(e) => setCsvContent(e.target.value)}
                  className="w-full p-3 bg-slate-900 text-emerald-300 font-mono text-[11px] rounded-2xl border border-slate-700 focus:outline-none"
                />
              </div>

              {csvResult && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-950 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    {csvResult.message}
                  </div>
                  <div className="text-[11px] text-emerald-700">
                    Created: <span className="font-bold">{csvResult.createdCount}</span> • Skipped/Existing:{' '}
                    <span className="font-bold">{csvResult.skippedCount}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCsvModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={importingCsv}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl shadow-md"
                >
                  {importingCsv ? 'Importing Batch...' : 'Execute Bulk CSV Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE STUDENT MODAL */}
      {createModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-blue-600" />
                  Metropolitan University Student Registration
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pre-loads official Bateshwar fee structure and enables passwordless Student ID login
                </p>
              </div>
              <button
                onClick={() => setCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateStudent} className="space-y-5 mt-4 text-xs">
              {/* Section 1: Identity & Direct Student ID Login */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  1. Student Identity (Passwordless Student ID Authentication)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Student ID Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 231-115-099"
                      value={form.studentIdNumber}
                      onChange={(e) => setForm({ ...form, studentIdNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jane Doe"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="student@metrouni.edu.bd"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="text"
                      placeholder="017XXXXXXXX"
                      value={form.phoneNumber}
                      onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Academic Status</label>
                    <select
                      value={form.academicStatus}
                      onChange={(e) => setForm({ ...form, academicStatus: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold"
                    >
                      <option value="REGULAR">REGULAR</option>
                      <option value="PROBATION">PROBATION</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="ALUMNI">ALUMNI</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800 font-medium w-full">
                      No password required — Student logs in directly with <span className="font-mono font-bold">{form.studentIdNumber || 'Student ID'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Department & Academic Programme */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  2. Programme Selection (Auto-Loads Official Fees)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Department *</label>
                    <select
                      required
                      value={form.departmentId}
                      onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Academic Programme *</label>
                    <select
                      required
                      value={form.programmeCode}
                      onChange={(e) => handleProgrammeChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-blue-400 rounded-xl font-bold text-slate-900"
                    >
                      <optgroup label="Undergraduate Programmes">
                        <option value="BSC_CSE">B.Sc. in CSE (Tk. 8,000/mo)</option>
                        <option value="BSC_SWE">B.Sc. in SWE (Tk. 8,000/mo)</option>
                        <option value="BSC_DATA_SCI">B.Sc. in Data Science (Tk. 8,000/mo)</option>
                        <option value="BSC_EEE">B.Sc. in EEE (Tk. 7,000/mo)</option>
                        <option value="BBA">BBA (Tk. 7,000/mo)</option>
                        <option value="BSS_ECONOMICS">BSS Economics (Tk. 5,000/mo)</option>
                        <option value="BA_ENGLISH">BA English (Tk. 6,000/mo)</option>
                        <option value="LLB_HONS">LLB Honours (Tk. 8,000/mo)</option>
                      </optgroup>
                      <optgroup label="Graduate Programmes">
                        <option value="MBA_GENERAL">MBA General (Tk. 4,000/mo)</option>
                        <option value="MBA_REGULAR">MBA Regular (Tk. 4,000/mo)</option>
                        <option value="MA_ENG_PRELIM">MA English Preliminary (Tk. 4,000/mo)</option>
                        <option value="MA_ENG_FINAL">MA English Final (Tk. 4,000/mo)</option>
                        <option value="LLB_PRELIM">LLB Preliminary (Tk. 4,000/mo)</option>
                        <option value="LLB_FINAL">LLB Final (Tk. 4,000/mo)</option>
                        <option value="LLM_1_YR">LLM 1 Year (Tk. 4,000/mo)</option>
                        <option value="LLM_2_YR">LLM 2 Year (Tk. 4,000/mo)</option>
                        <option value="MSS_ECONOMICS">MSS Economics (Tk. 4,000/mo)</option>
                        <option value="MSC_MIS">MSc MIS (Tk. 4,000/mo)</option>
                        <option value="CSE_DIPLOMA">CSE Diploma Holder (Tk. 5,000/mo)</option>
                        <option value="EEE_DIPLOMA">EEE Diploma Holder (Tk. 5,000/mo)</option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Batch Number / Intake</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Batch"
                        value={form.batchNumber}
                        onChange={(e) => setForm({ ...form, batchNumber: parseInt(e.target.value, 10) || 1 })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                      />
                      <input
                        type="number"
                        placeholder="Intake"
                        value={form.intake}
                        onChange={(e) => setForm({ ...form, intake: parseInt(e.target.value, 10) || 1 })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Financial Configuration & Tuition Waiver */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>3. Financial Configuration & Tuition Waiver</span>
                  <span className="text-[10px] text-blue-600 font-semibold lowercase">
                    *waiver applies strictly to tuition
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tuition Waiver % (0 - 100)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={form.tuitionWaiverPercentage}
                        onChange={(e) =>
                          setForm({ ...form, tuitionWaiverPercentage: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-emerald-700"
                      />
                      <Percent className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Scholarship Category</label>
                    <select
                      value={form.scholarshipCategory}
                      onChange={(e) => setForm({ ...form, scholarshipCategory: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800"
                    >
                      <option value="NONE">None (Standard Tuition)</option>
                      <option value="MERIT">Academic Merit Award</option>
                      <option value="FREEDOM_FIGHTER">Freedom Fighter Ward</option>
                      <option value="NEED_BASED">Need-Based Financial Aid</option>
                      <option value="SIBLING_DISCOUNT">Sibling / Family Discount</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="fineException"
                      checked={form.fineException}
                      onChange={(e) => setForm({ ...form, fineException: e.target.checked })}
                      className="w-4 h-4 text-amber-600 rounded"
                    />
                    <label htmlFor="fineException" className="font-bold text-slate-700 text-xs cursor-pointer">
                      Grant Late-Fine Exemption
                    </label>
                  </div>
                </div>

                {/* Financial Calculation Live Preview Banner */}
                <div className="bg-blue-900 text-white p-3.5 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs">
                  <div>
                    <div className="font-bold text-amber-300">
                      Live Financial Calculation ({form.programmeCode})
                    </div>
                    <div className="text-[11px] text-blue-200">
                      Base: Tk. {baseTuition.toLocaleString()} • Waiver {waiverPct}% (-Tk. {discountAmt.toLocaleString()})
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-blue-200 uppercase tracking-wider block font-semibold">
                      Net Monthly Tuition
                    </span>
                    <span className="text-lg font-black font-mono text-emerald-300">
                      Tk. {netMonthlyTuition.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-[#0f2b5c] hover:bg-[#1a3d7c] text-white font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Registering Student...' : 'Create Student Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WAIVER MODAL */}
      {waiverModal && selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-bold text-base text-slate-900 mb-1 flex items-center gap-2">
              <Percent className="w-5 h-5 text-emerald-600" />
              Configure Tuition Waiver
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Student: <span className="font-bold font-mono text-slate-800">{selectedStudent.studentIdNumber}</span> (
              {selectedStudent.user?.fullName})
            </p>

            <form onSubmit={handleSaveWaiver} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tuition Waiver Percentage (0 - 100%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  required
                  value={waiverForm.waiverPercentage}
                  onChange={(e) => setWaiverForm({ ...waiverForm, waiverPercentage: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-700 text-base"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Scholarship Category</label>
                <select
                  value={waiverForm.scholarshipCategory}
                  onChange={(e) => setWaiverForm({ ...waiverForm, scholarshipCategory: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  <option value="MERIT">Academic Merit Award</option>
                  <option value="FREEDOM_FIGHTER">Freedom Fighter Ward</option>
                  <option value="NEED_BASED">Need-Based Financial Aid</option>
                  <option value="SIBLING_DISCOUNT">Sibling / Family Discount</option>
                  <option value="NONE">None (Revoke Waiver)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Administrative Reason for Modification</label>
                <textarea
                  rows="2"
                  required
                  placeholder="e.g. Approved by Vice Chancellor per Semester Result"
                  value={waiverForm.reason}
                  onChange={(e) => setWaiverForm({ ...waiverForm, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWaiverModal(false)}
                  className="w-1/2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
                >
                  Save Waiver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
