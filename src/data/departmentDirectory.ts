import type { DepartmentContactConfig, SupportCategoryId } from '../types/triage';

/**
 * Centralized department link & contact directory.
 *
 * IMPORTANT: All URLs, emails, and phone numbers below are clearly labelled
 * fictional demonstration placeholders (using the IANA-reserved example.org / .example domains)
 * so this prototype never invents real university contact details.
 * Update this single file to point to real campus portals in production.
 */
export const DEPARTMENT_DIRECTORY: Record<SupportCategoryId, DepartmentContactConfig> = {
  'academic-support': {
    categoryId: 'academic-support',
    departmentName: 'Academic Advising & Curriculum Office',
    departmentCode: 'ACAD-ADV',
    shortDescription:
      'Supports course registration, add/drop windows, prerequisite overrides, credit transfers, and academic advising.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/academic-advising',
    supportPortalUrl: 'https://example.org/demo-university/support/academic-portal',
    contactEmail: 'advising@demo-university.example',
    phoneNumber: '+1-555-0101 (Demo placeholder)',
    appointmentUrl: 'https://example.org/demo-university/appointments/advisor',
    visitButtonLabel: 'Visit Support Department',
  },
  'examination-support': {
    categoryId: 'examination-support',
    departmentName: 'Office of Examinations & Assessment',
    departmentCode: 'EXAM-OPS',
    shortDescription:
      'Manages hall tickets, admit cards, exam timetables, seating allocations, grade sheets, and revaluation requests.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/examinations',
    supportPortalUrl: 'https://example.org/demo-university/support/exam-desk',
    contactEmail: 'examinations@demo-university.example',
    phoneNumber: '+1-555-0102 (Demo placeholder)',
    appointmentUrl: 'https://example.org/demo-university/appointments/exam-helpdesk',
    visitButtonLabel: 'Visit Support Department',
  },
  'financial-aid': {
    categoryId: 'financial-aid',
    departmentName: 'Financial Aid & Scholarship Services',
    departmentCode: 'FIN-AID',
    shortDescription:
      'Handles merit and need-based scholarships, stipend disbursements, grants, bursaries, and loan documentation.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/financial-aid',
    supportPortalUrl: 'https://example.org/demo-university/support/scholarship-portal',
    contactEmail: 'financial-aid@demo-university.example',
    phoneNumber: '+1-555-0103 (Demo placeholder)',
    appointmentUrl: 'https://example.org/demo-university/appointments/aid-counselor',
    visitButtonLabel: 'Visit Support Department',
  },
  'fee-payment': {
    categoryId: 'fee-payment',
    departmentName: 'Student Accounts & Billing Office',
    departmentCode: 'FIN-BILL',
    shortDescription:
      'Reconciles tuition and exam fee transactions, pending payments, fee holds, billing statements, and refunds.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/student-accounts',
    supportPortalUrl: 'https://example.org/demo-university/support/billing-portal',
    contactEmail: 'billing@demo-university.example',
    phoneNumber: '+1-555-0104 (Demo placeholder)',
    appointmentUrl: undefined,
    visitButtonLabel: 'Visit Support Department',
  },
  'technical-it': {
    categoryId: 'technical-it',
    departmentName: 'Campus IT Service Desk',
    departmentCode: 'IT-DESK',
    shortDescription:
      'Resolves student portal sign-in issues, password/SSO resets, MFA tokens, campus Wi-Fi, university email, and LMS access.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/it-services',
    supportPortalUrl: 'https://example.org/demo-university/support/it-helpdesk',
    contactEmail: 'it-servicedesk@demo-university.example',
    phoneNumber: '+1-555-0105 (Demo placeholder)',
    appointmentUrl: 'https://example.org/demo-university/appointments/tech-bar',
    visitButtonLabel: 'Visit Support Department',
  },
  'admissions-enrollment': {
    categoryId: 'admissions-enrollment',
    departmentName: 'Admissions & Enrollment Services',
    departmentCode: 'ADM-ENR',
    shortDescription:
      'Assists with offer letters, incoming student enrollment, document clearance, intake deferrals, and admission onboarding.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/admissions',
    supportPortalUrl: 'https://example.org/demo-university/support/admissions-portal',
    contactEmail: 'admissions@demo-university.example',
    phoneNumber: '+1-555-0106 (Demo placeholder)',
    appointmentUrl: 'https://example.org/demo-university/appointments/admissions-advisor',
    visitButtonLabel: 'Visit Support Department',
  },
  'accommodation-support': {
    categoryId: 'accommodation-support',
    departmentName: 'Campus Housing & Residential Life',
    departmentCode: 'HOUS-RES',
    shortDescription:
      'Coordinates hostel and dormitory room allocations, move-in scheduling, meal plans, and residence maintenance.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/campus-housing',
    supportPortalUrl: 'https://example.org/demo-university/support/housing-portal',
    contactEmail: 'housing@demo-university.example',
    phoneNumber: '+1-555-0107 (Demo placeholder)',
    appointmentUrl: undefined,
    visitButtonLabel: 'Visit Support Department',
  },
  'student-admin': {
    categoryId: 'student-admin',
    departmentName: 'Office of the Registrar & Student Records',
    departmentCode: 'REG-ADM',
    shortDescription:
      'Issues student ID cards, official transcripts, bonafide certificates, visa verification letters, and record updates.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/registrar',
    supportPortalUrl: 'https://example.org/demo-university/support/records-portal',
    contactEmail: 'registrar@demo-university.example',
    phoneNumber: undefined,
    appointmentUrl: 'https://example.org/demo-university/appointments/records-window',
    visitButtonLabel: 'Visit Support Department',
  },
  'general-services': {
    categoryId: 'general-services',
    departmentName: 'Student Services Triage Desk (Human Support)',
    departmentCode: 'STU-HUB',
    shortDescription:
      'Central human-assisted student support hub for unclear, cross-departmental, or sensitive requests requiring coordinator review.',
    isPlaceholderDemoConfig: true,
    officialWebsiteUrl: 'https://example.org/demo-university/student-services',
    supportPortalUrl: 'https://example.org/demo-university/support/human-triage-desk',
    contactEmail: 'student-hub@demo-university.example',
    phoneNumber: undefined,
    appointmentUrl: undefined,
    visitButtonLabel: 'Visit Support Department',
  },
};
