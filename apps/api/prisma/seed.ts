import 'dotenv/config'
import * as bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
})

const SESSIONS: { name: string; description: string }[][] = [
  [
    { name: 'Annual Check-up 2024', description: 'Yearly full-body check-up with GP' },
    { name: 'Cardiac Screening', description: 'Heart health evaluation and ECG follow-ups' },
    { name: 'Post-surgery Follow-up', description: 'Recovery monitoring after appendectomy' },
  ],
  [
    { name: 'Diabetes Management', description: 'Quarterly blood sugar and HbA1c tracking' },
    { name: 'Thyroid Monitoring', description: 'TSH and T4 level checks every 6 months' },
  ],
  [
    { name: 'Pregnancy Check-ups', description: 'Antenatal visits and scan reports' },
    { name: 'Vitamin D Deficiency', description: 'Diagnosis and treatment monitoring' },
    { name: 'Allergy Testing', description: 'Skin prick and blood allergy panel results' },
  ],
]

type SessionRow = { id: string; name: string }

const REPORTS_PER_SESSION: {
  type: string
  title: string
  doctorName: string
  notes: string | null
}[][] = [
  // Annual Check-up 2024
  [
    { type: 'Blood Test', title: 'Complete Blood Count', doctorName: 'Dr. Priya Sharma', notes: 'Haemoglobin slightly low, advised iron supplements.' },
    { type: 'Blood Test', title: 'Lipid Profile', doctorName: 'Dr. Priya Sharma', notes: 'LDL borderline high. Dietary changes recommended.' },
    { type: 'Prescription', title: 'Iron + Vitamin D Supplements', doctorName: 'Dr. Priya Sharma', notes: null },
  ],
  // Cardiac Screening
  [
    { type: 'ECG', title: 'Resting ECG', doctorName: 'Dr. Rahul Mehta', notes: 'Normal sinus rhythm. No abnormalities detected.' },
    { type: 'Blood Test', title: 'Troponin & CRP Panel', doctorName: 'Dr. Rahul Mehta', notes: 'Within normal limits.' },
    { type: 'Scan', title: 'Echocardiogram', doctorName: 'Dr. Rahul Mehta', notes: 'Mild mitral regurgitation noted. Follow-up in 6 months.' },
    { type: 'Prescription', title: 'Beta Blocker Prescription', doctorName: 'Dr. Rahul Mehta', notes: 'Metoprolol 25mg once daily.' },
  ],
  // Post-surgery Follow-up
  [
    { type: 'Blood Test', title: 'Post-op CBC', doctorName: 'Dr. Anil Bose', notes: 'WBC elevated, monitoring for infection.' },
    { type: 'X-Ray', title: 'Abdominal X-Ray', doctorName: 'Dr. Anil Bose', notes: 'No free air. Healing as expected.' },
    { type: 'Prescription', title: 'Antibiotic Course', doctorName: 'Dr. Anil Bose', notes: 'Amoxicillin 500mg TDS for 7 days.' },
  ],
  // Diabetes Management
  [
    { type: 'Blood Test', title: 'HbA1c Q1 2024', doctorName: 'Dr. Sunita Rao', notes: 'HbA1c at 7.2%. Target below 7%. Diet review scheduled.' },
    { type: 'Blood Test', title: 'Fasting Blood Glucose', doctorName: 'Dr. Sunita Rao', notes: 'Fasting glucose 118 mg/dL.' },
    { type: 'Prescription', title: 'Metformin Refill', doctorName: 'Dr. Sunita Rao', notes: 'Metformin 500mg twice daily with meals.' },
  ],
  // Thyroid Monitoring
  [
    { type: 'Blood Test', title: 'TSH & Free T4', doctorName: 'Dr. Kavita Iyer', notes: 'TSH 4.8 mIU/L — mildly elevated. Dose increase considered.' },
    { type: 'Blood Test', title: 'Thyroid Antibody Panel', doctorName: 'Dr. Kavita Iyer', notes: 'Anti-TPO antibodies elevated. Consistent with Hashimoto\'s.' },
    { type: 'Prescription', title: 'Levothyroxine 50mcg', doctorName: 'Dr. Kavita Iyer', notes: 'Increased from 25mcg. Retest in 8 weeks.' },
  ],
  // Pregnancy Check-ups
  [
    { type: 'Scan', title: 'Dating Ultrasound', doctorName: 'Dr. Meera Pillai', notes: 'Single viable fetus. CRL consistent with 8+2 weeks.' },
    { type: 'Blood Test', title: 'Antenatal Blood Panel', doctorName: 'Dr. Meera Pillai', notes: 'Blood group O+. Rubella immune. All within normal range.' },
    { type: 'Scan', title: 'Anatomy Scan 20 weeks', doctorName: 'Dr. Meera Pillai', notes: 'No structural abnormalities. Placenta posterior, clear of os.' },
    { type: 'Prescription', title: 'Prenatal Vitamins', doctorName: 'Dr. Meera Pillai', notes: 'Folic acid + iron + calcium supplementation.' },
  ],
  // Vitamin D Deficiency
  [
    { type: 'Blood Test', title: '25-OH Vitamin D', doctorName: 'Dr. Arun Nair', notes: 'Level: 12 ng/mL. Severe deficiency. High-dose supplementation started.' },
    { type: 'Blood Test', title: 'Vitamin D Follow-up', doctorName: 'Dr. Arun Nair', notes: 'Level: 34 ng/mL. Good response. Maintenance dose prescribed.' },
    { type: 'Prescription', title: 'Vitamin D3 60,000 IU', doctorName: 'Dr. Arun Nair', notes: 'Weekly sachet for 8 weeks, then 1000 IU daily.' },
  ],
  // Allergy Testing
  [
    { type: 'Blood Test', title: 'Specific IgE Panel', doctorName: 'Dr. Fatima Khan', notes: 'Positive for dust mites and cat dander. Peanut negative.' },
    { type: 'Prescription', title: 'Antihistamine + Nasal Spray', doctorName: 'Dr. Fatima Khan', notes: 'Cetirizine 10mg daily + Mometasone nasal spray.' },
  ],
]

const EXTRACTION_STATUSES = ['done', 'done', 'done', 'pending', 'failed'] as const

function randomDate(from: string, to: string): string {
  const start = new Date(from).getTime()
  const end = new Date(to).getTime()
  return new Date(start + Math.random() * (end - start)).toISOString().split('T')[0]!
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

async function main() {
  console.log('Seeding database...')

  const passwordHash = await bcrypt.hash('password123', 12)

  const userDefs = [
    { name: 'Demo User', email: 'demo@example.com', bloodType: 'O+', gender: 'male', dob: '1990-05-15' },
    { name: 'Priya Kapoor', email: 'priya@example.com', bloodType: 'A+', gender: 'female', dob: '1985-11-23' },
    { name: 'Arjun Nair', email: 'arjun@example.com', bloodType: 'B+', gender: 'male', dob: '1978-03-07' },
  ]

  const users = await Promise.all(
    userDefs.map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          name: u.name,
          email: u.email,
          password: passwordHash,
          dob: u.dob,
          bloodType: u.bloodType,
          gender: u.gender,
          isOnboarded: true,
          emailVerifiedAt: new Date(),
        },
      }),
    ),
  )

  console.log(`Created ${users.length} users`)

  let sessionIndex = 0
  let totalReports = 0

  for (const user of users) {
    const sessionDefs = SESSIONS[users.indexOf(user)]!

    const sessions: SessionRow[] = await Promise.all(
      sessionDefs.map((s) =>
        prisma.session.create({
          data: { userId: user.id, name: s.name, description: s.description },
          select: { id: true, name: true },
        }),
      ),
    )

    console.log(`  Created ${sessions.length} sessions for ${user.email}`)

    for (const session of sessions) {
      const reportDefs = REPORTS_PER_SESSION[sessionIndex] ?? []
      sessionIndex++

      for (const report of reportDefs) {
        const extractionStatus = pick(EXTRACTION_STATUSES)

        await prisma.report.create({
          data: {
            userId: user.id,
            sessionId: session.id,
            type: report.type,
            title: report.title,
            date: randomDate('2023-01-01', '2024-12-31'),
            doctorName: report.doctorName,
            notes: report.notes,
            files: {
              create: [
                {
                  key: `seed-${crypto.randomUUID()}`,
                  url: 'https://placehold.co/600x800/png',
                  name: `${report.title.toLowerCase().replace(/\s+/g, '-')}.pdf`,
                  size: Math.floor(Math.random() * 1_500_000) + 100_000,
                },
              ],
            },
            extraction: {
              create: {
                status: extractionStatus,
                extractedData: extractionStatus === 'done'
                  ? {
                      sections: [
                        {
                          heading: 'Haematology',
                          rows: [
                            { parameter: 'Haemoglobin', value: '13.4', unit: 'g/dL', referenceRange: '12.0–16.0', flag: 'normal' },
                            { parameter: 'WBC', value: '11.2', unit: 'x10³/µL', referenceRange: '4.0–11.0', flag: 'high' },
                            { parameter: 'Platelets', value: '178', unit: 'x10³/µL', referenceRange: '150–400', flag: 'normal' },
                          ],
                        },
                        {
                          heading: 'Biochemistry',
                          rows: [
                            { parameter: 'Sodium', value: '139', unit: 'mEq/L', referenceRange: '136–145', flag: 'normal' },
                            { parameter: 'Potassium', value: '4.1', unit: 'mEq/L', referenceRange: '3.5–5.0', flag: 'normal' },
                          ],
                        },
                      ],
                      summary: 'Results are largely within normal limits. Mild leukocytosis noted — monitor if symptoms persist.',
                    }
                  : undefined,
                extractedAt: extractionStatus === 'done' ? new Date() : null,
              },
            },
          },
        })

        totalReports++
      }

      console.log(`    Seeded ${reportDefs.length} reports into "${session.name}"`)
    }
  }

  console.log(`\nTotal reports created: ${totalReports}`)
  console.log('\nDemo credentials:')
  console.log('  Email:    demo@example.com')
  console.log('  Password: password123')
  console.log('\nSeeding complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
