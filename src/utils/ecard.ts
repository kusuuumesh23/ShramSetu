import type { ECard, Registration } from '../types/registration';

export function createECard(registration: Registration): ECard {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return {
    cardNumber: `ES-2026-${suffix}`,
    issuedDate: new Date().toISOString(),
    registration,
    isMock: true,
    disclaimer: 'Demo card - not an official government document'
  };
}

export function downloadECard(card: ECard) {
  const safeName = card.registration.name.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'worker';
  const clean = (value: string) => value.replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, '\\$&');
  const issued = new Date(card.issuedDate).toLocaleDateString('en-IN');
  const aadhaarLast4 = card.registration.aadhaar.replace(/\D/g, '').slice(-4) || '0000';
  const qrSeed = card.cardNumber.replace(/[^A-Z0-9]/gi, '');
  const text = (x: number, y: number, size: number, value: string, font = 'F1') => `BT /${font} ${size} Tf ${x} ${y} Td (${clean(value)}) Tj ET`;
  const fill = (r: number, g: number, b: number) => `${r} ${g} ${b} rg`;
  const stroke = (r: number, g: number, b: number) => `${r} ${g} ${b} RG`;
  const rect = (x: number, y: number, w: number, h: number, mode: 'f' | 'S' = 'f') => `${x} ${y} ${w} ${h} re ${mode}`;
  const qrCells: string[] = [];
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const code = qrSeed.charCodeAt((row * 9 + col) % qrSeed.length) || 0;
      if ((code + row + col) % 3 !== 0) qrCells.push(rect(384 + col * 10, 323 + row * 10, 8, 8));
    }
  }
  const content = [
    fill(.96, .98, 1), rect(0, 0, 595, 842),
    fill(1, 1, 1), stroke(.49, .68, .81), '1.6 w', rect(54, 238, 487, 342), 'S',
    fill(.04, .37, .65), rect(54, 556, 487, 24),
    fill(1, .52, .08), rect(54, 556, 122, 24),
    fill(.12, .48, .27), rect(419, 556, 122, 24),
    text(78, 522, 15, 'DEMO E-CARD', 'F2'),
    text(380, 522, 13, 'ShramSetu', 'F2'),
    fill(.04, .37, .65), rect(76, 428, 82, 82),
    fill(1, 1, 1), text(106, 462, 34, (card.registration.name || 'W').slice(0, 1), 'F2'),
    fill(.03, .22, .42), text(180, 486, 28, card.registration.name || 'Worker', 'F2'),
    fill(.04, .37, .65), text(180, 452, 18, card.cardNumber, 'F2'),
    fill(.10, .15, .20), text(180, 423, 12, `Occupation: ${card.registration.occupation || 'Unorganised worker'}`),
    text(180, 400, 12, `State/District: ${card.registration.state || 'Demo'} / ${card.registration.district || 'Demo'}`),
    text(180, 377, 12, `Aadhaar: XXXX XXXX ${aadhaarLast4}`),
    text(180, 354, 12, `Issued: ${issued}`),
    fill(1, 1, 1), stroke(.73, .82, .90), rect(374, 313, 112, 112), 'S',
    fill(.05, .09, .16), ...qrCells,
    fill(.03, .22, .42), text(394, 294, 10, `QR: ${card.cardNumber.slice(-6)}`, 'F2'),
    fill(.91, .96, .99), rect(76, 266, 410, 34),
    fill(.34, .38, .44), text(92, 279, 11, 'Demo card - not an official government document. No government system was contacted.'),
    fill(.04, .37, .65), text(76, 208, 12, 'Generated locally by the hackathon prototype for demonstration only.', 'F2')
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeName}-${card.cardNumber}.pdf`;
  anchor.click();
  URL.revokeObjectURL(url);
}
