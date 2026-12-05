/* Sample dataset for the clickable prototype (NFR-07: fictional people, sample records only).
   The same rows are inserted by ../schema.sql. Partner university names are illustrative only. */
window.SEED = {
  faculties: [
    { id: 'F1', name: 'Faculty of Computer Science and Information Technology' },
    { id: 'F2', name: 'Faculty of Engineering' }
  ],
  partners: [
    { id: 'P1', name: 'Tohoku University', country: 'Japan' },
    { id: 'P2', name: 'National Taiwan University', country: 'Taiwan' },
    { id: 'P3', name: 'University of Groningen', country: 'Netherlands' },
    { id: 'P4', name: 'Technical University of Munich', country: 'Germany' },
    { id: 'P5', name: 'Korea University', country: 'South Korea' },
    { id: 'P6', name: 'University of Leeds', country: 'United Kingdom' }
  ],
  /* role: student | faculty_admin (R3) | coordinator (R4).
     loginId is null for inbound students without a university ID (D1, AF-02).
     Every sample account uses the prototype password "demo1234". */
  users: [
    { id: 'U1', name: 'Nur Aisyah binti Rahman', role: 'student', loginId: 'S226101', email: 'aisyah@student.example.edu', facultyId: 'F1' },
    { id: 'U2', name: 'Daniel Tan Wei Jie', role: 'student', loginId: 'S226102', email: 'daniel@student.example.edu', facultyId: 'F1' },
    { id: 'U3', name: 'Lena Hoffmann', role: 'student', loginId: null, email: 'lena.hoffmann@example.de', facultyId: 'F1' },
    { id: 'U4', name: 'Kim Ji-woo', role: 'student', loginId: null, email: 'jiwoo.kim@example.kr', facultyId: 'F2' },
    { id: 'U5', name: 'Arjun Kumar', role: 'student', loginId: 'S226105', email: 'arjun@student.example.edu', facultyId: 'F2' },
    { id: 'U10', name: 'Encik Faizal Hamid', role: 'faculty_admin', loginId: 'STF0410', email: 'faizal@staff.example.edu', facultyId: 'F1' },
    { id: 'U11', name: 'Dr Lim Mei Ling', role: 'coordinator', loginId: 'STF0022', email: 'meiling@staff.example.edu', facultyId: null }
  ],
  profiles: {
    U1: { idNumber: 'S226101', nationality: 'Malaysia', programme: 'BSc Software Engineering', year: '3', phone: '012-345 6789', homeInstitution: 'Universiti Putra Malaysia' },
    U2: { idNumber: 'S226102', nationality: 'Malaysia', programme: 'BSc Computer Science', year: '3', phone: '013-222 1188', homeInstitution: 'Universiti Putra Malaysia' },
    U3: { idNumber: 'C4X7K21P9', nationality: 'Germany', programme: 'BSc Informatics', year: '2', phone: '+49 151 2345 6789', homeInstitution: 'Technical University of Munich' },
    U4: { idNumber: 'M38291047', nationality: 'South Korea', programme: 'BEng Mechanical Engineering', year: '3', phone: '+82 10 1234 5678', homeInstitution: 'Korea University' },
    U5: { idNumber: 'S226105', nationality: 'Malaysia', programme: 'BEng Electrical Engineering', year: '2', phone: '017-555 0142', homeInstitution: 'Universiti Putra Malaysia' }
  },
  /* Checklist per mobility type (D10). Rule: PDF, JPG or PNG up to 5 MB (BR-07, assumed until Q8). */
  docTypes: [
    { id: 'DT1', type: 'outbound', name: 'Passport (photo page)', required: true },
    { id: 'DT2', type: 'outbound', name: 'Academic transcript', required: true },
    { id: 'DT3', type: 'outbound', name: 'Course mapping form', required: true },
    { id: 'DT4', type: 'outbound', name: 'Recommendation letter', required: false },
    { id: 'DT5', type: 'inbound', name: 'Passport (photo page)', required: true },
    { id: 'DT6', type: 'inbound', name: 'Nomination letter from home university', required: true },
    { id: 'DT7', type: 'inbound', name: 'Academic transcript', required: true },
    { id: 'DT8', type: 'inbound', name: 'English proficiency certificate', required: false }
  ],
  counters: { outbound: 15, inbound: 7 },
  applications: [
    {
      id: 'A1', ref: null, studentId: 'U1', type: 'outbound', status: 'draft', submittedAt: null,
      details: { partnerId: 'P1', semester: 'Semester 2, 2026/2027', startDate: '2027-03-01', endDate: '2027-07-31', courses: '' },
      documents: { DT1: { name: 'aisyah_passport.pdf', size: 820000 } },
      remarks: [],
      history: [{ from: null, to: 'draft', by: 'U1', at: '2026-11-27T21:40', reason: '' }]
    },
    {
      id: 'A2', ref: 'MOB-26-OUT-0014', studentId: 'U1', type: 'outbound', status: 'under_review', submittedAt: '2026-11-25T09:12',
      details: { partnerId: 'P3', semester: 'Semester 1, 2027/2028', startDate: '2027-09-01', endDate: '2028-01-31', courses: 'Software Architecture; Human-Computer Interaction; Data Visualisation' },
      documents: { DT1: { name: 'aisyah_passport.pdf', size: 820000 }, DT2: { name: 'transcript_sem1-4.pdf', size: 1400000 }, DT3: { name: 'course_mapping_groningen.pdf', size: 310000 } },
      remarks: [
        { by: 'U10', text: 'Documents complete. Forwarded to the Mobility Coordinator for a decision.', visibility: 'student', at: '2026-11-26T10:05' },
        { by: 'U10', text: 'CGPA 3.71 meets the faculty threshold; course mapping checked against the 2026 handbook.', visibility: 'internal', at: '2026-11-26T10:07' }
      ],
      history: [
        { from: null, to: 'submitted', by: 'U1', at: '2026-11-25T09:12', reason: '' },
        { from: 'submitted', to: 'under_review', by: 'U10', at: '2026-11-26T09:58', reason: '' }
      ]
    },
    {
      id: 'A3', ref: 'MOB-26-OUT-0009', studentId: 'U2', type: 'outbound', status: 'returned', submittedAt: '2026-11-18T14:30',
      details: { partnerId: 'P2', semester: 'Semester 2, 2026/2027', startDate: '2027-02-15', endDate: '2027-06-30', courses: 'Operating Systems; Computer Networks' },
      documents: { DT1: { name: 'daniel_passport.jpg', size: 950000 }, DT2: { name: 'transcript.pdf', size: 1100000 }, DT3: { name: 'course_mapping_ntu.pdf', size: 280000 } },
      remarks: [
        { by: 'U10', text: 'The course mapping form is not signed by your academic advisor. Please upload the signed form and resubmit.', visibility: 'student', at: '2026-11-20T11:20' }
      ],
      history: [
        { from: null, to: 'submitted', by: 'U2', at: '2026-11-18T14:30', reason: '' },
        { from: 'submitted', to: 'under_review', by: 'U10', at: '2026-11-20T11:02', reason: '' },
        { from: 'under_review', to: 'returned', by: 'U10', at: '2026-11-20T11:20', reason: 'The course mapping form is not signed by your academic advisor. Please upload the signed form and resubmit.' }
      ]
    },
    {
      id: 'A4', ref: 'MOB-26-IN-0006', studentId: 'U3', type: 'inbound', status: 'submitted', submittedAt: '2026-11-28T16:45',
      details: { homePartnerId: 'P4', nominatorEmail: 'exchange@example.de', hostFacultyId: 'F1', semester: 'Semester 2, 2026/2027', startDate: '2027-03-01', endDate: '2027-07-31', courses: 'Machine Learning; Mobile Application Development; Malay Language for Beginners' },
      documents: { DT5: { name: 'hoffmann_passport.pdf', size: 700000 }, DT6: { name: 'tum_nomination.pdf', size: 210000 }, DT7: { name: 'tum_transcript.pdf', size: 990000 } },
      remarks: [],
      history: [{ from: null, to: 'submitted', by: 'U3', at: '2026-11-28T16:45', reason: '' }]
    },
    {
      id: 'A5', ref: 'MOB-26-IN-0004', studentId: 'U4', type: 'inbound', status: 'approved', submittedAt: '2026-11-10T08:20',
      details: { homePartnerId: 'P5', nominatorEmail: 'oia@example.kr', hostFacultyId: 'F2', semester: 'Semester 2, 2026/2027', startDate: '2027-03-01', endDate: '2027-07-31', courses: 'Thermodynamics II; Robotics' },
      documents: { DT5: { name: 'kim_passport.pdf', size: 640000 }, DT6: { name: 'ku_nomination.pdf', size: 190000 }, DT7: { name: 'ku_transcript.pdf', size: 870000 }, DT8: { name: 'toefl.pdf', size: 300000 } },
      remarks: [
        { by: 'U11', text: 'Approved. The mobility office will email your offer letter and arrival guide.', visibility: 'student', at: '2026-11-14T15:00' }
      ],
      history: [
        { from: null, to: 'submitted', by: 'U4', at: '2026-11-10T08:20', reason: '' },
        { from: 'submitted', to: 'under_review', by: 'U11', at: '2026-11-12T10:00', reason: '' },
        { from: 'under_review', to: 'approved', by: 'U11', at: '2026-11-14T15:00', reason: '' }
      ]
    },
    {
      id: 'A6', ref: 'MOB-26-OUT-0007', studentId: 'U5', type: 'outbound', status: 'rejected', submittedAt: '2026-11-05T12:10',
      details: { partnerId: 'P6', semester: 'Semester 2, 2026/2027', startDate: '2027-01-20', endDate: '2027-06-10', courses: 'Power Systems; Control Engineering' },
      documents: { DT1: { name: 'arjun_passport.pdf', size: 720000 }, DT2: { name: 'arjun_transcript.pdf', size: 1000000 }, DT3: { name: 'mapping_leeds.pdf', size: 260000 } },
      remarks: [
        { by: 'U11', text: 'Not approved: the partner places for Semester 2 at this university are already filled. You may apply for Semester 1, 2027/2028.', visibility: 'student', at: '2026-11-09T09:30' }
      ],
      history: [
        { from: null, to: 'submitted', by: 'U5', at: '2026-11-05T12:10', reason: '' },
        { from: 'submitted', to: 'under_review', by: 'U11', at: '2026-11-06T09:00', reason: '' },
        { from: 'under_review', to: 'rejected', by: 'U11', at: '2026-11-09T09:30', reason: 'Not approved: the partner places for Semester 2 at this university are already filled. You may apply for Semester 1, 2027/2028.' }
      ]
    }
  ]
};
