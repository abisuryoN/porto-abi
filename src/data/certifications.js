// Use the precision on the credential. A month alone has no implied issue day.
export const certifications = [
  {
    id: 'afbenesia',
    title: 'Software Development Internship',
    issuer: 'PT Afbe Cahaya Kreatif (Afbenesia)',
    issued: '2026-12-19',
    number: 'ACK/01/012/2026',
    thumbnail: '/certificates/afbenesia-thumb.webp',
    preview: '/certificates/afbenesia.webp',
    pdf: '/certificates/afbenesia.pdf',
  },
  {
    id: 'sman-1-tajurhalang',
    title: 'Certificate of Contribution – Digital Attendance System Development',
    issuer: 'SMAN 1 Tajurhalang',
    issued: '2026-12',
    number: '835/KPG.03.01.03/SMAN/XII/2026',
    electronicallySigned: true,
    ndeCode: 'F4F26071B2',
    thumbnail: '/certificates/sman-1-tajurhalang-thumb.webp',
    preview: '/certificates/sman-1-tajurhalang.webp',
    pdf: '/certificates/sman-1-tajurhalang.pdf',
    // Exact destination encoded in the signed document's QR code.
    verificationUrl: 'https://sidebar.jabarprov.go.id/verification/document/tte/F4F26071B2?source=qrcode',
  },
  {
    id: 'ai-career-readiness',
    title: 'AI Career Readiness Training',
    issuer: 'ASEAN Foundation',
    supportedBy: 'LinkedIn',
    issued: '2026-09-19',
    thumbnail: '/certificates/ai-thumb.webp',
    preview: '/certificates/AI.png',
    imageSize: [855, 602],
    thumbnailSize: [560, 394],
    originalImage: '/certificates/AI.png',
  },
  {
    id: 'excel-basic-formula',
    title: 'Microsoft Excel Basic Formula',
    issuer: 'MySkill',
    issued: '2026-01-15',
    thumbnail: '/certificates/myskill-thumb.webp',
    preview: '/certificates/MySkill.png',
    imageSize: [852, 481],
    thumbnailSize: [560, 316],
    originalImage: '/certificates/MySkill.png',
  },
]

export function issueDate(issued, en) {
  return new Intl.DateTimeFormat(en ? 'en-GB' : 'id-ID', {
    year: 'numeric', month: 'long', day: issued.length === 10 ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(new Date(issued))
}
