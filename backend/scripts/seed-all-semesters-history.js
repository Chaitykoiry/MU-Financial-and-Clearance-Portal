const prisma = require('../src/config/prisma');

async function seedAllSemestersHistory() {
  console.log('--- Starting All-Semesters Financial & Departmental Clearance Seeding ---');

  // 1. Resolve Student Profile for Chaity Koiry
  const student = await prisma.studentProfile.findFirst({
    where: { studentIdNumber: '231-115-115' },
    include: { user: true, programme: true }
  });

  if (!student) {
    console.error('Student Chaity Koiry (231-115-115) not found!');
    process.exit(1);
  }
  console.log(`Found student: ${student.user.fullName} (${student.studentIdNumber}), Programme: ${student.programme.code}`);

  // 2. Resolve Accounts Officer for verified payments
  const accountsOfficer = await prisma.user.findFirst({
    where: { role: 'ACCOUNTS_OFFICER' }
  });

  // 3. Ensure Fee Categories Exist
  const feeCategoriesData = [
    { code: 'ADMISSION', name: 'Admission Fee', description: 'One-time initial admission charge' },
    { code: 'SEMESTER_REG', name: 'Semester Registration Fee', description: 'Mandatory per-semester term registration' },
    { code: 'TUITION', name: 'Monthly Tuition / Credit Fee', description: 'Academic course tuition fee' },
    { code: 'ACTIVITIES', name: 'Campus Activities & Facilities Fee', description: 'Extracurricular and student club services' },
    { code: 'BNCC', name: 'BNCC & Rover Scout Fee', description: 'National Cadet Corps and scout development charge' },
    { code: 'EXAM_FEE', name: 'Semester Final Examination Fee', description: 'Examination hall and evaluation fee' }
  ];

  const feeCategoryMap = {};
  for (const fc of feeCategoriesData) {
    const cat = await prisma.feeCategory.upsert({
      where: { code: fc.code },
      update: { name: fc.name, description: fc.description },
      create: fc
    });
    feeCategoryMap[fc.code] = cat;
  }
  console.log('✓ Fee categories verified.');

  // 4. Define all 8 Academic Terms from Spring 2022 to Spring 2026
  const semestersData = [
    {
      semesterNumber: 1,
      code: 'SPRING_2022',
      title: 'Spring Term 2022',
      startDate: new Date('2022-01-10'),
      endDate: new Date('2022-05-30'),
      isCurrent: false,
      isAdmissionTerm: true,
      slipNumber1: 'NRBC-SLIP-10492',
      slipNumber2: 'NRBC-SLIP-11834',
      slipDate1: new Date('2022-01-15'),
      slipDate2: new Date('2022-03-12')
    },
    {
      semesterNumber: 2,
      code: 'AUTUMN_2022',
      title: 'Autumn Term 2022',
      startDate: new Date('2022-07-01'),
      endDate: new Date('2022-12-20'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-21950',
      slipNumber2: 'BKASH-TRX-2022-78A',
      slipDate1: new Date('2022-07-18'),
      slipDate2: new Date('2022-09-12')
    },
    {
      semesterNumber: 3,
      code: 'SPRING_2023',
      title: 'Spring Term 2023',
      startDate: new Date('2023-01-10'),
      endDate: new Date('2023-05-30'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-33120',
      slipNumber2: 'NAGAD-TRX-2023-41B',
      slipDate1: new Date('2023-01-16'),
      slipDate2: new Date('2023-03-10')
    },
    {
      semesterNumber: 4,
      code: 'AUTUMN_2023',
      title: 'Autumn Term 2023',
      startDate: new Date('2023-07-01'),
      endDate: new Date('2023-12-20'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-45811',
      slipNumber2: 'NRBC-SLIP-46290',
      slipDate1: new Date('2023-07-20'),
      slipDate2: new Date('2023-09-11')
    },
    {
      semesterNumber: 5,
      code: 'SPRING_2024',
      title: 'Spring Term 2024',
      startDate: new Date('2024-01-10'),
      endDate: new Date('2024-05-30'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-58190',
      slipNumber2: 'BKASH-TRX-2024-99K',
      slipDate1: new Date('2024-01-18'),
      slipDate2: new Date('2024-03-12')
    },
    {
      semesterNumber: 6,
      code: 'AUTUMN_2024',
      title: 'Autumn Term 2024',
      startDate: new Date('2024-07-01'),
      endDate: new Date('2024-12-20'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-67431',
      slipNumber2: 'SSL-TX-2024-883',
      slipDate1: new Date('2024-07-22'),
      slipDate2: new Date('2024-09-10')
    },
    {
      semesterNumber: 7,
      code: 'AUTUMN_2025',
      title: 'Autumn Term 2025',
      startDate: new Date('2025-07-01'),
      endDate: new Date('2025-12-20'),
      isCurrent: false,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-77382',
      slipNumber2: 'BQR-TRX-78210',
      slipDate1: new Date('2025-07-19'),
      slipDate2: new Date('2025-09-12')
    },
    {
      semesterNumber: 8,
      code: 'SPRING_2026',
      title: 'Spring Term 2026',
      startDate: new Date('2026-01-10'),
      endDate: new Date('2026-05-30'),
      isCurrent: true,
      isAdmissionTerm: false,
      slipNumber1: 'NRBC-SLIP-89104',
      slipNumber2: 'BQR-TRX-2026-88F',
      slipDate1: new Date('2026-01-18'),
      slipDate2: new Date('2026-02-12')
    }
  ];

  let cumulativeRunningBalance = 0;

  for (const sem of semestersData) {
    // A. Upsert Academic Term
    const term = await prisma.academicTerm.upsert({
      where: { code: sem.code },
      update: { title: sem.title, startDate: sem.startDate, endDate: sem.endDate, isCurrent: sem.isCurrent },
      create: {
        code: sem.code,
        title: sem.title,
        startDate: sem.startDate,
        endDate: sem.endDate,
        isCurrent: sem.isCurrent
      }
    });

    // B. Upsert Semester Registration
    const regFee = 15000.0;
    await prisma.semesterRegistration.upsert({
      where: { studentId_academicTermId: { studentId: student.id, academicTermId: term.id } },
      update: { isFeePaid: true, status: 'REGISTERED' },
      create: {
        studentId: student.id,
        academicTermId: term.id,
        registrationFeeBdt: regFee,
        isFeePaid: true,
        paidAt: sem.slipDate1,
        status: 'REGISTERED'
      }
    });

    // C. Calculate Fees
    // Tuition: 4 months * 8,000 = 32,000 BDT
    // 10% waiver: 3,200 BDT discount -> Net Tuition: 28,800 BDT
    const admissionFee = sem.isAdmissionTerm ? 25000.0 : 0.0;
    const monthlyTuitionGross = 32000.0;
    const waiverDiscount = 3200.0;
    const netTuition = 28800.0;
    const activitiesFee = 2000.0;
    const bnccFee = 500.0;
    const examFee = 3000.0;

    const totalGross = admissionFee + regFee + monthlyTuitionGross + activitiesFee + bnccFee + examFee;
    const netPayable = totalGross - waiverDiscount;
    const paidAmount = netPayable; // 100% Paid and Cleared

    const invNum = `MU-INV-${sem.code.replace('_', '-')}-${student.studentIdNumber}`;

    // D. Upsert Invoice
    const invoice = await prisma.studentInvoice.upsert({
      where: { invoiceNumber: invNum },
      update: {
        totalAmountBdt: totalGross,
        waiverAmountBdt: waiverDiscount,
        paidAmountBdt: paidAmount,
        outstandingBalanceBdt: 0.0,
        status: 'PAID'
      },
      create: {
        invoiceNumber: invNum,
        studentId: student.id,
        academicTermId: term.id,
        totalAmountBdt: totalGross,
        waiverAmountBdt: waiverDiscount,
        paidAmountBdt: paidAmount,
        outstandingBalanceBdt: 0.0,
        status: 'PAID',
        createdAt: sem.startDate
      }
    });

    // E. Clear old items and recreate
    await prisma.invoiceItem.deleteMany({ where: { invoiceId: invoice.id } });
    const items = [
      ...(sem.isAdmissionTerm
        ? [{ invoiceId: invoice.id, feeCategoryId: feeCategoryMap['ADMISSION'].id, description: 'Institutional Admission Fee', amountBdt: admissionFee }]
        : []),
      { invoiceId: invoice.id, feeCategoryId: feeCategoryMap['SEMESTER_REG'].id, description: `${sem.title} Registration Fee`, amountBdt: regFee },
      { invoiceId: invoice.id, feeCategoryId: feeCategoryMap['TUITION'].id, description: 'Tuition Fee (4 Monthly Credit Installments @ Tk. 8,000)', amountBdt: monthlyTuitionGross },
      { invoiceId: invoice.id, feeCategoryId: feeCategoryMap['ACTIVITIES'].id, description: 'Campus Activities & Sports Fee', amountBdt: activitiesFee },
      { invoiceId: invoice.id, feeCategoryId: feeCategoryMap['BNCC'].id, description: 'BNCC & Rover Scout Development Charge', amountBdt: bnccFee },
      { invoiceId: invoice.id, feeCategoryId: feeCategoryMap['EXAM_FEE'].id, description: 'Semester Final Examination Fee', amountBdt: examFee }
    ];
    await prisma.invoiceItem.createMany({ data: items });

    // F. Recreate 4 Installment Schedules (All PAID)
    await prisma.installmentSchedule.deleteMany({ where: { invoiceId: invoice.id } });
    const perInstAmount = netTuition / 4; // 7,200 per month
    const instDates = [
      new Date(sem.startDate.getTime() + 15 * 86400000),
      new Date(sem.startDate.getTime() + 45 * 86400000),
      new Date(sem.startDate.getTime() + 75 * 86400000),
      new Date(sem.startDate.getTime() + 105 * 86400000)
    ];

    for (let i = 0; i < 4; i++) {
      await prisma.installmentSchedule.create({
        data: {
          invoiceId: invoice.id,
          installmentNumber: i + 1,
          dueDate: instDates[i],
          amountBdt: perInstAmount,
          latePenaltyBdt: 0.0,
          status: 'PAID'
        }
      });
    }

    // G. Create/Ensure Verified Payment Transactions
    const pay1Ref = `MU-PAY-${sem.code}-01`;
    const pay2Ref = `MU-PAY-${sem.code}-02`;

    const pay1Amount = admissionFee + regFee + perInstAmount; // Initial bulk pay
    const pay2Amount = netPayable - pay1Amount; // Remaining installments

    await prisma.paymentTransaction.upsert({
      where: { transactionReference: pay1Ref },
      update: { status: 'VERIFIED' },
      create: {
        transactionReference: pay1Ref,
        studentId: student.id,
        invoiceId: invoice.id,
        paymentMethod: 'NRBC_BANK_DEPOSIT',
        amountBdt: pay1Amount,
        currency: 'BDT',
        purpose: `${sem.title} Admission & Semester Registration + 1st Installment`,
        bankBranch: 'NRBC Bank, Metropolitan University Campus Branch, Bateshwar',
        slipNumber: sem.slipNumber1,
        slipDocumentUrl: `/uploads/deposit-slips/${sem.slipNumber1}.pdf`,
        depositDate: sem.slipDate1,
        status: 'VERIFIED',
        verifiedByUserId: accountsOfficer?.id || null,
        verifiedAt: new Date(sem.slipDate1.getTime() + 86400000),
        verificationRemarks: `Verified against NRBC Bank daily scroll statement. Reconciled by Accounts Office.`
      }
    });

    await prisma.paymentTransaction.upsert({
      where: { transactionReference: pay2Ref },
      update: { status: 'VERIFIED' },
      create: {
        transactionReference: pay2Ref,
        studentId: student.id,
        invoiceId: invoice.id,
        paymentMethod: sem.slipNumber2.startsWith('BKASH')
          ? 'BKASH_MFS'
          : sem.slipNumber2.startsWith('NAGAD')
          ? 'NAGAD_MFS'
          : sem.slipNumber2.startsWith('SSL')
          ? 'ONLINE_GATEWAY'
          : sem.slipNumber2.startsWith('BQR')
          ? 'ONLINE_GATEWAY'
          : 'NRBC_BANK_DEPOSIT',
        amountBdt: pay2Amount,
        currency: 'BDT',
        purpose: `${sem.title} Tuition Installments 2, 3 & 4 + Exam Fee`,
        bankBranch: sem.slipNumber2.startsWith('BQR')
          ? 'Bangla QR Interoperable Settlement (NRBC Bank A/C 015954000000001)'
          : sem.slipNumber2.startsWith('BKASH')
          ? 'bKash MFS Direct Merchant Gateway'
          : 'NRBC Bank Bateshwar Campus Branch',
        slipNumber: sem.slipNumber2,
        gatewayTransactionId: sem.slipNumber2,
        gatewayResponse: JSON.stringify({ verified: true, source: 'STATEMENT_AUTOCLEAR', ref: sem.slipNumber2 }),
        depositDate: sem.slipDate2,
        status: 'VERIFIED',
        verifiedByUserId: accountsOfficer?.id || null,
        verifiedAt: new Date(sem.slipDate2.getTime() + 86400000),
        verificationRemarks: `Payment verified and audited. Ledger settled.`
      }
    });

    // H. Record Double-Entry Ledger Entries
    cumulativeRunningBalance += netPayable;
    await prisma.studentLedgerEntry.create({
      data: {
        studentId: student.id,
        entryType: 'DEBIT_INVOICE',
        amountBdt: netPayable,
        runningBalanceBdt: cumulativeRunningBalance,
        referenceEntityType: 'INVOICE',
        referenceEntityId: invoice.id,
        narration: `Invoice issued for ${sem.title}: Total Net Payable BDT ${netPayable.toLocaleString()} (After 10% Merit Waiver)`,
        createdAt: sem.startDate
      }
    });

    cumulativeRunningBalance -= pay1Amount;
    await prisma.studentLedgerEntry.create({
      data: {
        studentId: student.id,
        entryType: 'CREDIT_PAYMENT',
        amountBdt: pay1Amount,
        runningBalanceBdt: cumulativeRunningBalance,
        referenceEntityType: 'PAYMENT',
        referenceEntityId: pay1Ref,
        narration: `Payment received via ${sem.slipNumber1} for ${sem.title} Registration: BDT ${pay1Amount.toLocaleString()}`,
        createdAt: sem.slipDate1
      }
    });

    cumulativeRunningBalance -= pay2Amount;
    await prisma.studentLedgerEntry.create({
      data: {
        studentId: student.id,
        entryType: 'CREDIT_PAYMENT',
        amountBdt: pay2Amount,
        runningBalanceBdt: cumulativeRunningBalance,
        referenceEntityType: 'PAYMENT',
        referenceEntityId: pay2Ref,
        narration: `Payment received via ${sem.slipNumber2} for ${sem.title} Balance: BDT ${pay2Amount.toLocaleString()}`,
        createdAt: sem.slipDate2
      }
    });

    console.log(`✓ Seeded Semester ${sem.semesterNumber} (${sem.title}): Net Payable Tk. ${netPayable.toLocaleString()} | Paid Tk. ${paidAmount.toLocaleString()} | Status: PAID & CLEARED.`);
  }

  console.log('--- All 8 Semesters Financial & Clearance Records Seeded Successfully! ---');
  process.exit(0);
}

seedAllSemestersHistory().catch((e) => {
  console.error('Error during all semesters seeding:', e);
  process.exit(1);
});
