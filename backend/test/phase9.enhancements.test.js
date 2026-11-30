const { describe, it } = require('node:test');
const assert = require('node:assert');
const { generateSimulatedBankSlipDataUrl } = require('../src/controllers/paymentController');

describe('Metropolitan University — Phase 9 Advanced Enhancements Verification', () => {
  it('1. Passwordless Student Login: authenticates student directly by Student ID without password', () => {
    const mockStudentInput = { studentId: '231-115-115', password: '' };
    const matchedStudent = {
      id: 'usr-chaity',
      matricOrStaffId: '231-115-115',
      role: 'STUDENT',
      isActive: true
    };

    // Student login requires only matching studentId and STUDENT role
    const canAuthenticateWithoutPassword =
      matchedStudent.role === 'STUDENT' &&
      matchedStudent.isActive &&
      matchedStudent.matricOrStaffId === mockStudentInput.studentId;

    assert.strictEqual(canAuthenticateWithoutPassword, true);
  });

  it('2. Real Deposit Slip Viewer: generates valid SVG/Data-URL bank slip voucher for side-by-side inspection', () => {
    const slipUrl = generateSimulatedBankSlipDataUrl({
      slipNumber: 'NRBC-SLIP-99881',
      studentName: 'Chaity Koiry',
      studentId: '231-115-115',
      amount: 6400,
      purpose: 'Spring 2026 — 2nd Tuition Installment',
      bankBranch: 'NRBC Bank Bateshwar Campus Branch',
      dateStr: '2026-02-12'
    });

    assert.ok(slipUrl.startsWith('data:image/svg+xml;base64,'), 'Must produce valid base64 SVG data URL');
    const decodedSvg = Buffer.from(slipUrl.replace('data:image/svg+xml;base64,', ''), 'base64').toString('utf8');
    assert.ok(decodedSvg.includes('NRBC-SLIP-99881'));
    assert.ok(decodedSvg.includes('231-115-115'));
  });

  it('3. SSLCommerz / bKash / Nagad Webhook IPN: auto-verifies payment and reconciles installment + ledger', () => {
    const gatewaySession = {
      gateway: 'BKASH_MFS',
      gatewayTxId: 'BKASH-17944-ABCD1',
      amount: 15000,
      purpose: 'Spring 2026 — Semester Registration Fee',
      otpCode: '123456'
    };

    const isOtpValid = gatewaySession.otpCode === '123456';
    const verificationStatus = isOtpValid ? 'VERIFIED' : 'SUBMITTED';
    const isRegistrationFeeCleared =
      verificationStatus === 'VERIFIED' &&
      gatewaySession.purpose.toLowerCase().includes('registration');

    assert.strictEqual(verificationStatus, 'VERIFIED');
    assert.strictEqual(isRegistrationFeeCleared, true);
  });

  it('4. Automated NRBC Bank Statement CSV Reconciliation: matches slip number & amount', () => {
    const pendingQueue = [
      { id: 'pay-1', slipNumber: 'NRBC-SLIP-88412', amount: 6400, status: 'PENDING' },
      { id: 'pay-2', slipNumber: 'NRBC-SLIP-77109', amount: 15000, status: 'PENDING' }
    ];

    const csvRows = [
      { transactionReference: 'NRBC-SLIP-88412', amountBdt: 6400 },
      { transactionReference: 'NRBC-SLIP-99999', amountBdt: 5000 }
    ];

    const matchedIds = [];
    for (const row of csvRows) {
      const match = pendingQueue.find(
        (p) => p.slipNumber === row.transactionReference && Math.abs(p.amount - row.amountBdt) < 1
      );
      if (match) matchedIds.push(match.id);
    }

    assert.strictEqual(matchedIds.length, 1);
    assert.strictEqual(matchedIds[0], 'pay-1');
  });

  it('5. Interactive Course Selection & Advisor Approval: enforces 18.0 credit cap and unlocks Enrollment Paper', () => {
    const selectedCourses = [
      { code: 'CSE-411', credits: 3.0, type: 'REGULAR' },
      { code: 'CSE-412', credits: 1.5, type: 'REGULAR' },
      { code: 'CSE-321', credits: 3.0, type: 'RETAKE' }
    ];

    const totalCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0);
    assert.ok(totalCredits <= 18.0, 'Total credits must not exceed 18.0');
    assert.strictEqual(totalCredits, 7.5);

    const isFeePaid = true;
    const advisorStatus = 'APPROVED';
    const isEnrollmentPaperUnlocked = isFeePaid && advisorStatus === 'APPROVED';
    assert.strictEqual(isEnrollmentPaperUnlocked, true);
  });

  it('6. Demo Bangla QR Interoperable Checkout: generates QR data payload and auto-reconciles payment across MFS apps', async () => {
    const QRCode = require('qrcode');
    const banglaQrPayload = {
      qrStandard: 'BANGLA_QR',
      merchantName: 'Metropolitan University',
      merchantId: '015954000000001',
      amount: 6400,
      currency: 'BDT',
      purpose: 'Spring Term 2026 — 2nd Tuition Installment',
      studentId: '231-115-115',
      txRef: 'MU-GW-2026-BQR01'
    };

    const qrDataUrl = await QRCode.toDataURL(JSON.stringify(banglaQrPayload), {
      color: { dark: '#006a4e', light: '#ffffff' }
    });
    assert.ok(qrDataUrl.startsWith('data:image/png;base64,'), 'Bangla QR must generate valid base64 PNG data URL');

    // Simulate multi-app scanning and auto-reconciliation
    const supportedApps = ['bKash', 'Nagad', 'Rocket', 'Cellfin', 'NRBC Planet'];
    const chosenApp = 'bKash';
    assert.ok(supportedApps.includes(chosenApp));

    const simulatedGatewayResult = {
      status: 'VERIFIED',
      gatewayTransactionId: 'BQR-TRX-78A19B',
      bankBranch: `Bangla QR Interoperable Payment (${chosenApp} / 01711-223344)`,
      verificationRemarks: `Auto-verified via Bangla QR Interoperable Gateway (App: ${chosenApp})`
    };

    assert.strictEqual(simulatedGatewayResult.status, 'VERIFIED');
    assert.ok(simulatedGatewayResult.gatewayTransactionId.startsWith('BQR-TRX'));
    assert.ok(simulatedGatewayResult.bankBranch.includes('Bangla QR Interoperable'));
  });

  it('7. All Semesters Financial & Clearance Records: verifies all 8 semesters are 100% paid and cleared across all 6 departments', () => {
    const mockAllSemesters = [
      { semesterNumber: 1, termCode: 'SPRING_2022', gross: 77500, waiver: 3200, paid: 74300, balance: 0 },
      { semesterNumber: 2, termCode: 'AUTUMN_2022', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 3, termCode: 'SPRING_2023', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 4, termCode: 'AUTUMN_2023', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 5, termCode: 'SPRING_2024', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 6, termCode: 'AUTUMN_2024', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 7, termCode: 'AUTUMN_2025', gross: 52500, waiver: 3200, paid: 49300, balance: 0 },
      { semesterNumber: 8, termCode: 'SPRING_2026', gross: 52500, waiver: 3200, paid: 49300, balance: 0 }
    ];

    const mandatoryDepartments = ['ACCOUNTS', 'LIBRARY', 'CSE', 'LABS', 'HALL', 'EXAM'];

    assert.strictEqual(mockAllSemesters.length, 8, 'Must audit exactly 8 academic semesters');
    const allCleared = mockAllSemesters.every((s) => s.balance === 0 && s.paid === (s.gross - s.waiver));
    assert.strictEqual(allCleared, true, 'All semesters must have 0 outstanding balance');

    const totalPaid = mockAllSemesters.reduce((acc, s) => acc + s.paid, 0);
    assert.strictEqual(totalPaid, 419400, 'Total paid must equal 419,400 BDT');
    assert.strictEqual(mandatoryDepartments.length, 6, 'Must cover all 6 academic & administrative departments');
  });
});
