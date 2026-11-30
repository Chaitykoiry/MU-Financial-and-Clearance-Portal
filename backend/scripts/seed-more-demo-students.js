const prisma = require('../src/config/prisma');
const bcrypt = require('bcryptjs');

async function seedMoreDemoStudents() {
  console.log('--- Seeding Expanded Metropolitan University Demo Students & Query Scenarios ---');

  const studentPass = await bcrypt.hash('student123', 10);

  // 1. Resolve Departments
  const depts = await prisma.department.findMany();
  const deptMap = {};
  depts.forEach(d => { deptMap[d.code] = d; });

  // 2. Resolve Programmes
  const progs = await prisma.programme.findMany();
  const progMap = {};
  progs.forEach(p => { progMap[p.code] = p; });

  // 3. Resolve Academic Terms
  const spring2026 = await prisma.academicTerm.findUnique({ where: { code: 'SPRING_2026' } });
  const autumn2025 = await prisma.academicTerm.findUnique({ where: { code: 'AUTUMN_2025' } });

  // 4. Resolve Accounts & Library Officers
  const accountsOfficer = await prisma.user.findFirst({ where: { role: 'ACCOUNTS_OFFICER' } });
  const libraryOfficer = await prisma.user.findFirst({ where: { role: 'LIBRARY_OFFICER' } });
  const examController = await prisma.user.findFirst({ where: { role: 'EXAM_CONTROLLER' } });

  // 5. Resolve Fee Categories
  const feeCategories = await prisma.feeCategory.findMany();
  const feeMap = {};
  feeCategories.forEach(f => { feeMap[f.code] = f; });

  // 6. Resolve Workflow Template for Clearance
  const clearanceType = await prisma.clearanceType.findFirst({ where: { code: 'CONVOCATION' } });
  const workflowVersion = await prisma.workflowVersion.findFirst({
    where: { isPublished: true },
    include: { stages: { orderBy: { sequenceOrder: 'asc' } } }
  });

  // 7. Define Expanded Demo Students
  const newStudentsData = [
    // Student 3: Tanvir Ahmed - B.Sc. in SWE (Pending Bank Slip Queue)
    {
      studentIdNumber: '232-118-055',
      fullName: 'Tanvir Ahmed',
      email: 'tanvir.swe@metrouni.edu.bd',
      phone: '01712445566',
      deptCode: 'SWE',
      progCode: 'BSC_SWE',
      batchNumber: 58,
      intake: 'Summer 2023',
      currentSemester: 4,
      cgpa: 3.72,
      guardianName: 'Faruk Ahmed',
      guardianPhone: '01711223344',
      address: 'Shahjalal Upashahar, Sylhet',
      waiverPercentage: 25.0,
      scholarshipCategory: 'CHAIRMAN',
      scenario: 'PENDING_SLIP_QUEUE',
      slipNumber: 'NRBC-SLIP-88412',
      depositAmount: 21000.0
    },
    // Student 4: Sadia Jahan Chowdhury - BBA (Overdue Late Fine Assessed)
    {
      studentIdNumber: '233-112-019',
      fullName: 'Sadia Jahan Chowdhury',
      email: 'sadia.bba@metrouni.edu.bd',
      phone: '01819556677',
      deptCode: 'BBA',
      progCode: 'BBA',
      batchNumber: 59,
      intake: 'Autumn 2023',
      currentSemester: 2,
      cgpa: 3.58,
      guardianName: 'Nasir Chowdhury',
      guardianPhone: '01811334455',
      address: 'Kumarpara, Sylhet',
      waiverPercentage: 15.0,
      scholarshipCategory: 'FEMALE',
      scenario: 'OVERDUE_LATE_FINE',
      fineDays: 8,
      fineAmount: 80.0
    },
    // Student 5: Mahdi Al-Razi - B.Sc. in EEE (Central Library Hold / Flagged Issue)
    {
      studentIdNumber: '223-116-088',
      fullName: 'Mahdi Al-Razi',
      email: 'mahdi.eee@metrouni.edu.bd',
      phone: '01912667788',
      deptCode: 'EEE',
      progCode: 'BSC_EEE',
      batchNumber: 55,
      intake: 'Autumn 2022',
      currentSemester: 7,
      cgpa: 3.64,
      guardianName: 'Abdul Razi',
      guardianPhone: '01911445566',
      address: 'Tilagarh, Sylhet',
      waiverPercentage: 50.0,
      scholarshipCategory: 'NEED_BASED',
      scenario: 'LIBRARY_HOLD',
      libraryFlag: "Unreturned textbook: 'Electric Machinery Fundamentals (5th Ed.)' (Acc #E-3109)"
    },
    // Student 6: Nusrat Jahan Mim - B.A. in English (Bangla QR & Online Clearance)
    {
      studentIdNumber: '231-120-007',
      fullName: 'Nusrat Jahan Mim',
      email: 'nusrat.eng@metrouni.edu.bd',
      phone: '01713778899',
      deptCode: 'ENG',
      progCode: 'BA_ENG',
      batchNumber: 56,
      intake: 'Spring 2022',
      currentSemester: 8,
      cgpa: 3.85,
      guardianName: 'Azizul Haque',
      guardianPhone: '01711556677',
      address: 'Zindabazar, Sylhet',
      waiverPercentage: 10.0,
      scholarshipCategory: 'MERIT',
      scenario: 'BANGLA_QR_CLEARED',
      bqrTrxId: 'BQR-TRX-89301A'
    },
    // Student 7: Rashedul Karim - LL.B. Honours (Fresh Admission Term, 0% Waiver)
    {
      studentIdNumber: '241-114-033',
      fullName: 'Rashedul Karim',
      email: 'rashed.law@metrouni.edu.bd',
      phone: '01614889900',
      deptCode: 'LAW',
      progCode: 'LLB',
      batchNumber: 60,
      intake: 'Spring 2026',
      currentSemester: 1,
      cgpa: 0.00,
      guardianName: 'Motiur Rahman',
      guardianPhone: '01611667788',
      address: 'Mirabazar, Sylhet',
      waiverPercentage: 0.0,
      scholarshipCategory: null,
      scenario: 'FRESH_ADMISSION',
      admissionPaid: 40000.0
    },
    // Student 8: Farhana Akhter Rima - B.S.S. in Economics (100% Full Waiver)
    {
      studentIdNumber: '232-125-012',
      fullName: 'Farhana Akhter Rima',
      email: 'farhana.eco@metrouni.edu.bd',
      phone: '01515990011',
      deptCode: 'ECO',
      progCode: 'BSS_ECO',
      batchNumber: 58,
      intake: 'Summer 2023',
      currentSemester: 3,
      cgpa: 3.91,
      guardianName: 'Bir Muktijoddha Rafiqul Islam',
      guardianPhone: '01511778899',
      address: 'Bateshwar, Sylhet',
      waiverPercentage: 100.0,
      scholarshipCategory: 'SPECIAL_ADMIN',
      scenario: 'FULL_WAIVER_SCHOLARSHIP'
    }
  ];

  for (const sData of newStudentsData) {
    // 1. Upsert User
    const user = await prisma.user.upsert({
      where: { email: sData.email },
      update: {
        fullName: sData.fullName,
        matricOrStaffId: sData.studentIdNumber,
        phoneNumber: sData.phone,
        departmentId: deptMap[sData.deptCode]?.id
      },
      create: {
        email: sData.email,
        passwordHash: studentPass,
        fullName: sData.fullName,
        matricOrStaffId: sData.studentIdNumber,
        role: 'STUDENT',
        departmentId: deptMap[sData.deptCode]?.id,
        phoneNumber: sData.phone
      }
    });

    // 2. Upsert Student Profile
    const profile = await prisma.studentProfile.upsert({
      where: { userId: user.id },
      update: {
        studentIdNumber: sData.studentIdNumber,
        programmeId: progMap[sData.progCode]?.id,
        batchNumber: sData.batchNumber,
        intake: sData.intake,
        currentSemester: sData.currentSemester,
        cgpa: sData.cgpa,
        guardianName: sData.guardianName,
        guardianPhone: sData.guardianPhone,
        address: sData.address,
        tuitionWaiverPercentage: sData.waiverPercentage,
        scholarshipCategory: sData.scholarshipCategory
      },
      create: {
        userId: user.id,
        studentIdNumber: sData.studentIdNumber,
        programmeId: progMap[sData.progCode]?.id,
        batchNumber: sData.batchNumber,
        intake: sData.intake,
        admissionDate: new Date('2023-01-15'),
        currentSemester: sData.currentSemester,
        academicStatus: 'ACTIVE',
        cgpa: sData.cgpa,
        guardianName: sData.guardianName,
        guardianPhone: sData.guardianPhone,
        address: sData.address,
        tuitionWaiverPercentage: sData.waiverPercentage,
        scholarshipCategory: sData.scholarshipCategory
      }
    });

    // 3. Upsert Active Tuition Waiver Record (if applicable)
    if (sData.waiverPercentage > 0) {
      await prisma.studentWaiver.create({
        data: {
          studentId: profile.id,
          waiverType: 'PERCENTAGE',
          waiverPercentage: sData.waiverPercentage,
          applicableFeeCategory: 'TUITION',
          scholarshipCategory: sData.scholarshipCategory,
          effectiveFrom: new Date('2026-01-01'),
          effectiveUntil: new Date('2026-12-31'),
          reason: `Approved ${sData.scholarshipCategory} concession for ${sData.fullName}`,
          approvalAuthority: 'MU Academic & Scholarship Committee',
          status: 'ACTIVE'
        }
      });
    }

    // 4. Upsert Semester Registration
    const isRegPaid = sData.scenario !== 'OVERDUE_LATE_FINE';
    await prisma.semesterRegistration.upsert({
      where: { studentId_academicTermId: { studentId: profile.id, academicTermId: spring2026.id } },
      update: { isFeePaid: isRegPaid, status: isRegPaid ? 'REGISTERED' : 'PENDING_FEE' },
      create: {
        studentId: profile.id,
        academicTermId: spring2026.id,
        registrationFeeBdt: 15000.0,
        isFeePaid: isRegPaid,
        paidAt: isRegPaid ? new Date('2026-01-20') : null,
        status: isRegPaid ? 'REGISTERED' : 'PENDING_FEE'
      }
    });

    // 5. Invoicing & Installments
    const monthlyTuition = progMap[sData.progCode]?.code === 'BBA' ? 7000.0 : progMap[sData.progCode]?.code === 'BSC_EEE' ? 7000.0 : progMap[sData.progCode]?.code === 'BA_ENG' ? 6000.0 : progMap[sData.progCode]?.code === 'BSS_ECO' ? 5000.0 : 8000.0;
    const termTuitionGross = monthlyTuition * 4;
    const waiverDiscount = (termTuitionGross * sData.waiverPercentage) / 100;
    const netTuition = termTuitionGross - waiverDiscount;
    const regFee = 15000.0;
    const activitiesFee = 2000.0;
    const bnccFee = 500.0;
    const totalGross = regFee + termTuitionGross + activitiesFee + bnccFee;
    const netPayable = totalGross - waiverDiscount;

    const invNum = `MU-INV-2026-${sData.studentIdNumber}`;
    const invoice = await prisma.studentInvoice.upsert({
      where: { invoiceNumber: invNum },
      update: {
        totalAmountBdt: totalGross,
        waiverAmountBdt: waiverDiscount,
        outstandingBalanceBdt: sData.scenario === 'BANGLA_QR_CLEARED' ? 0.0 : sData.scenario === 'PENDING_SLIP_QUEUE' ? netPayable - 21000 : netPayable / 2
      },
      create: {
        invoiceNumber: invNum,
        studentId: profile.id,
        academicTermId: spring2026.id,
        totalAmountBdt: totalGross,
        waiverAmountBdt: waiverDiscount,
        paidAmountBdt: sData.scenario === 'BANGLA_QR_CLEARED' ? netPayable : 15000.0,
        outstandingBalanceBdt: sData.scenario === 'BANGLA_QR_CLEARED' ? 0.0 : netPayable - 15000.0,
        status: sData.scenario === 'BANGLA_QR_CLEARED' ? 'PAID' : 'PARTIALLY_PAID'
      }
    });

    // Installments
    await prisma.installmentSchedule.deleteMany({ where: { invoiceId: invoice.id } });
    const perInst = netTuition / 4;
    for (let i = 1; i <= 4; i++) {
      const isInstPaid = sData.scenario === 'BANGLA_QR_CLEARED' || (i === 1 && sData.scenario !== 'OVERDUE_LATE_FINE');
      await prisma.installmentSchedule.create({
        data: {
          invoiceId: invoice.id,
          installmentNumber: i,
          dueDate: new Date(2026, i, 12),
          amountBdt: perInst,
          status: isInstPaid ? 'PAID' : 'PENDING'
        }
      });
    }

    // 6. Scenario-Specific Actions
    if (sData.scenario === 'PENDING_SLIP_QUEUE') {
      // Create a pending verification deposit slip in Accounts Queue
      await prisma.paymentTransaction.upsert({
        where: { transactionReference: `MU-PAY-${sData.studentIdNumber}-PENDING` },
        update: {},
        create: {
          transactionReference: `MU-PAY-${sData.studentIdNumber}-PENDING`,
          studentId: profile.id,
          invoiceId: invoice.id,
          paymentMethod: 'NRBC_BANK_DEPOSIT',
          amountBdt: sData.depositAmount,
          currency: 'BDT',
          purpose: `Spring Term 2026 — Tuition Installments 1 & 2`,
          bankBranch: 'NRBC Bank, Metropolitan University Campus Branch, Bateshwar',
          slipNumber: sData.slipNumber,
          slipDocumentUrl: `/uploads/deposit-slips/${sData.slipNumber}.pdf`,
          depositDate: new Date('2026-02-14'),
          status: 'PENDING_VERIFICATION'
        }
      });
    }

    if (sData.scenario === 'BANGLA_QR_CLEARED') {
      // Create verified Bangla QR payment
      await prisma.paymentTransaction.upsert({
        where: { transactionReference: sData.bqrTrxId },
        update: {},
        create: {
          transactionReference: sData.bqrTrxId,
          studentId: profile.id,
          invoiceId: invoice.id,
          paymentMethod: 'ONLINE_GATEWAY',
          amountBdt: netPayable,
          currency: 'BDT',
          purpose: `Spring Term 2026 Full Clearance via Bangla QR`,
          bankBranch: 'Bangla QR Interoperable Payment (bKash / 01713-778899)',
          gatewayTransactionId: sData.bqrTrxId,
          gatewayResponse: JSON.stringify({ gatewayProvider: 'BANGLA_QR', appScanned: 'bKash', status: 'VERIFIED' }),
          depositDate: new Date('2026-01-25'),
          status: 'VERIFIED',
          verifiedByUserId: accountsOfficer?.id,
          verifiedAt: new Date('2026-01-25T11:30:00Z'),
          verificationRemarks: 'Instant auto-reconciliation via Bangla QR Interoperable gateway'
        }
      });
    }

    if (sData.scenario === 'LIBRARY_HOLD' && workflowVersion) {
      // Create a Clearance Application and flag the Library stage with an issue!
      const clrApp = await prisma.clearanceApplication.upsert({
        where: { applicationNumber: `MU-CLR-2026-${sData.studentIdNumber}` },
        update: {},
        create: {
          applicationNumber: `MU-CLR-2026-${sData.studentIdNumber}`,
          studentId: profile.id,
          clearanceTypeId: clearanceType?.id || 'ct-convocation',
          workflowVersionId: workflowVersion.id,
          academicSession: 'Spring 2026',
          status: 'FLAGGED'
        }
      });

      // Find or create library stage instance
      const libStage = workflowVersion.stages.find(st => st.departmentCode === 'LIBRARY');
      if (libStage) {
        const stageInst = await prisma.clearanceStageInstance.upsert({
          where: { applicationId_workflowStageId: { applicationId: clrApp.id, workflowStageId: libStage.id } },
          update: { status: 'FLAGGED', officerRemarks: sData.libraryFlag },
          create: {
            applicationId: clrApp.id,
            workflowStageId: libStage.id,
            status: 'FLAGGED',
            assignedOfficerId: libraryOfficer?.id,
            officerRemarks: sData.libraryFlag
          }
        });

        await prisma.clearanceIssue.create({
          data: {
            stageInstanceId: stageInst.id,
            flagReason: sData.libraryFlag,
            duesAmountBdt: 1250.0,
            isResolved: false
          }
        });
      }
    }

    console.log(`✓ Seeded Demo Student: ${sData.fullName} (${sData.studentIdNumber}) • ${sData.progCode} (Batch ${sData.batchNumber}) • Scenario: ${sData.scenario}`);
  }

  console.log('--- Successfully Seeded 6 Additional Demo Students Across 6 Departments! ---');
  process.exit(0);
}

seedMoreDemoStudents().catch(e => {
  console.error(e);
  process.exit(1);
});
